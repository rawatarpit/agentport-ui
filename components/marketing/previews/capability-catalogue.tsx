'use client'

import { useState } from 'react'

/**
 * Capability catalogue preview (marketing preview).
 *
 * Shows the business capabilities a merchant can expose to agents — each with
 * a name, description, type (read or write), availability and access
 * configuration. Uses real product terminology from the capability model.
 *
 * No tenant data is read and no usage counts are fabricated. Filtering is
 * local and safe.
 */
export function CapabilityCatalogue() {
  const capabilities = [
    {
      id: 'consultation',
      name: 'Consultation request',
      desc: 'Book a business consultation with the merchant.',
      type: 'write' as const,
      available: true,
      access: 'Requires confirmation',
    },
    {
      id: 'onboarding',
      name: 'Enterprise onboarding',
      desc: 'Guide new customers through setup and provisioning.',
      type: 'write' as const,
      available: true,
      access: 'Requires confirmation',
    },
    {
      id: 'enquiry',
      name: 'Service enquiry',
      desc: 'Ask about specific service details and availability.',
      type: 'read' as const,
      available: true,
      access: 'Allowed',
    },
    {
      id: 'catalogue',
      name: 'Service catalogue',
      desc: 'List supported services, attributes and pricing basis.',
      type: 'read' as const,
      available: true,
      access: 'Allowed',
    },
    {
      id: 'account',
      name: 'Account changes',
      desc: 'Modify account settings and preferences.',
      type: 'write' as const,
      available: false,
      access: 'Refused',
    },
    {
      id: 'status',
      name: 'Order status',
      desc: 'Check the status of an order or booking.',
      type: 'read' as const,
      available: false,
      access: 'Refused',
    },
  ] as const

  const [filter, setFilter] = useState<'all' | 'read' | 'write'>('all')

  const filtered = capabilities.filter(
    (c) => filter === 'all' || c.type === filter,
  )

  const typeTone = (type: string) =>
    type === 'read'
      ? 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark'
      : 'border-ap-line/60 bg-ap-bone/50 text-ap-text-dim'

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
          Capability management
        </p>
        <h3 className="mt-2 font-ap-display text-[20px] font-medium text-ap-ink sm:text-[24px]">
          Expose the capabilities you support
        </h3>
        <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
          List the business services and actions you support, with descriptions,
          type and access configuration. Only capabilities you mark available
          are discoverable by agents.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-6">
        {(['all', 'read', 'write'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`ap-press ap-tab rounded-[7px] border px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
              filter === f
                ? 'border-ap-brand bg-ap-brand text-white'
                : 'border-ap-line bg-white text-ap-text-dim hover:border-ap-brand-line/60'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="rounded-[12px] border border-ap-line bg-white overflow-hidden">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-ap-line bg-ap-bone">
              <th className="label px-5 py-3 font-normal">Capability</th>
              <th className="label px-5 py-3 font-normal">Description</th>
              <th className="label px-5 py-3 font-normal">Type</th>
              <th className="label px-5 py-3 font-normal">Available</th>
              <th className="label px-5 py-3 font-normal">Access</th>
            </tr>
          </thead>
          <tbody key={filter} className="ap-swap-soft divide-y divide-ap-line">
            {filtered.map((cap) => (
              <tr key={cap.id} className="hover:bg-ap-bone/30">
                <td className="px-5 py-4">
                  <p className="font-ap-mono text-[12px] font-medium text-ap-ink">
                    {cap.name}
                  </p>
                </td>
                <td className="px-5 py-4 text-ap-text-dim">{cap.desc}</td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-[6px] border px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.1em] ${typeTone(
                      cap.type,
                    )}`}
                  >
                    {cap.type}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`font-ap-mono text-[11px] ${
                      cap.available
                        ? 'text-ap-brand-dark font-semibold'
                        : 'text-ap-text-dim'
                    }`}
                  >
                    {cap.available ? 'Available' : 'Not available'}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-[6px] border px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.1em] ${
                      cap.access === 'Allowed'
                        ? 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark'
                        : cap.access === 'Refused'
                        ? 'border-ap-line/60 bg-ap-bone/50 text-ap-text-dim'
                        : 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                    }`}
                  >
                    {cap.access}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-ap-text-dim">
                  No capabilities match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 font-ap-mono text-[11px] leading-relaxed text-ap-text-faint">
        Capability names and types reflect the real product model. Availability
        and access are shown as example configurations only; a merchant&apos;s
        actual configuration is managed in the dashboard and applied through
        the hosted governor.
      </p>
    </div>
  )
}
