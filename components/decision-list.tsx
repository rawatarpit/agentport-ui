import Link from 'next/link'
import { StatusPill, type StatusTone } from '@/components/ui/status-pill'
import { decisionTime, type OverviewActivity } from '@/lib/overview-activity'

const tones: Record<string, StatusTone> = {
  Successful: 'live',
  Held: 'held',
  Refused: 'blocked',
  Failed: 'blocked',
  Expired: 'expired',
  Allowed: 'neutral',
}

export function DecisionList({ rows }: { rows: OverviewActivity['rows'] }) {
  return (
    <ul className="divide-y divide-ink-line">
      {rows.map((row, index) => (
        <li key={index} className="py-3">
          <details className="group">
            <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-1 text-sm [&::-webkit-details-marker]:hidden lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_115px_155px_65px]">
              <strong className="break-words font-semibold">{row.capability}</strong>
              <span className="order-3 break-words text-bone-dim lg:order-none">{row.caller}</span>
              <StatusPill className="justify-self-start" tone={tones[row.outcome] ?? 'unknown'}>{row.outcome}</StatusPill>
              <span className="order-4 text-xs text-bone-dim lg:order-none">{decisionTime(row.at)}</span>
              <span className="order-5 text-xs font-medium text-ring group-open:underline lg:order-none">Details ⌄</span>
            </summary>
            <dl className="mt-3 grid gap-3 rounded-xl bg-surface-muted p-4 text-sm sm:grid-cols-2">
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
    </ul>
  )
}
