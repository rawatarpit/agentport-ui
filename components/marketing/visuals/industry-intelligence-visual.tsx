export function IndustryIntelligenceVisual() {
  return (
    <div className="relative mx-auto max-w-[620px]">
      <div className="absolute -right-3 top-6 h-[88%] w-[88%] rounded-[24px] border border-[#DCE4F0] bg-[#F4F7FB]" aria-hidden="true" />
      <div className="relative rounded-[26px] border border-[#D5DEEA] bg-white p-6 sm:p-8">
        <div className="flex items-start justify-between gap-6 border-b border-[#E3E8EF] pb-6">
          <div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#3157D5]">Industry Intelligence</p>
            <h3 className="mt-4 max-w-[360px] font-ap-display text-[2rem] leading-[1.08] tracking-[-0.03em] text-[#101827]">
              Agent economy readiness brief
            </h3>
            <p className="mt-4 max-w-[360px] text-[14px] leading-7 text-[#64748B]">
              A research publication built from public sources and the context you provide.
            </p>
          </div>
          <div className="hidden rounded-[16px] border border-[#E3E8EF] bg-[#F8FAFC] px-4 py-3 sm:block">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">Preview</p>
            <p className="mt-2 text-[13px] font-medium text-[#101827]">Public-source brief</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-full border border-[#D7E2F6] bg-[#F4F8FF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
            Public sources
          </span>
          <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
            Dated
          </span>
          <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
            Unknowns marked
          </span>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Sections</p>
            <ol className="mt-4 space-y-3 text-[14px] text-[#172B50]">
              <li className="flex gap-3"><span className="font-ap-mono text-[11px] text-[#94A3B8]">01</span><span>Market signals</span></li>
              <li className="flex gap-3"><span className="font-ap-mono text-[11px] text-[#94A3B8]">02</span><span>Consumer behaviour</span></li>
              <li className="flex gap-3"><span className="font-ap-mono text-[11px] text-[#94A3B8]">03</span><span>Competitive context</span></li>
              <li className="flex gap-3"><span className="font-ap-mono text-[11px] text-[#94A3B8]">04</span><span>Business implications</span></li>
            </ol>
          </div>
          <div className="rounded-[18px] border border-[#E7EBF2] bg-[#FAFAFA] p-5">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Excerpt</p>
            <p className="mt-4 text-[15px] leading-8 text-[#172B50]">
              “Evidence is strongest where public sources align. Where evidence is limited or missing, the brief marks
              the gap as unknown.”
            </p>
            <div className="mt-5 border-t border-[#E3E8EF] pt-4 text-[12px] leading-6 text-[#64748B]">
              Sources are dated and shown in the report.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
