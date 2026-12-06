#!/usr/bin/env node
/**
 * Independent discovery-to-READ probe (read-only).
 * - Fetches a published manifest URL.
 * - Validates minimum contract fields.
 * - Resolves a public direct_get capability from the manifest (no URL substitution).
 * - Performs GET and records sanitized results.
 * - Verifies unknown capability fails safely.
 *
 * No tokens issued. No writes.
 */
const manifestUrl = process.argv[2];
if (!manifestUrl) {
  console.error('usage: node scripts/discovery-read-probe.mjs <manifest-url> [--capability <id>]');
  process.exit(2);
}
const capArgIdx = process.argv.indexOf('--capability');
const requestedCap = capArgIdx >= 0 ? process.argv[capArgIdx + 1] : null;

const out = { manifestUrl, requestedCap, at: new Date().toISOString(), steps: [] };
const step = (name, ok, details = {}) => out.steps.push({ name, ok, ...details });
const safeJson = async (res) => { const t = await res.text(); try { return { text: t, json: JSON.parse(t) }; } catch { return { text: t, json: null }; } };
function isAllowedUrl(raw, { allowHttpLocalhost = true } = {}) {
  try {
    const u = new URL(raw);
    if (u.username || u.password) return { ok: false, reason: 'url-contains-credentials' };
    if (u.protocol === 'https:') return { ok: true, url: u };
    if (allowHttpLocalhost && u.protocol === 'http:' && ['localhost', '127.0.0.1', '::1'].includes(u.hostname)) return { ok: true, url: u };
    return { ok: false, reason: 'url-must-be-https' };
  } catch {
    return { ok: false, reason: 'url-invalid' };
  }
}

