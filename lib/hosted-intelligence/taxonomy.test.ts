import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
vi.mock('./http', () => ({ hostedFetchJson: vi.fn() }))

import { hostedFetchJson } from './http'
import {
  fetchMemberTaxonomy,
  fetchPublicTaxonomy,
  normalizeTaxonomy,
  resolveGeography,
  resolveIndustryId,
} from './taxonomy'

const fetchMock = vi.mocked(hostedFetchJson)

const RAW_TAXONOMY = {
  taxonomyVersion: '2026-11-26',
  industries: [
    { id: 'retail_ecommerce', label: 'Retail & ecommerce', researchQuestions: [' What is changing? ', 42] },
    { id: '', label: 'Dropped', researchQuestions: [] },
  ],
  geographies: [
    { id: 'india', label: 'India' },
    { id: 'brazil', label: '' },
  ],
  dimensions: ['industry', 'geography', 7],
}

describe('hosted taxonomy normalisation', () => {
  beforeEach(() => fetchMock.mockReset())

  it('preserves taxonomy version and dimensions while dropping malformed choices', () => {
    const taxonomy = normalizeTaxonomy(RAW_TAXONOMY)
    expect(taxonomy).toMatchObject({
      taxonomyVersion: '2026-11-26',
      dimensions: ['industry', 'geography'],
    })
    expect(taxonomy?.industries.map((item) => item.id)).toEqual(['retail_ecommerce'])
    expect(taxonomy?.industries[0]?.researchQuestions).toEqual(['What is changing?'])
    expect(taxonomy?.geographies.map((item) => item.id)).toEqual(['india'])
  })

  it('rejects a taxonomy that cannot bound a research request', () => {
    expect(normalizeTaxonomy({ industries: [], geographies: [] })).toBeNull()
    expect(normalizeTaxonomy({ taxonomyVersion: 'x', industries: [], geographies: [{ id: 'g', label: 'G' }] })).toBeNull()
    expect(normalizeTaxonomy({ taxonomyVersion: 'x', industries: [{ id: 'i', label: 'I' }], geographies: [] })).toBeNull()
  })

  it('reads only the public taxonomy endpoint and fails closed on malformed data', async () => {
    fetchMock.mockResolvedValueOnce(RAW_TAXONOMY)
    const taxonomy = await fetchPublicTaxonomy()
    expect(fetchMock).toHaveBeenCalledWith({ service: 'intelligence-public', path: '/taxonomy' })
    expect(taxonomy.taxonomyVersion).toBe('2026-11-26')

    fetchMock.mockResolvedValueOnce({ taxonomyVersion: 'x', industries: [], geographies: [] })
    await expect(fetchPublicTaxonomy()).rejects.toThrow('invalid_taxonomy')
  })

  it('reads the member taxonomy with the session bearer and fails closed on malformed data', async () => {
    fetchMock.mockResolvedValueOnce(RAW_TAXONOMY)
    const taxonomy = await fetchMemberTaxonomy('supabase-jwt')
    expect(fetchMock).toHaveBeenCalledWith({
      service: 'intelligence-api',
      path: '/taxonomy',
      bearer: 'supabase-jwt',
    })
    expect(taxonomy.taxonomyVersion).toBe('2026-11-26')

    fetchMock.mockResolvedValueOnce({ taxonomyVersion: 'x', industries: [], geographies: [] })
    await expect(fetchMemberTaxonomy('supabase-jwt')).rejects.toThrow('invalid_taxonomy')
  })

  it('resolves only ids present in the hosted taxonomy', () => {
    const taxonomy = normalizeTaxonomy(RAW_TAXONOMY)!
    expect(resolveIndustryId(taxonomy, 'retail_ecommerce')).toBe('retail_ecommerce')
    expect(resolveIndustryId(taxonomy, 'Retail & ecommerce')).toBeNull()
    expect(resolveIndustryId(taxonomy, 'unknown')).toBeNull()
    expect(resolveGeography(taxonomy, 'India')).toBe('india')
    expect(resolveGeography(taxonomy, 'india')).toBe('india')
    expect(resolveGeography(taxonomy, 'Brazil')).toBeNull()
  })
})
