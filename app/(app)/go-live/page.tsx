import Link from 'next/link'
import { Badge } from '@/components/stat'
import { ConnectSection } from '@/components/connect-section'
import { DiscoveryCheck } from '@/components/discovery-check'
import { EnforcingPanel } from '@/components/enforcing-panel'
import { GolivePanel } from '@/components/golive-panel'
import { WebsiteForm } from '@/components/website-form'
import { EmptyState } from '@/components/ui/empty-state'
import { PageHeader } from '@/components/ui/page-header'
import { StepRail } from '@/components/ui/step-rail'
import { getGoLiveState } from '@/lib/go-live'
import { normaliseWorkerUrl } from '@/lib/install-package'
import { resolveRequestTenant } from '@/lib/tenant-server'

export const dynamic = 'force-dynamic'

/**
 * The one go-live journey.
 *
 * Everything here is read from the same durable rows the hosted worker reads:
 * site profile, saved drafts, approved inventory, GitHub installs, PR records,
 * and the applied config. A saved draft never renders as Applied, and the final
 * step is a real fetch against the governor — not a badge we granted ourselves.
 *
 * The old page was a four-step client wizard with a hardcoded table and a
 * "your site is now protected" screen that published nothing. It is not
 * restored; this page replaces it.
 */
export default async function GoLivePage() {
  const tenant = await resolveRequestTenant()
  if (tenant.active.status !== 'active') {
    return (
      <div className="panel p-8 text-center">
        <p className="text-bone-dim">Choose a workspace before opening go-live.</p>
        <p className="mt-1 font-mono text-[11px] text-bone-faint">
          no tenant is read without an explicit selection
        </p>
      </div>
    )
  }

  const role = tenant.active.membership.role
  // The reader below collapses an inventory read failure to 0. Read the
  // count here so a failed query renders `unknown` instead of claiming the
  // merchant has no approved routes.
  const [state, inventory] = await Promise.all([
    getGoLiveState(tenant.active.tenantId, { role }),
    tenant.supabase
      .from('agent_capabilities')
      // PostgREST columns are snake_case and case-sensitive; a bare `dataClass`
      // errors 42703 and this page would render the count as unknown.
      .select('name,dataClass:data_class')
      .eq('tenant_id', tenant.active.tenantId),
  ])
  const inventoryCount = inventory.error ? null : (inventory.data ?? []).length
  const byDataClass = inventory.error
    ? null
    : (inventory.data ?? []).reduce(
        (acc, row) => {
          const dc = (row as { dataClass?: string }).dataClass ?? 'internal'
          acc[dc] = (acc[dc] ?? 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

  const worker = normaliseWorkerUrl(process.env.AGENTPORT_WORKER_URL ?? '', tenant.active.tenantId)
  const canonicalUrl = worker.ok ? `${worker.url}/.well-known/agent.json` : null
  const invokeUrl = worker.ok ? `${worker.url}/execute` : null

  const draftLabel =
    state.drafts.setup || state.drafts.rules || state.drafts.capabilities
      ? 'a saved draft'
      : 'no draft open'

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Changes"
        title={
          state.liveArtifactUnknown
            ? 'Check configuration status'
            : state.published
              ? 'Review and publish changes'
              : 'Launch your site'
        }
        description="Review your draft, apply it and check which version the worker serves."
      />

      {state.nextStep && (
        <section className="overview-attention">
          <div>
            <strong>{state.liveArtifactUnknown ? 'Configuration status unknown' : state.nextStep.title}</strong>
            <span>{state.liveArtifactUnknown ? 'Check the applied version before continuing.' : 'Next step for this workspace'}</span>
          </div>
          <a className="btn btn-primary" href={state.liveArtifactUnknown ? '#publish' : '#' + state.nextStep.id}>
            {state.liveArtifactUnknown ? 'Check status' : state.nextStep.actionLabel}
          </a>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <StepRail steps={state.steps} />

        <div className="space-y-8">
          <section id="site" className="scroll-mt-24">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label">01</p>
                <h2 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.025em] text-bone">Set your site address</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-bone-dim">
                  The public address agents call. It is not this dashboard.
                </p>
              </div>
              {state.siteUrl ? <Badge tone="allow">set</Badge> : <Badge tone="idle">missing</Badge>}
            </div>
            <WebsiteForm current={state.siteUrl} />
            <div className="mt-4">
              <p className="label">Public facts</p>
              <p className="mb-3 mt-1 text-[13px] leading-relaxed text-bone-dim">
                What the discovery package publishes about the business. Optional, and never a credential.
              </p>
              <Link href="/business" className="btn">Edit business information</Link>
            </div>
          </section>

          <section id="capabilities" className="scroll-mt-24">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label">02</p>
                <h2 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.025em] text-bone">Map what agents can call</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-bone-dim">
                  Only mapped routes are executable. The catalogue alone is not a runtime.
                </p>
              </div>
              <Badge tone={state.draftMapped > 0 ? 'allow' : 'idle'}>
                {state.draftMapped} in draft
              </Badge>
            </div>
              <div className="panel-strong flex flex-col gap-4 p-5 shadow-card transition-colors duration-200 ease-quint sm:flex-row sm:items-center sm:justify-between">
                <div className="text-[13px] leading-relaxed text-bone-dim">
                  {inventoryCount === null ? (
                    <p className="text-rust" role="alert">
                      The approved inventory could not be read. This is unknown — not zero.
                    </p>
                  ) : (
                    <>
                      <p>
                        <span className="text-bone">{inventoryCount}</span> approved route
                        {inventoryCount === 1 ? '' : 's'} in the active inventory.
                      </p>
                      {byDataClass && Object.keys(byDataClass).length > 0 && (
                        <p className="mt-1 text-[12px] text-bone-faint">
                          By data class:{' '}
                          {Object.entries(byDataClass)
                            .map(([dc, count]) => `${count} ${dc}`)
                            .join(' · ')}
                        </p>
                      )}
                      <p className="mt-1">
                        <span className="text-bone">{state.draftMapped}</span> route
                        {state.draftMapped === 1 ? '' : 's'} in the current draft. Draft edits do not
                        reach the governor until you publish.
                      </p>
                    </>
                  )}
                </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link href="/map" className="btn btn-primary">
                  {state.mappedCount > 0 ? 'Review routes' : 'Map routes'}
                </Link>
                <Link href="/capabilities" className="btn">
                  Field visibility
                </Link>
              </div>
            </div>
          </section>

          <section id="rules" className="scroll-mt-24">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label">03</p>
                <h2 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.025em] text-bone">Set the lines</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-bone-dim">
                  What runs, what waits for you, and what is always no.
                </p>
              </div>
              <Badge tone={state.drafts.setup || state.drafts.rules ? 'allow' : 'idle'}>
                {state.drafts.setup || state.drafts.rules ? 'draft saved' : 'no draft'}
              </Badge>
            </div>
            <div className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] leading-relaxed text-bone-dim">
                A saved rules draft is not live. Answer the four questions once, or edit the
                exact ordering in the rules editor, then publish in step 06.
              </p>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link href="/rules" className="btn btn-primary">
                  Open rules
                </Link>
                <Link href="/setup" className="btn">
                  Four questions
                </Link>
              </div>
            </div>
          </section>

          <section id="github" className="scroll-mt-24">
            <div className="mb-3">
              <p className="label">04</p>
              <h2 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.025em] text-bone">Connect the site repository</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-bone-dim">
                Selected repositories only. We verify the installation with GitHub before showing it
                as connected.
              </p>
            </div>
            <ConnectSection />
          </section>

          <section id="pull-request" className="scroll-mt-24">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label">05</p>
                <h2 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.025em] text-bone">Open the install PR</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-bone-dim">
                  The PR adds the discovery files your site serves. It is review, not enforcement.
                </p>
              </div>
              <Badge tone={state.pullRequests.length > 0 ? 'allow' : 'idle'}>
                {state.pullRequests.length} opened
              </Badge>
            </div>
            {state.pullRequests.length === 0 ? (
              <EmptyState
                title="No install PR recorded yet"
                body="Connect GitHub in step 04 and open the PR there. It adds the discovery files your site serves; enforcement updates still flow through the publish channel."
                action={
                  <a href="#github" className="btn btn-secondary">
                    Go to GitHub
                  </a>
                }
              />
            ) : (
              <ul className="space-y-2">
                {state.pullRequests.map((pr) => (
                  <li
                    key={`${pr.repo}-${pr.number}`}
                    className="panel-strong flex flex-wrap items-center justify-between gap-3 p-4 shadow-card transition-colors duration-200 ease-quint"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[12px] text-bone">
                        {pr.repo}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-bone-faint">
                        pull request · branch {pr.branch} · recorded {pr.recordedAt.slice(0, 10)}
                      </p>
                    </div>
                    <a href={pr.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-secondary">
                      Open PR
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="publish" className="scroll-mt-24">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label">06</p>
                <h2 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.025em] text-bone">Publish and activate</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-bone-dim">
                  Apply records exactly this policy and capability set; the hosted governor loads it on its
                  next poll. No GitHub? Download the installer in this step — it uses the same compiler.
                </p>
              </div>
              <Badge tone={state.published ? 'allow' : 'idle'}>
                {state.liveArtifactUnknown
                  ? 'unknown'
                  : state.published
                    ? `Applied v${state.liveArtifact?.version}`
                    : 'not published'}
              </Badge>
            </div>
            <GolivePanel />
          </section>

          <section id="verify" className="scroll-mt-24">
            <div className="mb-3">
              <p className="label">07</p>
              <h2 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.025em] text-bone">Verify discovery</h2>
              <p className="prose-bone mt-1">
                A saved config row proves you applied something. Only a fresh 200 from the governor
                proves it is being served.
              </p>
            </div>
            <DiscoveryCheck canonicalUrl={canonicalUrl} invokeUrl={invokeUrl} />
            <div className="mt-4"><EnforcingPanel draftLabel={draftLabel} /></div>
          </section>
        </div>
      </div>
    </div>
  )
}
