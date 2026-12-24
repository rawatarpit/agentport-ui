export type PublicHostedTaxonomy = {
  taxonomyVersion: string
  industries: Array<{ id: string; label: string; researchQuestions: string[] }>
  geographies: Array<{ id: string; label: string }>
  dimensions: string[]
}

export type PublicHostedJobStatus =
  | 'queued'
  | 'claimed'
  | 'running'
  | 'completed'
  | 'failed'
  | 'exhausted'

export function isPublicHostedTaxonomy(value: unknown): value is PublicHostedTaxonomy {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.taxonomyVersion === 'string' &&
    Array.isArray(record.industries) &&
    Array.isArray(record.geographies) &&
    Array.isArray(record.dimensions) &&
    record.dimensions.every((item) => typeof item === 'string') &&
    record.industries.length > 0 &&
    record.geographies.length > 0 &&
    record.industries.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof (item as { id?: unknown }).id === 'string' &&
        typeof (item as { label?: unknown }).label === 'string' &&
        Array.isArray((item as { researchQuestions?: unknown }).researchQuestions) &&
        ((item as { researchQuestions?: unknown[] }).researchQuestions ?? []).every(
          (question) => typeof question === 'string',
        ),
    ) &&
    record.geographies.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof (item as { id?: unknown }).id === 'string' &&
        typeof (item as { label?: unknown }).label === 'string',
    )
  )
}

const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  retail_ecommerce: [
    'retail', 'e-commerce', 'ecommerce', 'online shop', 'consumer goods', 'specialty retail', 'supplement', 'protein powder',
    'travel', 'hospitality', 'hotel', 'lodging', 'tourism', 'accommodation',
    'grocery', 'fashion', 'electronics', 'furniture', 'store', 'shop',
  ],
  manufacturing: ['manufactur', 'industrial', 'factory', 'production', 'components', 'materials'],
  financial_services: [
    'financial', 'bank', 'insurance', 'fintech', 'payments', 'lending', 'wealth',
    'capital markets', 'asset management',
  ],
  healthcare: [
    'health', 'medical', 'pharma', 'hospital', 'clinic', 'dental', 'diagnostics', 'wellness',
  ],
  logistics_supply_chain: [
    'logistics', 'supply chain', 'shipping', 'freight', 'warehouse', 'transport', 'fleet', 'customs',
    'last mile',
  ],
  technology_saas: [
    'technology', 'tech', 'software', 'saas', 'cloud', 'edge computing', 'enterprise software',
    'developer tools', 'infrastructure', 'platform', 'api', 'it services', 'artificial intelligence',
    'machine learning',
  ],
}

export function matchHostedIndustryId(taxonomy: PublicHostedTaxonomy, input: unknown): string | null {
  if (typeof input !== 'string') return null
  const needle = input.trim().toLowerCase()
  if (!needle) return null

  const exact = taxonomy.industries.find(
    (industry) => industry.id.toLowerCase() === needle || industry.label.toLowerCase() === needle,
  )
  if (exact) return exact.id

  const partial = taxonomy.industries.find(
    (industry) =>
      industry.label.toLowerCase().includes(needle) || needle.includes(industry.label.toLowerCase()),
  )
  if (partial) return partial.id

  // Prefer a dedicated travel scope when the hosted taxonomy provides one.
  if (/\b(travel|hospitality|hotels?|lodging|tourism|accommodation)\b/.test(needle)) {
    const travel = taxonomy.industries.find(item => /travel|hospitality|tourism/.test(item.id))
    if (travel) return travel.id
  }
  const keyword = taxonomy.industries.find((industry) =>
    (INDUSTRY_KEYWORDS[industry.id] ?? []).some((term) => term === 'hospital' ? /\bhospitals?\b/.test(needle) : needle.includes(term)),
  )
  return keyword?.id ?? null
}

function normalizeGeographyText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Common shorthand the user types that is not a label substring. Keys are
// normalized, so "U.S." becomes "u s" before lookup.
const GEOGRAPHY_ALIASES: Record<string, string> = {
  worldwide: 'worldwide',
  world: 'worldwide',
  global: 'worldwide',
  international: 'worldwide',
  anywhere: 'worldwide',
  us: 'united_states',
  usa: 'united_states',
  'u s': 'united_states',
  'u s a': 'united_states',
  america: 'united_states',
  'united states of america': 'united_states',
  uk: 'united_kingdom',
  'u k': 'united_kingdom',
  gb: 'united_kingdom',
  britain: 'united_kingdom',
  'great britain': 'united_kingdom',
  england: 'united_kingdom',
  uae: 'united_arab_emirates',
  'u a e': 'united_arab_emirates',
  emirates: 'united_arab_emirates',
  korea: 'south_korea',
}

export function matchHostedGeographyId(taxonomy: PublicHostedTaxonomy, input: unknown): string | null {
  if (typeof input !== 'string') return null
  const raw = input.trim().toLowerCase()
  if (!raw) return null
  const needle = normalizeGeographyText(input)

  const exact = taxonomy.geographies.find(
    (geography) =>
      geography.id.toLowerCase() === raw ||
      geography.label.toLowerCase() === raw ||
      normalizeGeographyText(geography.id) === needle ||
      normalizeGeographyText(geography.label) === needle,
  )
  if (exact) return exact.id

  const aliasId = GEOGRAPHY_ALIASES[needle]
  if (aliasId) {
    const aliased = taxonomy.geographies.find((geography) => geography.id === aliasId)
    if (aliased) return aliased.id
  }

  // Whole-word match only. A substring match would map "US" to "Australia" and
  // "Guinea" to "Equatorial Guinea"; with ~200 countries that is not safe.
  const tokens = needle.split(' ').filter(Boolean)
  const wordMatches = taxonomy.geographies
    .filter((geography) => {
      const labelTokens = normalizeGeographyText(geography.label).split(' ').filter(Boolean)
      return tokens.every((token) => labelTokens.includes(token))
    })
    .sort((a, b) => a.label.length - b.label.length)
  return wordMatches[0]?.id ?? null
}
