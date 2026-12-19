const LENSES = [
  'AI ecosystem',
  'Consumer behaviour',
  'Market signals',
  'Geographic intelligence',
  'Business implications',
] as const

export function IntelligenceReportComposition() {
  return (
    <div className="ap-report-composition">
      <div className="ap-report-sheet">
        <div className="ap-report-masthead">
          <span>Industry Intelligence</span>
          <span>Research brief</span>
        </div>
        <h3 className="ap-report-title">Understand the opportunity before you act.</h3>
        <p className="ap-report-subtitle">A structured brief built from your decision, dated public evidence and explicit gaps.</p>
        <div className="ap-report-rule" />
        <div className="ap-report-sections">
          {LENSES.map((lens, index) => (
            <div className="ap-report-section" key={lens}>
              <span className="ap-report-index">0{index + 1}</span>
              <span>{lens}</span>
              <span className="ap-report-status">Evidence lane</span>
            </div>
          ))}
        </div>
        <div className="ap-report-footer">
          <span>Sourced or unknown</span>
          <span>No invented figures</span>
        </div>
      </div>

      <div className="ap-report-side">
        <div className="ap-report-side-card">
          <p className="ap-report-side-label">Evidence</p>
          <p className="ap-report-side-value">Dated source or unknown</p>
          <p className="ap-report-side-note">A finding is shown with a source, a reporting date and a geography. Otherwise it stays unknown.</p>
        </div>
        <div className="ap-report-side-card">
          <p className="ap-report-side-label">Your decision</p>
          <p className="ap-report-side-value">Kept separate</p>
          <p className="ap-report-side-note">Your answers frame the question. They are never presented as public evidence.</p>
        </div>
        <div className="ap-report-side-card ap-report-side-card-dark">
          <p className="ap-report-side-label">No traffic estimate</p>
          <p className="ap-report-side-value">Unknown stays unknown</p>
          <p className="ap-report-side-note">This research does not measure AI search visibility or agent traffic.</p>
        </div>
      </div>
    </div>
  )
}
