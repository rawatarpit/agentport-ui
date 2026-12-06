import { describe, expect, it } from 'vitest'
import { spawn } from 'node:child_process'
import http from 'node:http'
import { once } from 'node:events'

async function runProbe(manifestUrl: string, extra: string[] = []) {
  const child = spawn(process.execPath, ['scripts/discovery-read-probe.mjs', manifestUrl, ...extra], {
    cwd: process.cwd(),
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let stdout = ''
  let stderr = ''
  child.stdout.setEncoding('utf8')
  child.stderr.setEncoding('utf8')
  child.stdout.on('data', (d) => { stdout += d })
  child.stderr.on('data', (d) => { stderr += d })
  const [code] = await once(child, 'close')
  const trimmed = stdout.trim()
  const parsed = trimmed ? JSON.parse(trimmed) : null
  return { status: code as number | null, parsed, stderr }
}

async function startServer(handler: http.RequestListener) {
  const server = http.createServer(handler)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const addr = server.address() as { port: number }
  const base = `http://127.0.0.1:${addr.port}`
  return { server, base }
}

describe('discovery-read-probe (independent manifest-following READ)', () => {
  it('passes when manifest advertises a working direct_get public read and unknown capability fails safely', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') {
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify({
          protocol: 'agentport', protocolVersion: '1.0', manifestVersion: '1.0',
          provider: { name: 'Acme', domain: 'acme.example' },
          governor: { url: `${base}/t/t1` },
          authentication: { publicReadEndpoint: `${base}/.well-known/agent/public/<capability>` },
          endpoints: { manifest: `${base}/.well-known/agent.json` },
          capabilities: [{
            id: 'getDocs', name: 'getDocs', access: 'read',
            interaction: { kind: 'direct_get', method: 'GET', endpoint: `${base}/.well-known/agent/public/getDocs` },
          }],
        }))
        return
      }
      if (req.url === '/.well-known/agent/public/getDocs') {
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify({ ok: true, capability: 'getDocs', data: 'public' }))
        return
      }
      if (req.url === '/.well-known/agent/public/__agentport_unknown_capability__') {
        res.statusCode = 404
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify({ error: 'unknown_capability', reason: 'unknown_capability', requestId: 'req_test' }))
        return
      }
      res.statusCode = 404
      res.end('not found')
    })
    try {
      const r = await runProbe(`${base}/.well-known/agent.json`)
      expect(r.status).toBe(0)
      expect(r.parsed.steps.find((s: any) => s.name === 'follow_advertised_endpoint').ok).toBe(true)
      expect(r.parsed.steps.find((s: any) => s.name === 'unknown_capability_fails_safely').ok).toBe(true)
    } finally {
      server.close()
    }
  })

  it('fails on stale merchant manifest that advertises no direct_get endpoint (exact SentraZero mismatch class)', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') {
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify({
          protocol: 'agentport', protocolVersion: '1.0', manifestVersion: '1.0',
          provider: { name: 'SentraZero', domain: 'www.sentrazero.com' },
          governor: { url: 'https://governor.example/t/t1' },
          endpoints: { manifest: `${base}/.well-known/agent.json`, public: `${base}/.well-known/agent/public/{capability}` },
          capabilities: [
            { id: 'docs.read', version: '1.0', access: 'read', description: 'Read public documentation.' },
            { id: 'health.read', version: '1.0', access: 'read', description: 'Read service health status.' },
          ],
          publicReads: [],
        }))
        return
      }
      res.statusCode = 404
      res.end('not found')
    })
    try {
      const r = await runProbe(`${base}/.well-known/agent.json`)
      expect(r.status).toBe(1)
      expect(r.parsed.steps.find((s: any) => s.name === 'resolve_public_reads_from_manifest').ok).toBe(false)
    } finally {
      server.close()
    }
  })

  it('fails when manifest advertises endpoint but endpoint is missing (stale endpoint/handler mismatch)', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') {
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify({
          protocol: 'agentport', protocolVersion: '1.0', manifestVersion: '1.0',
          provider: { name: 'Acme', domain: 'acme.example' },
          governor: { url: `${base}/t/t1` },
          endpoints: { manifest: `${base}/.well-known/agent.json` },
          capabilities: [{ id: 'getDocs', name: 'getDocs', access: 'read', interaction: { kind: 'direct_get', method: 'GET', endpoint: `${base}/.well-known/agent/public/getDocs` } }],
        }))
        return
      }
      // no public handler
      res.statusCode = 404
      res.setHeader('content-type', 'text/html')
      res.end('<!doctype html><html>not found</html>')
    })
    try {
      const r = await runProbe(`${base}/.well-known/agent.json`)
      expect(r.status).toBe(1)
      expect(r.parsed.steps.find((s: any) => s.name === 'follow_advertised_endpoint').ok).toBe(false)
    } finally {
      server.close()
    }
  })
  it('fails when protected capability is incorrectly marked as public direct_get read', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') {
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify({
          protocol: 'agentport', protocolVersion: '1.0', manifestVersion: '1.0',
          provider: { name: 'Acme', domain: 'acme.example' },
          governor: { url: `${base}/t/t1` },
          endpoints: { manifest: `${base}/.well-known/agent.json` },
          capabilities: [{ id: 'submitContact', name: 'submitContact', access: 'write', interaction: { kind: 'direct_get', method: 'GET', endpoint: `${base}/.well-known/agent/public/submitContact` } }],
        }))
        return
      }
      if (req.url === '/.well-known/agent/public/submitContact') { res.setHeader('content-type','application/json'); res.end(JSON.stringify({ok:true})); return }
      if (req.url?.includes('__agentport_unknown_capability__')) { res.statusCode=404; res.setHeader('content-type','application/json'); res.end(JSON.stringify({error:'unknown_capability',reason:'unknown_capability'})); return }
      res.statusCode=404; res.end('nf')
    })
    try {
      const r = await runProbe(`${base}/.well-known/agent.json`)
      expect(r.status).toBe(1)
      expect(r.parsed.steps.find((s: any) => s.name === 'validate_manifest_minimum').ok).toBe(false)
    } finally { server.close() }
  })

  it('fails on invalid manifest schema (missing required fields)', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') { res.setHeader('content-type','application/json'); res.end(JSON.stringify({capabilities:[]})); return }
      res.statusCode=404; res.end('nf')
    })
    try {
      const r = await runProbe(`${base}/.well-known/agent.json`)
      expect(r.status).toBe(1)
      const v = r.parsed.steps.find((s:any)=>s.name==='validate_manifest_minimum')
      expect(v.ok).toBe(false)
      expect(v.issues.some((i:string)=>i.startsWith('missing:'))).toBe(true)
    } finally { server.close() }
  })

  it('fails closed on redirect responses (no silent follow)', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') { res.statusCode=302; res.setHeader('location', base + '/other'); res.end(); return }
      res.statusCode=404; res.end('nf')
    })
    try { const r = await runProbe(`${base}/.well-known/agent.json`); expect(r.status).toBe(1); expect(r.parsed.steps.find((s:any)=>s.name==='fetch_manifest').reason).toBe('unexpected-redirect') } finally { server.close() }
  })

  it('rejects unsafe endpoint origin not associated with manifest/governor', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') {
        res.setHeader('content-type','application/json');
        res.end(JSON.stringify({protocol:'agentport',protocolVersion:'1.0',manifestVersion:'1.0',provider:{name:'Acme',domain:'acme.example'},governor:{url:`${base}/t/t1`},endpoints:{manifest:`${base}/.well-known/agent.json`},capabilities:[{id:'getDocs',name:'getDocs',access:'read',interaction:{kind:'direct_get',method:'GET',endpoint:'https://evil.example/.well-known/agent/public/getDocs'}}]}));
        return
      }
      res.statusCode=404; res.end('nf')
    })
    try { const r = await runProbe(`${base}/.well-known/agent.json`); expect(r.status).toBe(1); const s=r.parsed.steps.find((x:any)=>x.name==='select_public_read'); expect(s.ok).toBe(false); expect(s.endpointOriginAllowed).toBe(false) } finally { server.close() }
  })

  it('rejects malformed manifest URL', async () => {
    const r = await runProbe('not-a-url')
    expect(r.status).toBe(1)
    expect(r.parsed.steps.find((s:any)=>s.name==='manifest_url_safe').ok).toBe(false)
  })

  it('fails when manifest has missing capabilities array', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') { res.setHeader('content-type','application/json'); res.end(JSON.stringify({protocol:'agentport',protocolVersion:'1.0',manifestVersion:'1.0',provider:{name:'Acme',domain:'acme.example'},governor:{url:`${base}/t/t1`},endpoints:{manifest:`${base}/.well-known/agent.json`}})); return }
      res.statusCode=404; res.end('nf')
    })
    try { const r = await runProbe(`${base}/.well-known/agent.json`); expect(r.status).toBe(1); const v=r.parsed.steps.find((s:any)=>s.name==='validate_manifest_minimum'); expect(v.issues).toContain('missing:capabilities') } finally { server.close() }
  })

  it('fails on capability ID mismatch/duplicate IDs', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') { res.setHeader('content-type','application/json'); res.end(JSON.stringify({protocol:'agentport',protocolVersion:'1.0',manifestVersion:'1.0',provider:{name:'Acme',domain:'acme.example'},governor:{url:`${base}/t/t1`},endpoints:{manifest:`${base}/.well-known/agent.json`},capabilities:[{id:'getDocs',name:'getDocs',access:'read',interaction:{kind:'direct_get',method:'GET',endpoint:`${base}/.well-known/agent/public/getDocs`}},{id:'getDocs',name:'getDocs2',access:'read',interaction:{kind:'direct_get',method:'GET',endpoint:`${base}/.well-known/agent/public/getDocs`}}]})); return }
      res.statusCode=404; res.end('nf')
    })
    try { const r = await runProbe(`${base}/.well-known/agent.json`); expect(r.status).toBe(1); const v=r.parsed.steps.find((s:any)=>s.name==='validate_manifest_minimum'); expect(v.issues.some((i:string)=>i.includes('duplicate-capability-ids'))).toBe(true) } finally { server.close() }
  })

  it('fails on invalid auth metadata / unsafe endpoint URL', async () => {
    const { server, base } = await startServer((req, res) => {
      if (req.url === '/.well-known/agent.json') { res.setHeader('content-type','application/json'); res.end(JSON.stringify({protocol:'agentport',protocolVersion:'1.0',manifestVersion:'1.0',provider:{name:'Acme',domain:'acme.example'},governor:{url:'ftp://bad'},endpoints:{manifest:`${base}/.well-known/agent.json`},capabilities:[{id:'getDocs',name:'getDocs',access:'read',interaction:{kind:'direct_get',method:'GET',endpoint:`${base}/.well-known/agent/public/getDocs`}}]})); return }
      if (req.url === '/.well-known/agent/public/getDocs') { res.setHeader('content-type','application/json'); res.end(JSON.stringify({ok:true})); return }
      if (req.url?.includes('__agentport_unknown_capability__')) { res.statusCode=404; res.setHeader('content-type','application/json'); res.end(JSON.stringify({error:'unknown_capability',reason:'unknown_capability'})); return }
      res.statusCode=404; res.end('nf')
    })
    try { const r = await runProbe(`${base}/.well-known/agent.json`); expect(r.status).toBe(1); const v=r.parsed.steps.find((s:any)=>s.name==='validate_manifest_minimum'); expect(v.issues).toContain('governor.url-not-http') } finally { server.close() }
  })

})
