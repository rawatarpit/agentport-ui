import type { Config } from 'tailwindcss'

/**
 * A deliberately small token set, resolved through CSS variables so the
 * product ships both themes. Dark is the default (`.dark` on <html>);
 * light is the absence of it. Semantic colors (verdant/amber/rust) hold
 * their meaning in both — a refusal is rust on paper too.
 *
 * Values live in `app/globals.css` (`:root` = light, `.dark` = dark) so the
 * toggle is one class flip with no re-render and no flash (see the inline
 * script in `app/layout.tsx` that sets it before paint).
 */
function rgb(variable: string) {
  return `rgb(var(${variable}) / <alpha-value>)`
}

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: rgb('--ink'), soft: rgb('--ink-soft'), line: rgb('--ink-line') },
        bone: { DEFAULT: rgb('--bone'), dim: rgb('--bone-dim'), faint: rgb('--bone-faint') },
        surface: { muted: rgb('--surface-muted') },
        verdant: { DEFAULT: rgb('--verdant'), soft: rgb('--verdant-soft') },
        amber: { DEFAULT: rgb('--amber') },
        rust: { DEFAULT: rgb('--rust') },
        error: { DEFAULT: rgb('--error') },
        positive: { DEFAULT: rgb('--verdant') },
        negative: { DEFAULT: rgb('--error') },
        warning: { DEFAULT: rgb('--amber') },
        accent: { DEFAULT: rgb('--accent') },
        ring: { DEFAULT: rgb('--ring') },
        // AgentPort marketing brand layer (console tokens preserved above).
        'ap-ink': { DEFAULT: rgb('--ap-ink') },
        'ap-bone': { DEFAULT: rgb('--ap-bone') },
        'ap-brand': { DEFAULT: rgb('--ap-brand') },
        'ap-brand-dark': { DEFAULT: rgb('--ap-brand-dark') },
        'ap-brand-soft': { DEFAULT: rgb('--ap-brand-soft') },
        'ap-brand-line': { DEFAULT: rgb('--ap-brand-line') },
        'ap-secondary': { DEFAULT: rgb('--ap-secondary') },
        'ap-text': { DEFAULT: rgb('--ap-text') },
        'ap-text-dim': { DEFAULT: rgb('--ap-text-dim') },
        'ap-text-faint': { DEFAULT: rgb('--ap-text-faint') },
        'ap-line': { DEFAULT: rgb('--ap-line') },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        'ap-display': ['var(--font-ap-display)', 'Georgia', 'serif'],
        'ap-body': ['var(--font-ap-body)', 'system-ui', 'sans-serif'],
        'ap-mono': ['var(--font-ap-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        panel: 'var(--radius)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        lift: 'var(--shadow-lift)',
      },
      transitionTimingFunction: {
        quint: 'var(--ease-out-quint)',
      },
      padding: {
        sectionCompact: '4rem',
        sectionRegular: '6.5rem',
      },
    },
  },
  plugins: [],
}

export default config
