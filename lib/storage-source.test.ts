import { afterEach, describe, expect, it, vi } from 'vitest'
import { publicObjectUrl, verifyObject } from './storage-source'
import { capabilityPathFromInput, suggestCapabilityName } from './capability-name'

const source = { provider: 's3' as const, location: 'ap-south-1', bucket: 'sample-docs', object_path: 'files/stock.json' }
afterEach(() => vi.unstubAllGlobals())

describe('storage connections', () => {
  it('checks only the provider object, without forwarding credentials or following redirects', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    vi.stubGlobal('fetch', fetch)
    expect(await verifyObject(source)).toBe(true)
    expect(fetch).toHaveBeenCalledWith('https://sample-docs.s3.ap-south-1.amazonaws.com/files/stock.json',
      expect.objectContaining({ method: 'HEAD', redirect: 'error' }))
    expect(publicObjectUrl({ ...source, provider: 'supabase', location: 'abcdefghijklmnopqrst' })?.url)
      .toBe('https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/sample-docs/files/stock.json')
    fetch.mockResolvedValue(new Response(null, { status: 403 }))
    expect(await verifyObject(source)).toBe(false)
  })

  it('rejects arbitrary hosts, signed links and path traversal before contacting a provider', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    for (const bad of [{ bucket: 'example.com' }, { location: 'localhost' }, { object_path: '../private' },
      { object_path: 'data?token=secret' }, { object_path: '%2e%2e/private' }]) {
      expect(await verifyObject({ ...source, ...bad })).toBe(false)
    }
    expect(fetch).not.toHaveBeenCalled()
  })

  it('derives distinct names for reads and writes on the same endpoint', () => {
    expect(suggestCapabilityName('GET', '/api/order-status')).toBe('getOrderStatus')
    expect(suggestCapabilityName('POST', '/api/order-status')).toBe('createOrderStatus')
  })

  it('accepts only the connected website’s clean URLs and relative paths', () => {
    const site = 'https://shop.example'
    expect(capabilityPathFromInput(site + '/docs', site)).toBe('/docs')
    expect(capabilityPathFromInput('/docs', null)).toBe('/docs')
    const base = site + '/api'
    expect(base + capabilityPathFromInput(base + '/orders', base)).toBe(base + '/orders')
    expect(capabilityPathFromInput(site + '/api-other/orders', base)).toBeNull()
    expect(capabilityPathFromInput(site + '/orders', base)).toBeNull()
    for (const url of ['https://other.example/docs', site + '/a/../docs', site + '/docs?token=key',
      site + '/docs#fragment', 'https://user@shop.example/docs', '//shop.example/docs']) {
      expect(capabilityPathFromInput(url, site)).toBeNull()
    }
  })
})
