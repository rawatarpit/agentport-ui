import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The embedded browser does not support native prompt dialogs. A typed
// widening ceremony must stay on the page so the merchant can complete it.
describe('capability publish ceremony', () => {
  it('keeps review and apply blocked during revocation and clears the old review on success', () => {
    const editor = readFileSync('components/capabilities-editor.tsx', 'utf8')
    const tokens = readFileSync('components/backend-token.tsx', 'utf8')
    expect(editor).toContain('const applying = publishing || revoking')
    expect(editor).toContain('busy={revoking} setBusy={setRevoking}')
    for (const handler of ['commit', 'confirmTypedApply']) {
      const start = editor.indexOf(`const ${handler} =`)
      expect(editor.slice(start, start + 140)).toContain('if (applying) return')
    }
    const revoke = tokens.slice(tokens.indexOf('async function revokeToken'))
    expect(revoke).toMatch(/if \(disabled \|\| busy\) return[\s\S]*setBusy\(true\)[\s\S]*await fetch[\s\S]*onRevoke\(\)[\s\S]*setBusy\(false\)/)
    const reset = editor.slice(editor.indexOf('onRevoke={() =>'), editor.indexOf('onRevoke={() =>') + 220)
    expect(reset).toContain('setTypedChallenge(null)')
    expect(reset).toContain("setTypedName('')")
  })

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
