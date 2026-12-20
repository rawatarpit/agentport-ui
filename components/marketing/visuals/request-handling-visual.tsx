const STAGES = [
  { title: 'Request received.', note: 'An agent asks for information or a supported action.' },
  { title: 'Policy evaluation.', note: 'AgentPort checks the request against the rules you defined.' },
  { title: 'Decision.', note: 'The request can be allowed, refused, or require confirmation.' },
  { title: 'Confirmation where required.', note: 'A person confirms before a supported action continues.' },
  { title: 'Execution attempt.', note: 'The supported action is attempted through the configured path.' },
  { title: 'Outcome.', note: 'The result is recorded separately from the decision.' },
] as const

export function RequestHandlingVisual() {
  return (
    <div className="rounded-[30px] border border-[#E3E8EF] bg-[linear-gradient(180deg,#FCFCFD_0%,#FFFFFF_100%)] p-5 sm:p-7">
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] xl:items-start">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {STAGES.map((stage, index) => (
            <div key={stage.title} className="relative rounded-[20px] border border-[#DCE4F0] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#3157D5]">Stage {index + 1}</p>
                <span className="h-1.5 w-1.5 rounded-full bg-[#9CB4F0]" aria-hidden="true" />
              </div>
              <p className="mt-3 text-[16px] font-medium leading-7 text-[#101827]">{stage.title}</p>
              <p className="mt-2 text-[13px] leading-6 text-[#64748B]">{stage.note}</p>
            </div>
          ))}
        </div>

        <div className="rounded-[24px] border border-[#D8E2F3] bg-white p-5 sm:p-6">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Decision paths</p>
          <div className="mt-5 space-y-3">
            <div className="rounded-[16px] border border-[#CFE0D4] bg-[#F7FBF8] p-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#5A9A72]" aria-hidden="true" />
                <p className="text-[15px] font-medium text-[#1F5C3A]">Allowed.</p>
              </div>
              <p className="mt-2 text-[13px] leading-6 text-[#567565]">The request can continue under the rules you defined.</p>
            </div>
            <div className="rounded-[16px] border border-[#ECD9B8] bg-[#FFFBF2] p-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#D4A04A]" aria-hidden="true" />
                <p className="text-[15px] font-medium text-[#8A5A12]">Confirmation required.</p>
              </div>
              <p className="mt-2 text-[13px] leading-6 text-[#7A6A52]">A person must confirm before the action is attempted.</p>
            </div>
            <div className="rounded-[16px] border border-[#E8D2D2] bg-[#FCF7F7] p-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#C97A7A]" aria-hidden="true" />
                <p className="text-[15px] font-medium text-[#8E3B3B]">Refused.</p>
              </div>
              <p className="mt-2 text-[13px] leading-6 text-[#7A6464]">The request stops when it does not meet the defined rules.</p>
            </div>
          </div>
          <div className="mt-5 border-t border-[#E3E8EF] pt-4 text-[13px] leading-6 text-[#64748B]">
            Approval is not execution. The outcome is recorded after the execution attempt.
          </div>
        </div>
      </div>
    </div>
  )
}
