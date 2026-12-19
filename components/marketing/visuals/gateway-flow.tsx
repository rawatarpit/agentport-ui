import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

export function GatewayFlow({ variant = 'hero' }: { variant?: 'hero' | 'access' }) {
  const detailed = variant === 'access'

  return (
    <div className={`ap-gateway-flow ${detailed ? 'ap-gateway-flow-detailed' : ''}`}>
      <div className="ap-flow-grid">
        <div className="ap-flow-node">
          <p className="ap-flow-kicker">AI agents</p>
          <p className="ap-flow-title">Ask a question. Request a supported action.</p>
          <div className="ap-flow-chips" aria-label="Request types">
            <span>Question</span>
            <span>Retrieval</span>
            <span>Capability request</span>
          </div>
          {detailed ? (
            <p className="ap-flow-note">Requests arrive from compatible agents. Each one is checked before anything is returned or run.</p>
          ) : null}
        </div>

        <div className="ap-flow-arrow" aria-hidden="true">
          <span />
        </div>

        <div className="ap-flow-core">
          <GatewayMark tone="onNavy" className="ap-flow-mark" />
          <p className="ap-flow-core-title">AgentPort</p>
          <p className="ap-flow-core-label">Controlled access layer</p>
          {detailed ? (
            <p className="ap-flow-core-note">Policy evaluation happens here, before access or execution.</p>
          ) : null}
        </div>

        <div className="ap-flow-arrow" aria-hidden="true">
          <span />
        </div>

        <div className="ap-flow-node ap-flow-business">
          <p className="ap-flow-kicker">Business</p>
          <div className="ap-business-outputs">
            <div className="ap-business-output">
              <span className="ap-output-index">01</span>
              <div>
                <p className="ap-output-title">Business information</p>
                <p className="ap-output-note">Selected facts, policies and source references.</p>
              </div>
            </div>
            <div className="ap-business-output">
              <span className="ap-output-index">02</span>
              <div>
                <p className="ap-output-title">Supported capabilities</p>
                <p className="ap-output-note">The actions you allow agents to request.</p>
              </div>
            </div>
          </div>
          {detailed ? (
            <p className="ap-flow-note">You decide what is available. Categories you do not select stay outside the access layer.</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
