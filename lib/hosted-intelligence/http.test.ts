import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { withCamelAliases } from './http'

describe('hosted HTTP alias expansion', () => {
  it('drops prototype keys before camel-case aliasing', () => {
    const raw = JSON.parse('{"__proto__":{"tenantId":"tenant-b"},"constructor":{"tenantId":"tenant-b"},"prototype":{"tenantId":"tenant-b"},"tenant_id":"tenant-b"}')
    const normalized = withCamelAliases(raw) as Record<string, unknown>

    expect(Object.keys(normalized)).not.toContain('__proto__')
    expect(Object.keys(normalized)).not.toContain('_Proto__')
    expect(Object.keys(normalized)).not.toContain('constructor')
    expect(Object.keys(normalized)).not.toContain('prototype')
    expect(normalized.tenantId).toBe('tenant-b')
  })
})
