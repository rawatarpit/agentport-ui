'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { documentRoute, publicObjectUrl, type PublicDocument } from '@/lib/storage-source'

type Library = {
  tenantId: string
  sources: (PublicDocument & { verified_at: string })[]
  draft: string[] | null
  applied: string[] | null
  publicIndex: string | null
}

export function StorageManager({ startOpen }: { startOpen: boolean }) {
  const [library, setLibrary] = useState<Library | null>(null)
  const [open, setOpen] = useState(startOpen)
  const linkField = useRef<HTMLTextAreaElement>(null)
  const [links, setLinks] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [disconnect, setDisconnect] = useState<string | null>(null)
  const load = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch('/api/storage', { cache: 'no-store', signal })
    if (!response.ok) throw new Error()
    setLibrary(await response.json())
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal).catch(() => {
      if (!controller.signal.aborted) setError('Documents could not be loaded. Reload to try again.')
    })
    return () => controller.abort()
  }, [load])

  async function change(id?: string) {
    if (!library || busy) return
    setBusy(true)
    setError('')
    setMessage('')
    const files = [...new Set(links.split(/\r?\n/).map(line => line.trim()).filter(Boolean))]
    try {
      const response = await fetch(id ? '/api/storage?' + new URLSearchParams({ id, tenantId: library.tenantId }) : '/api/storage', {
        method: id ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: id ? undefined : JSON.stringify({ tenantId: library.tenantId, links: files }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.reason || 'Could not update the document list.')
        return
      }
      if (id) {
        setDisconnect(null)
        setMessage('Document disconnected. Review changes to update the published list.')
      } else {
        const failed: number[] = result.failed
        setLinks(files.filter((_, i) => failed.includes(i + 1)).join('\n'))
        setOpen(failed.length > 0)
        if (failed.length) setError('Some files could not be verified or saved. Check the remaining links and retry.')
        if (result.added) setMessage('Documents added to your draft. Review and publish to make them available through the worker.')
      }
      await load()
    } catch {
      setError('Could not confirm the change. Reload to check your documents.')
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void change()
  }

  const hasDraft = Boolean(library?.draft?.length)
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-bone-dim">Your files stay in your bucket. Anyone can read published documents through the worker.</p>
      {library?.sources.length ? (
        <button className="btn btn-primary" type="button" disabled={busy} onClick={() => setOpen(!open)}>
          {open ? 'Close' : '+ Add documents'}
        </button>
      ) : null}
    </div>
    {(open || !library?.sources.length) && <form className="panel space-y-4 p-5" onSubmit={submit}>
      <label className="block space-y-2 text-sm font-medium">
        Public document links
        <textarea ref={linkField} className="input min-h-28 scroll-mt-28" value={links} onChange={event => setLinks(event.target.value)}
          placeholder="Paste a public link from your own Supabase project or S3 bucket" required disabled={busy} maxLength={5200} />
      </label>
      <p className="text-sm text-bone-dim">Paste up to 10 public links, one per line. Use Markdown, text, JSON or CSV files up to 256 KiB each.</p>
      <button type="submit" disabled={busy || !library || !links.trim()} className="btn btn-primary">
        {busy ? 'Checking…' : 'Verify & add to draft'}
      </button>
    </form>}
    {error && <p className="text-rust" role="alert">{error}</p>}
    {message && <p role="status" className="text-sm">{message}</p>}
    {library && (hasDraft || library.applied?.length) ? <div className="flex flex-wrap items-center gap-3">
      {hasDraft && <Link href="/go-live#publish" className="btn">Review & publish</Link>}
      {library.publicIndex && library.applied?.length ? (
        <a href={library.publicIndex} target="_blank" rel="noopener noreferrer" className="link text-sm">Open worker index ↗</a>
      ) : null}
    </div> : null}
    {library?.sources.map(item => {
      const object = publicObjectUrl(item)
      const applied = library.applied?.includes(item.id)
      const draft = library.draft?.includes(item.id)
      const workerLink = applied && library.publicIndex ? library.publicIndex + '/' + documentRoute(item).name : null
      return <article className="panel space-y-3 p-5" key={item.id}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="break-all text-base font-semibold">{item.object_path}</h2>
          <span className="text-sm text-bone-dim">{applied ? 'Applied' : draft ? 'Draft' : library.applied && library.draft ? 'Registered' : 'Status unknown'}</span>
        </div>
        <p className="break-words text-sm text-bone-dim">{item.provider === 'supabase' ? 'Supabase project' : 'Amazon S3'} · {item.location} · {item.bucket}</p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {object && !draft && !applied && library.draft && library.applied && (
            <button type="button" className="link" disabled={busy} onClick={() => {
              setOpen(true)
              setLinks(current => {
                const existing = current.trim().split(/\r?\n/).filter(Boolean)
                return [...new Set([...existing, object.url])].join('\n')
              })
              requestAnimationFrame(() => linkField.current?.focus())
            }}>Use link</button>
          )}
          {object && <a className="link" href={object.url} target="_blank" rel="noopener noreferrer">Open source ↗</a>}
          {workerLink && <a className="link" href={workerLink} target="_blank" rel="noopener noreferrer">Read through worker ↗</a>}
          {disconnect === item.id ? <>
            <span>Disconnect this document? The original stays in your bucket.</span>
            <button type="button" className="btn btn-sm" disabled={busy} onClick={() => void change(item.id)}>Disconnect</button>
            <button type="button" className="btn btn-sm" disabled={busy} onClick={() => setDisconnect(null)}>Cancel</button>
          </> : <button type="button" className="btn btn-sm" disabled={busy} onClick={() => setDisconnect(item.id)}>Remove</button>}
        </div>
      </article>
    })}
  </div>
}
