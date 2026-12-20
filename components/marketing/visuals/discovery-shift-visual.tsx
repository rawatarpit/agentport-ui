export function DiscoveryShiftVisual() {
  return (
    <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-6 sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center">
        <div className="rounded-[20px] border border-[#E3E8EF] bg-[#F7F8FA] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">Before</p>
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#E3E8EF] bg-white px-4 py-3">
              <p className="text-[13px] text-[#64748B]">Person looking for a business</p>
              <p className="mt-2 text-[15px] leading-7 text-[#172B50]">Searches, opens pages, compares tabs, fills forms.</p>
            </div>
            <div className="flex gap-2">
              {['Website', 'Listings', 'Forms'].map((item) => (
                <span key={item} className="rounded-full border border-[#E3E8EF] bg-white px-3 py-1 text-[11px] text-[#64748B]">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D5DEEA] bg-white text-[#3157D5]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path d="M5 12h14m-5-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#C9D8F7] bg-[#F5F8FF] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#3157D5]">Now</p>
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#D8E3F8] bg-white px-4 py-3">
              <p className="text-[13px] text-[#64748B]">Person using an AI agent</p>
              <p className="mt-2 text-[15px] leading-7 text-[#172B50]">Asks an agent to find options, get answers, and request actions.</p>
            </div>
            <div className="flex gap-2">
              {['Ask', 'Compare', 'Request'].map((item) => (
                <span key={item} className="rounded-full border border-[#D8E3F8] bg-white px-3 py-1 text-[11px] text-[#3157D5]">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6 border-t border-[#E3E8EF] pt-5">
        <p className="max-w-[760px] text-[14px] leading-7 text-[#64748B]">
          The business still needs to be understood, trusted, and easy to act on. The difference is that an AI agent
          may be the one doing the reading and requesting.
        </p>
      </div>
    </div>
  )
}
