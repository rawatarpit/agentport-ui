import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const read = (path: string): string => readFileSync(join(process.cwd(), path), 'utf8')

function tsxFiles(directory: string): string[] {
  const found: string[] = []
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) found.push(...tsxFiles(path))
    else if (entry.endsWith('.tsx')) found.push(path)
  }
  return found
}

/**
 * Motion can make an illustration read as a live record. These guards lock the
 * two boundaries that matter here: entrances stay cheap and opt-in, and no
 * control or transition invents activity, a decision, or a value.
 */
describe('marketing motion stays truthful and cheap', () => {
  it('keeps entrances opt-in and compositor-only', () => {
    const css = read('app/globals.css')
    expect(css).toContain('--ap-ease-out: cubic-bezier(0.22, 1, 0.36, 1);')
    expect(css).not.toContain('transition: all')
    expect(css).not.toMatch(/\bscale\(0\)/)
    const frames = [...css.matchAll(/@keyframes ap-[\w-]+\s*\{([\s\S]*?)\n\}/g)].map((m) => m[1])
    expect(frames.length).toBeGreaterThan(0)
    for (const frame of frames) {
      for (const property of ['width:', 'height:', 'margin:', 'padding:', 'top:', 'left:']) {
        expect(frame, property).not.toContain(property)
      }
    }
    for (const file of tsxFiles('components/marketing')) {
      expect(read(file), file).not.toContain('transition-all')
    }
    expect(read('components/site-nav.tsx')).not.toContain('transition-all')
  })

  it('renders final content when motion is reduced', () => {
    const css = read('app/globals.css')
    expect(css).toContain('transition: none !important')
    expect(css).toContain('animation-duration: 0.01ms !important')
    const reduceBlocks =
      css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\n\}/g)?.join('\n') ?? ''
    expect(reduceBlocks).not.toBe('')
    expect(reduceBlocks).toContain('.reveal-ready [data-reveal-stagger]:not(.is-visible) > *')
    expect(reduceBlocks).toContain('opacity: 1;')
    expect(reduceBlocks).toContain('transform: none;')
    expect(reduceBlocks).toContain('[data-public] .ap-press:active')
  })

  it('emits the exact stagger attribute its CSS animates', () => {
    const component = read('components/marketing/reveal.tsx')
    const css = read('app/globals.css')
    expect(component).toContain("variant === 'stagger'")
    expect(component).toContain("{ 'data-reveal-stagger': '' }")
    expect(css).toContain('[data-reveal-stagger].is-visible > *')
    expect(css).toContain('animation: ap-rise-in')
  })

  it('reveals keyboard-focused elements and cleans up its observer', () => {
    const src = read('components/marketing/reveal.tsx')
    expect(src).toContain("addEventListener('focusin', show)")
    expect(src).toContain("removeEventListener('focusin', show)")
    expect(src).toContain("!('IntersectionObserver' in window)")
    expect(src).toContain('observer.unobserve(entry.target)')
    expect(src).toContain('observer.disconnect()')
  })

  it('never ties any interactive preview state to scroll or a timer', () => {
    const steps = read('components/marketing/visuals/how-it-works-visual.tsx')
    expect(steps).toContain('onClick={() => setActive(index)}')
    const previews = [
      'components/marketing/visuals/how-it-works-visual.tsx',
      'components/marketing/visuals/request-lifecycle-visual.tsx',
    ]
    for (const path of previews) {
      expect(read(path), path).not.toMatch(
        /addEventListener\(['"]scroll|IntersectionObserver|setInterval|setTimeout\(/,
      )
    }
  })

  it('keeps interactive controls operable by keyboard', () => {
    const lifecycle = read('components/marketing/visuals/request-lifecycle-visual.tsx')
    expect(lifecycle).toContain('aria-pressed={selected}')
    expect(lifecycle).toContain('onClick={() => setState(key)}')
    const faq = read('components/marketing/visuals/faq-accordion.tsx')
    expect(faq).toContain('<details')
    expect(faq).toContain('<summary')
    expect(faq).not.toContain('onClick')
  })

  it('keeps the analytics section honest about unknown state', () => {
    const src = read('components/marketing/visuals/analytics-visibility-visual.tsx')
    expect(src).toContain('Unknown when no data is received')
    expect(src).toContain('Unknown stays unknown')
    expect(src).not.toMatch(/Live now|Active now|real[- ]time/i)
  })

  it('keeps the nav scroll state visual only', () => {
    const src = read('components/site-nav.tsx')
    expect(src).toContain('node.dataset.scrolled')
    expect(src).not.toContain('shadow-')
  })

  it('adds no live-activity claim to any marketing component', () => {
    for (const file of tsxFiles('components/marketing')) {
      const src = read(file)
      expect(src, file).not.toMatch(/Live now|Active now|real[- ]time activity|fake activity/i)
    }
  })
})
