import { describe, expect, it } from 'vitest'
import {
  isPublicHostedTaxonomy,
  matchHostedGeographyId,
  matchHostedIndustryId,
  type PublicHostedTaxonomy,
} from './hosted-public'

const taxonomy: PublicHostedTaxonomy = {
  taxonomyVersion: '2026-11-26',
  industries: [
    { id: 'retail_ecommerce', label: 'Retail & ecommerce', researchQuestions: [] },
    { id: 'financial_services', label: 'Financial services', researchQuestions: [] },
  ],
  geographies: [{ id: 'india', label: 'India' }],
  dimensions: [],
}

describe('hosted public taxonomy matching', () => {
  it('accepts only a taxonomy with id and label pairs', () => {
    expect(isPublicHostedTaxonomy(taxonomy)).toBe(true)
    expect(isPublicHostedTaxonomy({ taxonomyVersion: 'x', industries: [], geographies: [], dimensions: [] })).toBe(false)
  })

  it('rejects malformed research questions and dimensions', () => {
    expect(
      isPublicHostedTaxonomy({
        ...taxonomy,
        industries: [{ id: 'i', label: 'I', researchQuestions: 'not-an-array' }],
      }),
    ).toBe(false)
    expect(
      isPublicHostedTaxonomy({
        ...taxonomy,
        industries: [{ id: 'i', label: 'I', researchQuestions: [42] }],
      }),
    ).toBe(false)
    expect(isPublicHostedTaxonomy({ ...taxonomy, dimensions: ['ok', 7] })).toBe(false)
  })

  it('maps free text to hosted ids without inventing a match', () => {
    expect(matchHostedIndustryId(taxonomy, 'retail_ecommerce')).toBe('retail_ecommerce')
    expect(matchHostedIndustryId(taxonomy, 'Specialty retail')).toBe('retail_ecommerce')
    expect(matchHostedIndustryId(taxonomy, 'aerospace')).toBeNull()
    expect(matchHostedGeographyId(taxonomy, 'India')).toBe('india')
    expect(matchHostedGeographyId(taxonomy, 'Brazil')).toBeNull()
  })
})
