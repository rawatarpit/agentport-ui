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
  retail_ecommerce: ['retail', 'e-commerce', 'ecommerce', 'online shop', 'consumer goods', 'specialty retail'],
  manufacturing: ['manufactur', 'industrial', 'factory', 'production'],
  financial_services: ['financial', 'bank', 'insurance', 'fintech', 'payments'],
  healthcare: ['health', 'medical', 'pharma', 'hospital', 'clinic'],
  logistics_supply_chain: ['logistics', 'supply chain', 'shipping', 'freight', 'warehouse', 'transport'],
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

  const keyword = taxonomy.industries.find((industry) =>
    (INDUSTRY_KEYWORDS[industry.id] ?? []).some((term) => needle.includes(term)),
  )
  return keyword?.id ?? null
}

export function matchHostedGeographyId(taxonomy: PublicHostedTaxonomy, input: unknown): string | null {
  if (typeof input !== 'string') return null
  const needle = input.trim().toLowerCase()
  if (!needle) return null
  const exact = taxonomy.geographies.find(
    (geography) => geography.id.toLowerCase() === needle || geography.label.toLowerCase() === needle,
  )
  if (exact) return exact.id
  const partial = taxonomy.geographies.find(
    (geography) =>
      geography.label.toLowerCase().includes(needle) || needle.includes(geography.label.toLowerCase()),
  )
  return partial?.id ?? null
}
