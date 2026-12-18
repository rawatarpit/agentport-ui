'use client'

import { useState } from 'react'

/**
 * Information management preview (marketing preview).
 *
 * Shows which categories of business information a business can make
 * discoverable to compatible agents, using real product terminology:
 * website information, services, product information, documentation and
 * business policies. Visitors can toggle availability per category.
 *
 * No tenant data is read and no counts are fabricated. Toggling is local and
 * safe; it does not change any customer settings.
 */
export function InformationManagement() {
  const categories = [
    {
      id: 'website',
      label: 'Website information',
      desc: 'Public pages, contact details and business hours.',
    },
    {
      id: 'services',
      label: 'Services',
      desc: 'Service catalogue, availability and lead times.',
    },
    {
      id: 'products',
      label: 'Product information',
      desc: 'Product details, specifications and pricing basis.',
    },
    {
      id: 'docs',
      label: 'Documentation',
      desc: 'Integration guides, API references and setup material.',
    },
    {
      id: 'policies',
      label: 'Business policies',
      desc: 'Terms of service, privacy and refund policies.',
    },
  ] as const

  const [exposed, setExposed] = useState<Record<string, boolean>>({
    website: true,
    services: true,
    products: false,
    docs: false,
    policies: true,
  })

  const toggle = (id: string) =>
    setExposed((prev) => ({ ...prev, [id]: !prev[id] }))

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
          Business information
        </p>
        <h3 className="mt-2 font-ap-display text-[20px] font-medium text-ap-ink sm:text-[24px]">
          Choose what agents can discover
        </h3>
        <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
          You select which information sources compatible agents may retrieve.
          Categories not selected here are not exposed by default.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const isExposed = exposed[cat.id] ?? false
          return (
            <div
              key={cat.id}
              className={`rounded-[12px] border p-5 transition-colors duration-200 ease-quint ${
                isExposed
                  ? 'border-ap-brand-line/40 bg-ap-brand-soft'
                  : 'border-ap-line bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="font-ap-mono text-[11px] font-semibold text-ap-ink">
                    {cat.label}
                  </p>
                  <p className="mt-1 text-[12px] text-ap-text-dim">
                    {cat.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(cat.id)}
                  aria-pressed={isExposed}
                  aria-label={`Toggle ${cat.label}`}
                  className={`ap-press rounded-[7px] border px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.1em] ${
                    isExposed
                      ? 'border-ap-brand-line bg-ap-brand-soft text-ap-brand-dark'
                      : 'border-ap-line bg-white text-ap-text-dim'
                  }`}
                >
                  {isExposed ? 'Exposed' : 'Not exposed'}
                </button>
              </div>
              <div className="mt-4 rounded-[8px] border border-ap-line bg-ap-bone p-3">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">
                  Retrieval behaviour
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-ap-text-dim">
                  {isExposed
                    ? 'Agents can retrieve this information when they ask, with source references returned.'
                    : 'Agents cannot retrieve this category. Requests for it are refused by your rules.'}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-4 font-ap-mono text-[11px] leading-relaxed text-ap-text-faint">
        This preview is local only. Changing a category here does not update
        any customer configuration; applied changes take effect through the
        hosted governor after review and approval.
      </p>
    </div>
  )
}
