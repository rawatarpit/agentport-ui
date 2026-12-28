'use client'

import { useRef, useState } from 'react'
import { bodyFields, bodySchema, fieldsFromSample, previewBody, supportsBody, type BodySchema } from '@/lib/capability-body'

type RequestProps = {
  method: string
  path: string
  input?: BodySchema
  backendTokenId?: string
  onChange: (input?: BodySchema) => void
  disabled: boolean
  autoIssue: boolean
  requiresApproval: boolean
}

export function CapabilityRequest({ method, path, input, backendTokenId, onChange, disabled, autoIssue, requiresApproval }: RequestProps) {
  const sample = useRef<HTMLTextAreaElement>(null)
  const [error, setError] = useState('')
  const fields = bodyFields(input)
  const supportsJson = supportsBody(method, path)

  function importSample() {
    if (!sample.current) return
    try {
      onChange(bodySchema(fieldsFromSample(sample.current.value)))
      sample.current.value = ''
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check the sample and try again.')
    }
  }

  return <div className="mt-4 grid min-w-0 gap-3 text-sm lg:grid-cols-2">
    <section className="min-w-0 space-y-3 rounded-xl border border-ink-line p-4">
      <h4 className="font-semibold text-bone">Request body</h4>
      {!supportsJson ? <p className="text-bone-dim">{method === 'GET' || method === 'HEAD'
        ? 'This read sends no request body.' : 'JSON fields are available for fixed POST, PUT and PATCH endpoints.'}</p>
        : <>
          <p className="text-bone-dim">Tell agents which fields to send. Your API validates the values.</p>
          {fields.length > 0 && <ul className="divide-y divide-ink-line">
            {fields.map(field => <li key={field.name} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="min-w-0 break-all font-mono text-xs">{field.name} <span className="text-bone-dim">{field.type}</span></span>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" aria-label={`Require ${field.name}`} checked={field.required} disabled={disabled}
                  onChange={event => onChange(bodySchema(fields.map(item =>
                    item.name === field.name ? { ...item, required: event.target.checked } : item)))} />
                Required
              </label>
            </li>)}
          </ul>}
          <details open={!fields.length}>
            <summary className="cursor-pointer font-medium">{fields.length ? 'Replace fields' : 'Import fields from JSON'}</summary>
            <label className="mt-2 block space-y-2">
              <span className="text-xs text-bone-dim">Use sample values only. AgentPort saves field names and types. Keep credentials out of the body.</span>
              <textarea ref={sample} aria-label="Sample JSON" disabled={disabled} maxLength={8192} autoComplete="off" spellCheck={false}
                className="input min-h-24 w-full font-mono text-xs" placeholder={'{\n  "name": "Example",\n  "workload": "Data preparation"\n}'} />
            </label>
            <button type="button" className="btn btn-sm mt-2" disabled={disabled} onClick={importSample}>Use these fields</button>
            {error && <p role="alert" className="mt-2 text-xs text-rust">{error}</p>}
          </details>
          {fields.length > 0 && <button type="button" className="link text-xs" disabled={disabled} onClick={() => onChange(undefined)}>Clear fields</button>}
        </>}
    </section>
    <section className="min-w-0 space-y-3 rounded-xl border border-ink-line p-4">
      <h4 className="font-semibold text-bone">Authorization</h4>
      <dl className="space-y-2 text-xs leading-5">
        <div><dt className="label">Agent access</dt><dd>{autoIssue ? 'Public read · AgentPort can issue a scoped token automatically.' : 'A business-issued credential scoped to this capability is required.'}</dd></div>
        <div><dt className="label">Approval</dt><dd>{requiresApproval ? 'A person must approve each request before execution.' : 'No per-route approval. Workspace rules still apply.'}</dd></div>
        <div><dt className="label">Merchant API</dt><dd>{backendTokenId ? 'Bearer token selected in this draft.' : 'To connect a bearer token, save the capability and open Request body and authorization in its draft.'}</dd></div>
      </dl>
      {fields.length > 0 && <div className="border-t border-ink-line pt-3">
        <h5 className="text-xs font-medium">Example request · Preview only</h5>
        <pre className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-surface-muted p-3 text-xs leading-5">{method} {path || '/…'}{'\n'}{backendTokenId && 'Authorization: Bearer ••••••••\n'}Content-Type: application/json{'\n\n'}{previewBody(fields)}</pre>
      </div>}
    </section>
  </div>
}
