import Link from 'next/link'
import { StatusPill } from '@/components/ui/status-pill'
import { listDecisions } from '@/lib/console-reads'
import { decisionTime, filterActivity, LEDGER_WINDOW, outcomes, overviewActivity } from '@/lib/overview-activity'
import { resolveRequestTenant } from '@/lib/tenant-server'

export const dynamic = 'force-dynamic'

type Params = Record<string, string | string[] | undefined>

function readFilters(params: Params) {
  const review = params.view === 'review'
  const query = typeof params.q === 'string' ? params.q.trim().slice(0, 120) : ''
  const date = typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : ''
  const outcome = review ? '' : outcomes.find(value => value === params.outcome) ?? ''
  return { review, query, date, outcome }
}

function ActivityFilters({ filters, pending }: { filters: ReturnType<typeof readFilters>; pending: number }) {
  const { review, query, date, outcome } = filters
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (date) params.set('date', date)
  const all = params.toString()
  params.set('view', 'review')

  return (
    <div className="panel space-y-4 p-4 sm:p-5">
      <nav aria-label="Activity views" className="flex flex-wrap gap-2">
        <Link href={all ? '/activity?' + all : '/activity'} aria-current={!review ? 'page' : undefined}
          className={review ? 'btn btn-sm' : 'btn btn-sm btn-primary'}>All decisions</Link>
        <Link href={'/activity?' + params} aria-current={review ? 'page' : undefined}
          className={review ? 'btn btn-sm btn-primary' : 'btn btn-sm'}>Needs review · {pending}</Link>
      </nav>
      {review && <p className="text-sm text-bone-dim">
        These requests are on hold. Review the reference here and make the decision in your merchant environment.
      </p>}
      <form key={JSON.stringify(filters)} action="/activity" className="flex flex-wrap items-end gap-3">
        {review && <input type="hidden" name="view" value="review" />}
        <label className="min-w-[180px] flex-1 space-y-1 text-xs font-medium text-bone-dim">
          <span>Search decisions</span>
          <input className="input" type="search" name="q" maxLength={120} defaultValue={query}
            placeholder="Capability, caller, rule or reason" />
        </label>
        {!review && <label className="space-y-1 text-xs font-medium text-bone-dim">
          <span>Outcome</span>
          <select className="input" name="outcome" defaultValue={outcome}>
            <option value="">All outcomes</option>
            {outcomes.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>}
        <label className="space-y-1 text-xs font-medium text-bone-dim">
          <span>Date (UTC)</span>
          <input type="date" className="input" name="date" defaultValue={date} />
        </label>
        <button type="submit" className="btn btn-primary">Apply filters</button>
        {(query || date || outcome) && <Link href={review ? '/activity?view=review' : '/activity'} className="btn">Clear</Link>}
      </form>
    </div>
  )
}

export default async function ActivityPage({ searchParams }: { searchParams: Params }) {
  const { active } = await resolveRequestTenant()
  if (active.status !== 'active') return null
  const activity = await listDecisions(active.tenantId, LEDGER_WINDOW).then(rows => overviewActivity(rows)).catch(() => null)
  const filters = readFilters(searchParams)
  const matches = activity ? filterActivity(activity, filters) : []

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[30px] font-semibold tracking-[-0.04em]">Activity</h1>
          <p className="text-sm text-bone-dim">Latest {LEDGER_WINDOW} ledger entries in this workspace</p>
        </div>
        <Link href="/ledger" className="btn btn-sm">Open ledger</Link>
      </header>
      {!activity ? (
        <div className="panel p-5" role="alert">
          <p>Activity and approval status are unknown. The ledger could not be read.</p>
          <a href="/activity" className="btn mt-3">Retry</a>
        </div>
      ) : !activity.rows.length ? (
        <div className="panel p-5">
          <p>Activity and approval status are unknown. No decisions have been received yet.</p>
          <Link href="/go-live#verify" className="btn mt-3">Check discovery</Link>
        </div>
      ) : (
        <>
          <ActivityFilters filters={filters} pending={activity.pending} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-bone-dim">
            <p role="status">{matches.length} of {activity.rows.length} recorded decisions</p>
            <Link href="/approvals" className="overview-link">Approval references →</Link>
          </div>
          <ul className="panel divide-y divide-ink-line px-4 sm:px-5">
            {matches.map((row, index) => (
              <li key={index} className="py-4">
                <details>
                  <summary className="grid cursor-pointer list-none grid-cols-2 items-center gap-3 text-sm [&::-webkit-details-marker]:hidden lg:grid-cols-[1.3fr_1fr_auto_155px_auto]">
                    <strong className="break-words font-semibold">{row.capability}</strong>
                    <span className="break-words text-bone-dim">{row.caller}</span>
                    <StatusPill className="justify-self-start" tone={row.outcome === 'Successful' ? 'live'
                      : row.outcome === 'Held' ? 'held' : row.outcome === 'Refused' || row.outcome === 'Failed'
                        ? 'blocked' : row.outcome === 'Expired' ? 'expired' : 'neutral'}>{row.outcome}</StatusPill>
                    <span className="text-xs text-bone-dim">{decisionTime(row.at)}</span>
                    <span className="text-xs font-medium text-ring">Details ⌄</span>
                  </summary>
                  <dl className="mt-4 grid gap-3 rounded-xl bg-surface-muted/60 p-4 text-sm sm:grid-cols-2">
                    {[
                      ['Caller source', row.source], ['Access', row.access], ['Rule', row.rule],
                      ['Reason', row.reason], ['Configuration hash', row.configHash],
                    ].map(([label, value]) => (
                      <div key={label} className="min-w-0">
                        <dt className="text-xs text-bone-dim">{label}</dt>
                        <dd className="break-words">{value || 'Unknown'}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
                {row.review && <Link href={row.review} className="mt-2 inline-block text-sm font-medium text-ring hover:underline">Review request →</Link>}
              </li>
            ))}
            {!matches.length && <li className="py-5 text-sm text-bone-dim">
              {filters.review && !activity.pending ? 'No open holds in these entries.' : 'No matching decisions in this window.'}
            </li>}
          </ul>
        </>
      )}
    </div>
  )
}
