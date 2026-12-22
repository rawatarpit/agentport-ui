'use client'

import { useEffect, useRef } from 'react'

export function useViewportCycle(callback: () => void, interval = 4200) {
  const rootRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    let timer: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && timer === undefined) {
        timer = window.setInterval(() => callbackRef.current(), interval)
      } else if (!entry.isIntersecting && timer !== undefined) {
        window.clearInterval(timer)
        timer = undefined
      }
    }, { threshold: 0.3 })

    observer.observe(root)
    return () => {
      if (timer !== undefined) window.clearInterval(timer)
      observer.disconnect()
    }
  }, [interval])

  return rootRef
}
