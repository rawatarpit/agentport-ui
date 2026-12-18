import type { ReactNode } from 'react'

/**
 * Closing CTA panel: a restrained container for the final call to action.
 *
 * Renders as a light card so it stands out against either a white or a navy
 * section background. Decorative geometry is avoided; the Gateway symbol and
 * architectural graphic are passed in as children.
 */
export function ClosingCtaPanel({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden rounded-[16px] border border-ap-line bg-white p-8 sm:p-12">
      <div className="relative mx-auto max-w-[64ch] text-center">{children}</div>
    </div>
  )
}
