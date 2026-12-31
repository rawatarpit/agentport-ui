'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { publicObjectUrl, type StorageSource } from '@/lib/storage-source'

type Connection = StorageSource & { id: string; verified_at: string }

export function StorageManager({ startOpen }: { startOpen: boolean }) {
  const [sources, setSources] = useState<Connection[] | null>(null)
  const [open, setOpen] = useState(startOpen)
  const [provider, setProvider] = useState<StorageSource['provider']>('supabase')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [disconnect, setDisconnect] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/storage', { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        const result = await response.json()
        setSources(result.sources)
      })
      .catch(() => { if (!controller.signal.aborted) setError('Storage could not be loaded. Reload to try again.') })
    return () => controller.abort()
  }, [])

  async function change(form: HTMLFormElement | null, id?: string) {
    if (busy || !sources) return
    setBusy(true)
    setError('')
    try {
      const result = await fetch(id ? '/api/storage?id=' + encodeURIComponent(id) : '/api/storage', {
        method: id ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: form ? JSON.stringify(Object.fromEntries(new FormData(form))) : undefined,
      })
      const body = await result.json()
      if (!result.ok) {
        setError(body.reason || 'Storage change failed.')
        return
      }
      setSources(previous => id ? (previous ?? []).filter(item => item.id !== id) : [body.source, ...(previous ?? [])])
      setDisconnect(null)
      if (form) {
        form.reset()
        setOpen(false)
      }
    } catch {
      setError('The connection could not be confirmed. Reload to check its status.')
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void change(event.currentTarget)
  }

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-bone-dim">Public files only. Connecting a bucket gives agents no access.</p>
      <button className="btn btn-primary" type="button" disabled={busy} onClick={() => setOpen(!open)}>
        {open ? 'Close' : '+ Add public file'}
      </button>
    </div>
    {open && <form className="panel space-y-4 p-5" onSubmit={submit}>
      <fieldset className="flex flex-wrap gap-2" disabled={busy}>
        <legend className="label mb-2">Provider</legend>
        {(['supabase', 's3'] as const).map(value =>
          <button key={value} type="button" aria-pressed={provider === value}
            className={value === provider ? 'btn btn-primary' : 'btn'} onClick={() => setProvider(value)}>
            {value === 'supabase' ? 'Supabase Storage' : 'Amazon S3'}
          </button>)}
      </fieldset>
      <input type="hidden" name="provider" value={provider} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm">{provider === 'supabase' ? 'Project reference' : 'AWS region'}
          <input className="input" key={provider} name="location" required maxLength={32}
            placeholder={provider === 'supabase' ? '20-character project reference' : 'ap-south-1'} />
        </label>
        <label className="space-y-2 text-sm">Bucket name
          <input className="input" name="bucket" required maxLength={63} placeholder="product-docs" />
        </label>
        <label className="space-y-2 text-sm sm:col-span-2">Public file path
          <input className="input" name="object_path" required maxLength={256} placeholder="catalogue/products.json" />
        </label>
      </div>
      <p className="text-xs text-bone-dim">Use a file that anyone can read. Enter its path inside the bucket, without a URL or key.</p>
      <button type="submit" disabled={busy || !sources} className="btn btn-primary">{busy ? 'Checking…' : 'Verify & save'}</button>
    </form>}
    {error && <p className="text-rust" role="alert">{error}</p>}
    {sources?.length === 0 && <p className="panel p-5">No public files verified yet.</p>}
    {sources?.map(item => {
      const object = publicObjectUrl(item)
      return <article className="panel space-y-3 p-5" key={item.id}>
        <p className="label">{item.provider === 'supabase' ? 'Supabase Storage' : 'Amazon S3'} · {item.location}</p>
        <h2 className="break-words text-lg font-semibold">{item.bucket}</h2>
        <p className="text-sm text-bone-dim">Public file checked {new Date(item.verified_at).toLocaleDateString()}</p>
        {object && <a className="link break-all" href={object.url} target="_blank" rel="noopener noreferrer">{item.object_path} ↗</a>}
        <div className="flex flex-wrap items-center gap-2">
          {disconnect === item.id ? <>
            <span className="text-sm">Remove this connection? Files stay in your bucket.</span>
            <button type="button" className="btn btn-sm" disabled={busy} onClick={() => void change(null, item.id)}>Remove connection</button>
            <button type="button" className="btn btn-sm" disabled={busy} onClick={() => setDisconnect(null)}>Cancel</button>
          </> : <button type="button" className="btn btn-sm" disabled={busy} onClick={() => setDisconnect(item.id)}>Disconnect</button>}
        </div>
      </article>
    })}
  </div>
}
