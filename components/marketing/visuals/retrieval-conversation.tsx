/**
 * AgentPort information retrieval conversation.
 * An AI assistant asks about a business; the answer comes from information the
 * business configured for access. Private or unconfigured information is not
 * suggested as accessible.
 */
export function RetrievalConversation() {
  const bubbles = [
    { who: 'agent', text: "What are your business hours next week?" },
    {
      who: 'business',
      text: "We're open Monday to Friday, 9am to 5pm, and Saturday 10am to 2pm. Closed Sunday.",
    },
    { who: 'agent', text: "Can I book a consultation for Tuesday at 2pm?" },
    {
      who: 'business',
      text: "Yes. Tuesday at 2pm is available. Shall I hold it for you?",
    },
  ]

  return (
    <div className="ap-panel-strong overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          information retrieval
        </span>
        <span className="rounded-full border border-ink-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Demo conversation
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <div className="space-y-4">
          {bubbles.map((bubble, i) => (
            <div
              key={i}
              className={`flex ${
                bubble.who === 'agent' ? 'items-start' : 'justify-end items-start'
              }`}
            >
              <div
                className={`max-w-[70%] rounded-[20px] px-4 py-3 text-sm leading-relaxed ${
                  bubble.who === 'agent'
                    ? 'bg-surface-muted text-ap-text border border-ink-line/60'
                    : 'bg-ap-brand text-ap-bone'
                }`}
              >
                {bubble.text}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="border-t border-ink-line bg-ink/5 px-5 py-3 text-[11px] leading-relaxed text-ap-text-faint mt-4">
        The assistant receives only what this business configured for access through
        AgentPort. Nothing private or unconfigured is automatically available.
      </p>
    </div>
  )
}
