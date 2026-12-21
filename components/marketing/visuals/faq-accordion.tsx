export function FaqAccordion({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-[#E3E8EF] bg-white">
      {items.map((item, index) => (
        <details key={item.question} className="group border-b border-[#E8EDF4] last:border-b-0" open={index === 0}>
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 px-5 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3157D5]/50 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span className="flex min-w-0 gap-4">
              <span className="mt-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-[16px] font-medium leading-7 text-[#101827] sm:text-[17px]">{item.question}</span>
            </span>
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D5DEEA] text-[#3157D5] transition-transform duration-200 group-open:rotate-45"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M8 2v12M2 8h12" />
              </svg>
            </span>
          </summary>
          <div className="px-5 pb-6 pl-[3.25rem] sm:px-6 sm:pl-[4rem]">
            <p className="max-w-[720px] text-[15px] leading-7 text-[#64748B]">{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  )
}
