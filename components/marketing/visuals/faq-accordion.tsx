export function FaqAccordion({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div className="border-t border-[#DCE4F1]">
      {items.map((item, index) => (
        <details key={item.question} className="group border-b border-[#DCE4F1]" open={index === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden">
            <span className="text-[17px] font-medium leading-7 text-[#101827]">{item.question}</span>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D5DEEA] text-[#3157D5] transition-transform duration-200 group-open:rotate-45"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M8 2v12M2 8h12" />
              </svg>
            </span>
          </summary>
          <div className="pb-6 pr-10">
            <p className="max-w-[720px] text-[15px] leading-7 text-[#64748B]">{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  )
}
