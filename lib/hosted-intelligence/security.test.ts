import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

function walk(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const s = statSync(p)
    if (s.isDirectory()) out.push(...walk(p))
    else if (p.endsWith('.ts')) out.push(p)
  }
  return out
}

describe('hosted intelligence security invariants', () => {
  const root = process.cwd()
  const files = [
    ...walk(join(root, 'lib/hosted-intelligence')),
    ...walk(join(root, 'app/api/intelligence/public')),
    ...walk(join(root, 'app/api/intelligence/member')),
  ].filter((f) => !f.endsWith('.test.ts'))

  it('marks server modules server-only and never uses service role', () => {
    for (const f of files) {
      const src = readFileSync(f, 'utf8')
      expect(src).toContain("import 'server-only'")
      expect(src).not.toMatch(/service_role|SUPABASE_SERVICE_ROLE_KEY|createAdminClient/)
      expect(src).not.toMatch(/NEXT_PUBLIC_.*SECRET|NEXT_PUBLIC_.*HMAC|NEXT_PUBLIC_.*TOKEN/)
    }
  })

  it('sends taxonomy ids through the deployed interpretation input shape', () => {
    const source = readFileSync(join(root, 'components/insights/hosted-research.tsx'), 'utf8')
    // Scope the assertion to the interpretation fetch body; those identifiers
    // also appear in unrelated parts of the component.
    const body = source.match(/body: JSON\.stringify\(\{\s*requestId,[\s\S]*?\n\s*\}\)/)?.[0] ?? ''
    expect(body).not.toBe('')
    expect(body).toContain('industryId,')
    expect(body).toContain('geography: geographyId')
    expect(body).toContain('notes,')
  })

  it('starts hosted status views at unknown with no zero or healthy claim', () => {
    const publicRunner = readFileSync(join(root, 'components/intel/hosted-report-runner.tsx'), 'utf8')
    const memberRunner = readFileSync(join(root, 'components/insights/hosted-research.tsx'), 'utf8')
    expect(publicRunner).toContain("useState<PublicHostedJobStatus | 'unknown'>('unknown')")
    expect(publicRunner).toContain("status === 'unknown' ? 'Research status is unknown'")
    expect(memberRunner).toContain("useState<PublicHostedJobStatus | 'unknown'>('unknown')")
    expect(memberRunner).toContain("status === 'unknown' ? 'Status unknown'")
  })

  it('stops an in-flight hosted poll after the session is ended', () => {
    const runner = readFileSync(join(root, 'components/intel/hosted-report-runner.tsx'), 'utf8')
    expect(runner).toContain('revokedRef.current = true')
    expect(runner.match(/if \(revokedRef\.current\) return false/g)?.length ?? 0).toBeGreaterThanOrEqual(3)
  })

  it('aligns the interpretation note limit with the server-side bound', () => {
    const ui = readFileSync(join(root, 'components/insights/hosted-research.tsx'), 'utf8')
    const route = readFileSync(join(root, 'app/api/intelligence/member/interpretation/route.ts'), 'utf8')
    expect(ui).toContain('maxLength={500}')
    expect(route).toContain('slice(0, 500)')
    expect(ui).not.toContain('maxLength={2000}')
  })

  it('never upgrades an absent or unavailable revoke to confirmed', () => {
    const route = readFileSync(join(root, 'app/api/intelligence/public/sessions/route.ts'), 'utf8')
    const runner = readFileSync(join(root, 'components/intel/hosted-report-runner.tsx'), 'utf8')
    expect(route).toContain("upstream: 'absent'")
    expect(route).toContain("upstream: 'confirmed'")
    expect(runner).toContain("const confirmed = body.upstream === 'confirmed'")
    expect(runner).toContain('setRevokeUnconfirmed(!confirmed)')
    const unconfirmedTitles = runner.match(/revokeUnconfirmed\s+\? 'Browser link removed; hosted revocation unconfirmed'/g)
    expect(unconfirmedTitles).toHaveLength(2)
    expect(runner).toContain('No hosted session was present to revoke')
  })

  it('does not expose prospect token in response/url patterns', () => {
    for (const f of files) {
      const src = readFileSync(f, 'utf8')
      expect(src).not.toMatch(/token:\s*token|searchParams\.set\(['\"]token/)
      expect(src).not.toContain('console.log')
    }
  })
})
