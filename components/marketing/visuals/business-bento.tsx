/**
 * Business bento: four tiles, each showing a product surface rather than
 * describing it.
 *
 * The measured reference composition alternates a wide tile with a narrow one
 * and flips which side is wide on the second row (638/286 with a 66px gutter).
 * A single two-column grid cannot express that, so each row is its own grid:
 * row one is wide-then-narrow, row two narrow-then-wide. Below `lg` the tiles
 * stack and the inset is dropped so each panel is full width.
 */
export function BusinessBento() {
  return (
    <div className="space-y-[26px] lg:px-[25px]">
      {/* Row one: wide tile, then narrow tile. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2.23fr)_minmax(0,1fr)] lg:gap-[66px]">
        <div className="rounded-[20px] border border-ap-line bg-ap-bone p-6 shadow-card sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:items-center">
            <div>
              <h3 className="font-ap-display text-[17px] font-medium leading-[1.5] tracking-[-0.01em] text-ap-ink">
                Your business information
              </h3>
              <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.4] text-ap-text-dim">
                Structured information about your services, policies and availability, published
                once and read from one configured place.
              </p>
              <p className="mt-5 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
                Selected by you
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Profile and hours', value: 'Published' },
                { label: 'Service details', value: 'Published' },
                { label: 'Availability', value: 'Published' },
                { label: 'Policies', value: 'Published' },
              ].map((row) => (
                <div key={row.label} className="rounded-[14px] border border-ap-line bg-ap-bone p-4">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                    {row.label}
                  </p>
                  <p className="mt-1.5 text-[13px] font-medium text-ap-ink">{row.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[20px] border border-ap-line bg-ap-bone p-6 shadow-card sm:p-8">
          <h3 className="font-ap-display text-[17px] font-medium leading-[1.5] tracking-[-0.01em] text-ap-ink">
            Information retrieval
          </h3>
          <p className="mt-3 text-[15px] leading-[1.4] text-ap-text-dim">
            Agents retrieve configured answers. Nothing outside your configuration is available.
          </p>
          <div className="mt-6 rounded-[14px] border border-ap-line bg-ap-bone p-4">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
              Agent asks
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-ap-ink">
              Do you offer enterprise onboarding?
            </p>
            <div className="mt-3 rounded-[10px] border border-ap-brand-line/40 bg-ap-brand-soft p-3">
              <p className="text-[12px] leading-relaxed text-ap-brand-dark">
                Answered from your published onboarding information.
              </p>
            </div>
          </div>
          <p className="mt-4 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
            Read-only access
          </p>
        </div>
      </div>

      {/* Row two: narrow tile, then wide tile. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.23fr)] lg:gap-[66px]">
        <div className="rounded-[20px] border border-ap-line bg-ap-bone p-6 shadow-card sm:p-8">
          <h3 className="font-ap-display text-[17px] font-medium leading-[1.5] tracking-[-0.01em] text-ap-ink">
            Business actions
          </h3>
          <p className="mt-3 text-[15px] leading-[1.4] text-ap-text-dim">
            Configured capabilities an agent can request, under the permissions you define.
          </p>
          <ul className="mt-6 space-y-2.5">
            {['Request consultation', 'Check availability', 'Submit enquiry', 'Create booking'].map(
              (item) => (
                <li
                  key={item}
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-ap-line px-3 py-2.5"
                >
                  <span className="text-[13px] text-ap-text">{item}</span>
                  <span className="shrink-0 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-ap-text-faint">
                    Available
                  </span>
                </li>
              ),
            )}
          </ul>
          <p className="mt-4 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
            You publish the list
          </p>
        </div>

        <div className="rounded-[20px] border border-ap-line bg-ap-bone p-6 shadow-card sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.58fr)_minmax(0,0.42fr)] lg:items-center">
            <div className="overflow-hidden rounded-[14px] border border-ap-line">
              {[
                { label: 'Read information', value: 'Allowed', tone: 'brand' },
                { label: 'Discover capabilities', value: 'Allowed', tone: 'brand' },
                { label: 'Submit a request', value: 'Requires confirmation', tone: 'amber' },
                { label: 'Delete or publish', value: 'Refused', tone: 'danger' },
              ].map((row, i) => (
                <div
                  key={row.label}
                  className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 ${
                    i === 0 ? '' : 'border-t border-ap-line'
                  }`}
                >
                  <span className="text-[13px] text-ap-text">{row.label}</span>
                  <span
                    className={`rounded-full border px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] ${
                      row.tone === 'brand'
                        ? 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark'
                        : row.tone === 'amber'
                          ? 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                          : 'border-ap-danger/30 bg-ap-danger-soft text-ap-danger'
                    }`}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="font-ap-display text-[17px] font-medium leading-[1.5] tracking-[-0.01em] text-ap-ink">
                Business control
              </h3>
              <p className="mt-3 text-[15px] leading-[1.4] text-ap-text-dim">
                Each capability carries the rule you gave it. Confirmation points are decided on the
                hosted path, never by a browser button.
              </p>
              <p className="mt-5 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
                Allowed, held, or refused
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
