import { describe, expect, it } from 'vitest'
import { bodyFields, bodySchema, fieldsFromSample, previewBody } from './capability-body'
import { validateCapabilities } from './golive'
import { tierForChange } from './publish'
import { buildInstallPackageFrom } from './install-package'

const route = { name: 'submitContact', method: 'POST', path: '/contact/api', kind: 'write', orderAmountExempt: true }
const schema = bodySchema(fieldsFromSample('{"name":"Sample Name","teamSize":3,"consent":true,"budget":1.5}'))

describe('capability request fields', () => {
  it('keeps only names, types and required flags, including in the preview', () => {
    const fields = bodyFields(schema)
    expect(fields.map(field => field.type)).toEqual(['string', 'integer', 'boolean', 'number'])
    expect(previewBody(fields)).not.toContain('Sample Name')
    expect(JSON.stringify(schema)).not.toContain('Sample Name')
    fields[0].required = false
    expect(bodySchema(fields)?.required).toEqual(['teamSize', 'consent', 'budget'])
  })

  it.each(['[]', '{}', '{"email":null}', '{"items":[]}', '{"user":{}}', '{"apiKey":"sample"}',
    '{"__proto__":"sample"}', '{"password":"sample"}', '{"name":1e999}', 'invalid'])('rejects unsupported input %s', sample => {
    expect(() => fieldsFromSample(sample)).toThrow()
  })

  it('rejects unsupported routes, undeclared fields and hidden example values at the API boundary', () => {
    const invalid = [
      { ...route, method: 'GET', input: schema },
      { ...route, path: '/contact/{id}', input: schema },
      { ...route, input: { ...schema, required: ['unknown'] } },
      { ...route, input: { ...schema, properties: { name: { type: 'string', example: 'private' } } } },
      { ...route, input: { ...schema, properties: { name: { type: 'object' } }, required: [] } },
    ]
    for (const entry of invalid) expect(validateCapabilities({ hidden: {}, extra: [entry] }).ok).toBe(false)
  })

  it('preserves the schema in discovery and requires a fresh approval for a changed contract', () => {
    const capabilities = { hidden: {}, extra: [{ ...route, input: schema }] }
    const result = buildInstallPackageFrom({
      tenantId: 'tenant-1', business: 'Example', siteUrl: 'https://example.com', workerUrl: 'https://governor.agentport.dev',
      drafts: { capabilities, setup: { ceilingMinor: 25000, hardCeilingMinor: 100000, alwaysAsk: true, forbidRefunds: true } },
    })
    expect(result.ok && result.value.manifest.capabilities).toMatchObject([{ requiresApproval: true, input: schema }])
    expect(tierForChange({ policy: {}, capabilities: [route] }, { policy: {}, capabilities: capabilities.extra }, () => 'write')).toBe('typed')
  })
})
