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
  geographies: [
    { id: 'worldwide', label: 'Worldwide' },
    { id: 'india', label: 'India' },
    { id: 'australia', label: 'Australia' },
    { id: 'united_states', label: 'United States' },
    { id: 'united_kingdom', label: 'United Kingdom' },
    { id: 'united_arab_emirates', label: 'United Arab Emirates' },
  ],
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
    expect(matchHostedIndustryId(taxonomy, 'Supplements')).toBe('retail_ecommerce')
    expect(matchHostedIndustryId(taxonomy, 'aerospace')).toBeNull()
    expect(matchHostedGeographyId(taxonomy, 'India')).toBe('india')
    expect(matchHostedGeographyId(taxonomy, 'Brazil')).toBeNull()
  })

  it('routes travel bookings separately from hospitals and prefers a dedicated travel category', () => {
    const industries = [{ id: 'healthcare', label: 'Healthcare', researchQuestions: [] }, ...taxonomy.industries]
    const hosted = { ...taxonomy, industries }
    expect(matchHostedIndustryId(hosted, 'Travel and hospitality')).toBe('retail_ecommerce')
    expect(matchHostedIndustryId(hosted, 'Hotels')).toBe('retail_ecommerce')
    expect(matchHostedIndustryId(hosted, 'Hospitals')).toBe('healthcare')
    const travel = { id: 'travel_hospitality', label: 'Travel', researchQuestions: [] }
    expect(matchHostedIndustryId({ ...hosted, industries: [...industries, travel] }, 'Hospitality & Travel')).toBe(travel.id)
  })

  it('resolves country shorthand to the right geography and not a substring neighbour', () => {
    expect(matchHostedGeographyId(taxonomy, 'US')).toBe('united_states')
    expect(matchHostedGeographyId(taxonomy, 'USA')).toBe('united_states')
    expect(matchHostedGeographyId(taxonomy, 'U.S.')).toBe('united_states')
    expect(matchHostedGeographyId(taxonomy, 'UK')).toBe('united_kingdom')
    expect(matchHostedGeographyId(taxonomy, 'UAE')).toBe('united_arab_emirates')
    // "US" must never fall through to "Australia" via a substring match.
    expect(matchHostedGeographyId(taxonomy, 'US')).not.toBe('australia')
  })

  it('offers a worldwide research scope from plain language', () => {
    expect(matchHostedGeographyId(taxonomy, 'worldwide')).toBe('worldwide')
    expect(matchHostedGeographyId(taxonomy, 'Global')).toBe('worldwide')
  })
})
