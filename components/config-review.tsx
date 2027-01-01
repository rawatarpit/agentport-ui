import { publicObjectUrl, type PublicDocument } from '@/lib/storage-source'
import { bodyFields, type BodySchema } from '@/lib/capability-body'

export type ConfigReview = {
  status: 'review'
  tier: string
  version: number
  reviewDigest: string
  policy: Record<string, unknown>
  capabilities: { name: string; method: string; path: string; dataClass: string; autoIssue: boolean; requiresApproval: boolean; input?: BodySchema; backendTokenId?: string; publicDocument?: PublicDocument }[]
  websiteUrl: string
}

export function ConfigReviewPanel({ review }: { review: ConfigReview }) {
  return <div className="space-y-3 rounded-xl border border-ink-line p-4 text-sm">
    <h3 className="font-semibold">Review version {review.version} · {review.websiteUrl}</h3>
    <p>These are all the capabilities that will be active after you apply.</p>
    {review.capabilities.map(cap => <div className="break-words border-t border-ink-line pt-2" key={cap.name}>
      <b>{cap.name}</b> · {cap.method} {cap.publicDocument ? cap.publicDocument.object_path : cap.path}
      <p className="text-bone-dim">{cap.dataClass} · {cap.autoIssue ? 'Public access' : 'Scoped access'} · {cap.requiresApproval ? 'Approval required' : 'No per-route approval'}</p>
      {cap.publicDocument
        ? <p className="mt-1">Public document · {publicObjectUrl(cap.publicDocument)?.url}</p>
        : <p className="mt-1">Merchant API · {cap.backendTokenId ? `Bearer token · Ref ${cap.backendTokenId.slice(-8)}` : 'No backend token'}</p>}
      {cap.input && <p className="mt-1 text-bone-dim">Request fields · {bodyFields(cap.input).map(field =>
        `${field.name} (${field.type}, ${field.required ? 'required' : 'optional'})`).join(' · ')}</p>}
    </div>)}
    <details open>
      <summary className="cursor-pointer font-medium">Policy settings</summary>
      <pre className="mt-2 whitespace-pre-wrap break-words text-xs">{JSON.stringify(review.policy, null, 2)}</pre>
    </details>
  </div>
}
