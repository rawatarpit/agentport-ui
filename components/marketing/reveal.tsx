'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

type Direction = 'up' | 'left' | 'right'

/**
 * One-shot viewport entrance. The element is visible by default; the inline
 * bootstrap in the root layout adds `reveal-ready` before paint only when motion
 * is allowed, and CSS hides unrevealed nodes only inside that class. With JS
 * off, or with reduced motion, every element renders in its final state.
 */
export function Reveal({
  children,
  delay = 0,
  direction = 'up',
  variant = 'fade',
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  direction?: Direction
  variant?: 'fade' | 'bar'
  className?: string
  as?: 'div' | 'section' | 'li' | 'span' | 'p'
}) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node || node.classList.contains('is-visible')) return
    if (!('IntersectionObserver' in window)) {
      node.classList.add('is-visible')
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const style = { '--reveal-delay': `${delay}ms` } as CSSProperties

  return (
    <Tag
      ref={ref as never}
      {...(variant === 'bar' ? { 'data-reveal-bar': '' } : { 'data-reveal': direction })}
      style={style}
      className={className}
    >
      {children}
    </Tag>
  )
}
