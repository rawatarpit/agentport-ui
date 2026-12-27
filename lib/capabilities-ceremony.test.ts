import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The embedded browser does not support native prompt dialogs. A typed
// widening ceremony must stay on the page so the merchant can complete it.
describe('capability publish ceremony', () => {
  it('renders an inline business-name challenge and does not call prompt()', () => {
    const source = readFileSync('components/capabilities-editor.tsx', 'utf8')
    expect(source).not.toContain('window.prompt(')
    expect(source).toContain('applyConfig({ preview: true })')
    expect(source).toContain('Confirm business name & apply')
    expect(source).toContain('reviewDigest: typedChallenge.reviewDigest')
    expect(source).toContain('The current version remains active')
  })

  it('invalidates a pending challenge when any saved draft content changes', () => {
    const source = readFileSync('components/capabilities-editor.tsx', 'utf8')
    for (const handler of ['save', 'toggle', 'updateExtra', 'commit']) {
      const start = source.indexOf(`const ${handler} =`)
      expect(start).toBeGreaterThan(-1)
      const body = source.slice(start, start + 260)
      expect(body, handler).toContain('setTypedChallenge(null)')
      expect(body, handler).toContain("setTypedName('')")
    }
  })
})
