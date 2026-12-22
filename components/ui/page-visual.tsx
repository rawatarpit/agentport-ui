function modeFor(eyebrow: string): 'signal' | 'research' | 'control' | 'launch' | 'people' {
  const value = eyebrow.toLowerCase()
  if (value.includes('research') || value.includes('intelligence') || value.includes('assessment') || value.includes('insight')) return 'research'
  if (value.includes('configure') || value.includes('authorize') || value.includes('human') || value.includes('user')) return 'control'
  if (value.includes('launch') || value.includes('install') || value.includes('go live') || value.includes('get started')) return 'launch'
  if (value.includes('team') || value.includes('workspace')) return 'people'
  return 'signal'
}

export function PageVisual({ eyebrow }: { eyebrow: string }) {
  const mode = modeFor(eyebrow)
  return (
    <div className={`console-page-visual is-${mode}`} aria-hidden="true">
      {mode === 'signal' ? (
        <>
          <div className="page-visual-axis" />
          <div className="page-visual-bars"><i /><i /><i /><i /><i /></div>
          <div className="page-visual-trace"><span /><span /><span /><span /></div>
          <div className="page-visual-caption">AGENT SIGNAL / LIVE</div>
        </>
      ) : null}
      {mode === 'research' ? (
        <>
          <div className="page-visual-orbit orbit-one" /><div className="page-visual-orbit orbit-two" />
          <i className="page-visual-node node-one" /><i className="page-visual-node node-two" /><i className="page-visual-node node-three" />
          <div className="page-visual-caption">EVIDENCE / CONTEXT</div>
        </>
      ) : null}
      {mode === 'control' ? (
        <>
          <div className="page-visual-lock"><span>✓</span></div>
          <div className="page-visual-rule rule-one" /><div className="page-visual-rule rule-two" />
          <div className="page-visual-caption">BOUNDARY / VERIFIED</div>
        </>
      ) : null}
      {mode === 'launch' ? (
        <>
          <div className="page-visual-route"><span /><span /><span /></div>
          <div className="page-visual-launch-mark">↗</div>
          <div className="page-visual-caption">ROUTE / READY</div>
        </>
      ) : null}
      {mode === 'people' ? (
        <>
          <div className="page-visual-people"><i /><i /><i /><i /></div>
          <div className="page-visual-connection" />
          <div className="page-visual-caption">WORKSPACE / ROLES</div>
        </>
      ) : null}
    </div>
  )
}
