/**
 * AgentPort information retrieval conversation.
 * A ChatGPT-style AI assistant conversation: a user asks about business
 * information, and the assistant answers using only what the business has
 * configured for access through AgentPort.
 *
 * Reusable across retrieval and action sections.
 */
export function RetrievalConversation({
  title = 'Information retrieval',
  subtitle = 'Illustrative product interaction',
}: {
  title?: string
  subtitle?: string
} = {}) {
  return (
    <div className="ap-panel overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
            {title}
          </span>
          <p className="mt-1 text-[11px] text-ap-text-faint">{subtitle}</p>
        </div>
        <span className="rounded-full border border-ink-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Illustrative demo
        </span>
      </div>

      {/* Conversation header */}
      <div className="px-5 py-4 border-b border-ink-line/60 bg-ink/5">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-surface-muted flex items-center justify-center">
            <span className="text-[10px] font-bold text-ap-text-faint">A</span>
          </div>
          <div>
            <p className="font-mono text-[12px] font-semibold text-ap-ink leading-none">
              External AI assistant
            </p>
            <p className="mt-0.5 text-[10px] text-ap-text-faint">
              Compatible agent · read-only access
            </p>
          </div>
        </div>
      </div>

      {/* Conversation canvas */}
      <div className="p-4 sm:p-5 h-[340px] overflow-y-auto">
        <div className="flex flex-col gap-5">
          {/* User turn */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-end">
              <div className="max-w-[75%] rounded-[18px] rounded-tl-none bg-surface-muted border border-ink-line/60 p-3.5 text-sm leading-relaxed text-ap-text">
                Can you tell me whether the company offers enterprise onboarding and what the usual process looks like?
              </div>
            </div>
            <p className="text-[10px] text-ap-text-faint">You · just now</p>
          </div>

          {/* Assistant turn */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-[18px] rounded-tr-none bg-ap-brand p-3.5 text-ap-bone leading-relaxed text-sm">
                <p className="font-medium mb-2">
                  I found the enterprise onboarding information made available by the business.
                </p>
                <p className="mb-2">Enterprise onboarding includes:</p>
                <ul className="list-disc list-inside space-y-1 mb-3 text-ap-bone">
                  <li>An initial requirements discussion.</li>
                  <li>A solution and implementation review.</li>
                  <li>A proposed onboarding plan.</li>
                  <li>Coordination with the relevant team.</li>
                </ul>
                Would you like me to submit an onboarding enquiry?
              </div>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-[10px] text-ap-brand">AgentPort</span>
              <p className="text-[10px] text-ap-text-faint">Retrieved from configured business information</p>
            </div>
          </div>

          {/* Status turn (subtle) */}
          <div className="flex justify-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-ink-line/40 bg-ink/20">
              <span className="h-1.5 w-1.5 rounded-full bg-verdant" aria-hidden="true" />
              <p className="text-[10px] font-mono text-ap-text-faint uppercase tracking-[0.12em]">
                Read-only access · no private data exposed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-ink-line px-5 py-4">
        <div className="rounded-[18px] border border-ink-line bg-ap-bone p-2.5 sm:p-3 flex items-center gap-2">
          <input
            type="text"
            placeholder="Ask about your business information…"
            className="w-full bg-transparent border-none outline-none text-[13px] text-ap-ink placeholder:text-ap-text-faint sm:text-sm"
            readOnly
            aria-label="Composer (illustrative, non-functional demo)"
          />
          <button
            aria-label="Send (illustrative, non-functional demo)"
            className="shrink-0 rounded-full p-1.5 text-ap-text-faint hover:text-ap-brand transition-colors duration-200"
            disabled
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
        <p className="mt-2 text-[10px] text-ap-text-faint">
          The assistant receives only what this business configured for access
          through AgentPort. Nothing private or unconfigured is automatically
          available.
        </p>
      </div>
    </div>
  )
}
