export function AnalyticsNarrative() {
  const lanes = [
    { label: 'Discovery', note: 'Which capabilities were found' },
    { label: 'Retrieval', note: 'Which information was requested' },
    { label: 'Requests', note: 'Allowed, held or refused' },
    { label: 'Outcomes', note: 'Attempted and recorded apart' },
  ] as const

  return (
    <div className="ap-analytics-visual">
      <div className="ap-analytics-lanes">
        {lanes.map((lane) => (
          <div className="ap-analytics-lane" key={lane.label}>
            <span className="ap-lane-label">{lane.label}</span>
            <span className="ap-lane-note">{lane.note}</span>
          </div>
        ))}
      </div>
      <span className="ap-analytics-arrow" aria-hidden="true" />
      <div className="ap-analytics-destination">
        <p className="ap-analytics-kicker">Your tenant view</p>
        <p className="ap-analytics-title">Observed rows only</p>
        <p className="ap-analytics-note">Row-level security keeps the view inside your workspace. An unheard ledger stays unknown, not zero.</p>
        <div className="ap-analytics-limits">
          <span>No invented counts</span>
          <span>No inferred traffic</span>
          <span>No amounts or parameters</span>
        </div>
      </div>
    </div>
  )
}
