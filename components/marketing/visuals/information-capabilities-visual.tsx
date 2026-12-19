export function InformationVisual() {
  return (
    <div className="ap-concept-visual">
      <div className="ap-concept-documents" aria-hidden="true">
        <span className="ap-concept-sheet ap-sheet-back" />
        <span className="ap-concept-sheet ap-sheet-mid" />
        <span className="ap-concept-sheet ap-sheet-front">
          <span />
          <span />
          <span />
        </span>
      </div>
      <div className="ap-concept-copy">
        <p className="ap-concept-kicker">What agents may retrieve</p>
        <ul className="ap-concept-list">
          <li>Website pages and contact details</li>
          <li>Service catalogue and policies</li>
          <li>Documents you choose to share</li>
        </ul>
        <p className="ap-concept-note">Selected sources only. Nothing unconfigured is exposed by default.</p>
      </div>
    </div>
  )
}

export function CapabilitiesVisual() {
  return (
    <div className="ap-concept-visual">
      <div className="ap-concept-paths" aria-hidden="true">
        <span className="ap-path ap-path-read">Read</span>
        <span className="ap-path ap-path-write">Write</span>
        <span className="ap-path-gate">Rules</span>
      </div>
      <div className="ap-concept-copy">
        <p className="ap-concept-kicker">What agents may request</p>
        <ul className="ap-concept-list">
          <li>Supported operations with clear descriptions</li>
          <li>Read and write distinctions</li>
          <li>Confirmation requirements where defined</li>
        </ul>
        <p className="ap-concept-note">A capability description is not permission. The hosted governor evaluates each request.</p>
      </div>
    </div>
  )
}
