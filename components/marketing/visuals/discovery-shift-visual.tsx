export function DiscoveryShiftVisual() {
  const stages = [
    {
      n: '01',
      title: 'A person asks',
      body: 'Someone asks an assistant to find, compare or understand a business.',
    },
    {
      n: '02',
      title: 'The agent reads',
      body: 'The assistant looks for information it can trust and use on that person’s behalf.',
    },
    {
      n: '03',
      title: 'Your business answers',
      body: 'Selected information and supported capabilities give the agent something reliable to bring back.',
    },
  ] as const

  return (
    <div className="ap-story-visual">
      <div className="ap-story-track">
        {stages.map((stage, i) => (
          <div className="ap-story-step" key={stage.n}>
            <div className="ap-story-index">{stage.n}</div>
            <p className="ap-story-title">{stage.title}</p>
            <p className="ap-story-body">{stage.body}</p>
            {i < stages.length - 1 ? <span className="ap-story-link" aria-hidden="true" /> : null}
          </div>
        ))}
      </div>
      <div className="ap-story-boundary">
        <span>Discovery is advisory</span>
        <p>AgentPort grants no permission and guarantees no discovery. The hosted governor decides each request.</p>
      </div>
    </div>
  )
}
