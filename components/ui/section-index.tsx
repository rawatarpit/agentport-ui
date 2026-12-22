import Link from 'next/link'

/** A small map of the pages behind a hub. Every href is a real route. */
export function SectionIndex({
  title,
  description,
  items,
}: {
  title: string
  description?: string
  items: Array<{ href: string; label: string; hint: string }>
}) {
  return (
    <section className="console-section space-y-3">
      <div>
        <h2 className="font-display text-[18px] font-semibold leading-tight tracking-[-0.04em] text-bone">{title}</h2>
        {description ? <p className="mt-1 text-[13px] leading-relaxed text-bone-dim">{description}</p> : null}
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="panel console-link-card block h-full p-5 transition-[transform,border-color,box-shadow] duration-200 ease-quint hover:border-ring/50 hover:shadow-lift active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              <span className="label">{item.label}</span>
              <span className="mt-2 block text-[13px] leading-relaxed text-bone-dim">{item.hint}</span>
              <span aria-hidden="true" className="mt-3 block font-sans text-[12px] font-medium text-ring">Open →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
