'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

type Direction = 'up' | 'left' | 'right'
type Variant = 'fade' | 'bar' | 'headline' | 'visual' | 'stagger'

/**
 * One-shot viewport entrance. The element is visible by default; the inline
 * bootstrap in the root layout adds `reveal-ready` before paint only when motion
 * is allowed, and CSS hides unrevealed nodes only inside that class. With JS
 * off, or with reduced motion, every element renders in its final state.
 *
 * Variants are different compositions, not different intensities of the same
 * fade: headline lifts further, visual scales into place, and stagger sequences
 * its children. Keyboard focus reveals a node too, so tabbing never lands on
 * an invisible control.
 */
export function Reveal({
  children,
  delay = 0,
  direction = 'up',
  variant = 'fade',
  className = '',
  step,
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  direction?: Direction
  variant?: Variant
  className?: string
  step?: number
  as?: 'div' | 'section' | 'nav' | 'li' | 'ol' | 'ul' | 'span' | 'p'
}) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node || node.classList.contains('is-visible')) return
    const show = () => node.classList.add('is-visible')
    if (!('IntersectionObserver' in window)) {
      show()
      return
    }
    node.addEventListener('focusin', show)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          show()
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    observer.observe(node)
    return () => {
      node.removeEventListener('focusin', show)
      observer.disconnect()
    }
  }, [])

  const style = { '--reveal-delay': `${delay}ms` } as CSSProperties
  // Each variant emits the exact attribute its CSS selector consumes. A shared
  // `data-reveal-variant` with a value check would let a renamed variant render
  // with no entrance at all.
  const dataAttributes =
    variant === 'bar'
      ? { 'data-reveal-bar': '' }
      : variant === 'stagger'
        ? { 'data-reveal-stagger': '' }
        : variant === 'fade'
          ? { 'data-reveal': direction }
          : { 'data-reveal-variant': variant }

  return (
    <Tag
      ref={ref as never}
      {...dataAttributes}
      {...(step ? { 'data-hero-step': step } : {})}
      style={style}
      className={className}
    >
      {children}
    </Tag>
  )
}