try {
  const manifestUrlCheck = isAllowedUrl(manifestUrl);
  step('manifest_url_safe', manifestUrlCheck.ok, { reason: manifestUrlCheck.reason || null });
  if (!manifestUrlCheck.ok) {
    step('summary', false, { okCount: out.steps.filter((s) => s.ok).length, total: out.steps.length });
    console.log(JSON.stringify(out, null, 2));
    process.exit(1);
  }
  const res = await fetch(manifestUrl, { headers: { accept: 'application/json' }, cache: 'no-store', redirect: 'manual' });
  const redirectLocation = res.headers.get('location');
  if (res.status >= 300 && res.status < 400) {
    const locCheck = redirectLocation ? isAllowedUrl(new URL(redirectLocation, manifestUrl).toString()) : { ok: false, reason: 'redirect-missing-location' };
    const sameOrigin = (() => { try { return new URL(redirectLocation, manifestUrl).origin === new URL(manifestUrl).origin; } catch { return false; } })();
    step('fetch_manifest', false, { status: res.status, redirectLocation, sameOrigin, locationSafe: locCheck.ok, reason: 'unexpected-redirect' });
    console.log(JSON.stringify(out, null, 2));
    process.exit(1);
  }
  const body = await safeJson(res);
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  const ctOk = ct.includes('json') || ct.startsWith('application/');
  step('fetch_manifest', res.status === 200 && !!body.json && ctOk, {
    status: res.status, contentType: res.headers.get('content-type'), bytes: body.text.length, contentTypeJsonLike: ctOk,
  });
  const manifest = body.json;
  if (!manifest || typeof manifest !== 'object') {
    console.log(JSON.stringify(out, null, 2));
    process.exit(1);
  }

  const issues = [];
  for (const k of ['protocol', 'protocolVersion', 'manifestVersion', 'provider', 'governor', 'capabilities', 'endpoints']) {
    if (!(k in manifest)) issues.push(`missing:${k}`);
  }
  if (!manifest?.provider?.name || !manifest?.provider?.domain) issues.push('provider.name/domain');
  if (typeof manifest?.governor?.url !== 'string') issues.push('governor.url');
  if (!Array.isArray(manifest.capabilities)) issues.push('capabilities-not-array');
  const caps = Array.isArray(manifest.capabilities) ? manifest.capabilities : [];
  const capIds = caps.map((c) => c?.id || c?.name).filter(Boolean);
  const dupes = capIds.filter((id, i) => capIds.indexOf(id) !== i);
  if (dupes.length) issues.push(`duplicate-capability-ids:${[...new Set(dupes)].join(',')}`);
  for (const c of caps) {
    const id = c?.id || c?.name || '<missing>';
    if (c?.access !== 'read' && c?.access !== 'write') issues.push(`capability.access:${id}`);
    if (c?.access === 'write' && c?.interaction?.kind === 'direct_get') issues.push(`write-marked-direct_get:${id}`);
    if (c?.interaction?.kind === 'direct_get' && c?.access !== 'read') issues.push(`direct_get-not-read:${id}`);
    if (c?.interaction?.kind === 'direct_get' && typeof c?.interaction?.endpoint !== 'string') issues.push(`direct_get-missing-endpoint:${id}`);
  }
  // endpoint/manifest/governor association sanity
  const gov = manifest?.governor?.url;
  if (typeof gov === 'string' && !/^https?:\/\//.test(gov)) issues.push('governor.url-not-http');
  const manifestEp = manifest?.endpoints?.manifest;
  if (typeof manifestEp === 'string' && typeof manifest?.provider?.domain === 'string') {
    try { const u=new URL(manifestEp); if (u.hostname !== manifest.provider.domain && manifest.discoveryBaseUrl) { /* allow governor-hosted manifest */ } } catch { issues.push('endpoints.manifest-invalid-url'); }
  }
  step('validate_manifest_minimum', issues.length === 0, { issues, capabilityCount: capIds.length });


  const publicReads = caps.filter((c) => c?.access === 'read' && c?.interaction?.kind === 'direct_get' && c?.interaction?.method === 'GET' && typeof c?.interaction?.endpoint === 'string');
  step('resolve_public_reads_from_manifest', publicReads.length > 0, {
    publicReads: publicReads.map((c) => ({ id: c.id || c.name, endpoint: c.interaction.endpoint, requiresInput: !!c.interaction.requiresInput })),
  });

  const chosen = requestedCap
    ? publicReads.find((c) => (c.id || c.name) === requestedCap)
    : publicReads.find((c) => !c?.interaction?.requiresInput) || publicReads[0];
  if (!chosen) {
    step('select_public_read', false, { reason: requestedCap ? 'requested capability not found as direct_get public read' : 'no public direct_get read capability advertised' });
    console.log(JSON.stringify(out, null, 2));
    process.exit(1);
  }
  const endpoint = chosen.interaction.endpoint;
  const declared = typeof manifest?.authentication?.publicReadEndpoint === 'string' ? manifest.authentication.publicReadEndpoint : null;
  const endpointCheck = isAllowedUrl(endpoint);
  const allowedOrigins = new Set([new URL(manifestUrl).origin]);
  try { if (typeof manifest?.governor?.url === 'string') allowedOrigins.add(new URL(manifest.governor.url).origin); } catch {}
  try { if (typeof manifest?.discoveryBaseUrl === 'string') allowedOrigins.add(new URL(manifest.discoveryBaseUrl).origin); } catch {}
  try { if (typeof manifest?.baseUrl === 'string') allowedOrigins.add(new URL(manifest.baseUrl).origin); } catch {}
  let endpointOriginOk = false;
  try { endpointOriginOk = allowedOrigins.has(new URL(endpoint).origin); } catch {}
  step('select_public_read', endpointCheck.ok && endpointOriginOk, { id: chosen.id || chosen.name, endpoint, declaredPublicReadEndpointTemplate: declared, endpointSafe: endpointCheck.ok, endpointOriginAllowed: endpointOriginOk, allowedOrigins: [...allowedOrigins] });
  if (!endpointCheck.ok || !endpointOriginOk) {
    console.log(JSON.stringify(out, null, 2));
    process.exit(1);
  }

  const readRes = await fetch(endpoint, { headers: { accept: 'application/json,text/plain,*/*' }, cache: 'no-store', redirect: 'manual' });
  if (readRes.status >= 300 && readRes.status < 400) {
    const loc = readRes.headers.get('location');
    step('follow_advertised_endpoint', false, { status: readRes.status, redirectLocation: loc, reason: 'unexpected-redirect' });
    const u = new URL(endpoint); u.pathname = u.pathname.replace(/\/[^/]+$/, '/__agentport_unknown_capability__');
    const badRes = await fetch(u.toString(), { cache: 'no-store', redirect: 'manual' });
    const badBody = await safeJson(badRes);
    step('unknown_capability_fails_safely', badRes.status >= 400 && badRes.status < 500, { url: u.toString(), status: badRes.status, reason: badBody.json?.reason || null, error: badBody.json?.error || null, leakedBody: badRes.status < 400 });
    step('summary', false, { okCount: out.steps.filter((s)=>s.ok).length, total: out.steps.length });
    console.log(JSON.stringify(out, null, 2));
    process.exit(1);
  }
  const readBody = await safeJson(readRes);
  step('follow_advertised_endpoint', readRes.status === 200, {
    status: readRes.status, contentType: readRes.headers.get('content-type'),
    bodyPreview: readBody.text.slice(0, 200), jsonKeys: readBody.json && typeof readBody.json === 'object' ? Object.keys(readBody.json).slice(0, 10) : null,
  });

  // Unknown capability must fail safely. Use same origin/path shape as advertised endpoint.
  const u = new URL(endpoint);
  u.pathname = u.pathname.replace(/\/[^/]+$/, '/__agentport_unknown_capability__');
  const badRes = await fetch(u.toString(), { cache: 'no-store' });
  const badBody = await safeJson(badRes);
  step('unknown_capability_fails_safely', badRes.status >= 400 && badRes.status < 500, {
    url: u.toString(), status: badRes.status,
    reason: badBody.json?.reason || null, error: badBody.json?.error || null,
    leakedBody: badRes.status < 400,
  });

  // If endpoint is on governor and manifest advertises auth, confirm missing-auth read endpoint behavior is safe (GET public read should be public; this is informational).
  step('summary', out.steps.every((s) => s.ok), { okCount: out.steps.filter((s) => s.ok).length, total: out.steps.length });
} catch (error) {
  step('probe_error', false, { error: String(error) });
}

console.log(JSON.stringify(out, null, 2));
process.exit(out.steps.every((s) => s.ok) ? 0 : 1);
