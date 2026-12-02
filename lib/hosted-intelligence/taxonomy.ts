import 'server-only'

import { hostedFetchJson } from './http'
import type { HostedTaxonomy, HostedTaxonomyGeography, HostedTaxonomyIndustry } from './types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function normalizeIndustry(value: unknown): HostedTaxonomyIndustry | null {
  if (!isRecord(value)) return null
  const id = asString(value.id)
  const label = asString(value.label)
  if (!id || !label) return null
  const questions = Array.isArray(value.researchQuestions)
    ? value.researchQuestions
        .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
        .map((q) => q.trim())
        .slice(0, 20)
    : []
  return { id, label, researchQuestions: questions }
}

function normalizeGeography(value: unknown): HostedTaxonomyGeography | null {
  if (!isRecord(value)) return null
  const id = asString(value.id)
  const label = asString(value.label)
  if (!id || !label) return null
  return { id, label }
}

export function normalizeTaxonomy(value: unknown): HostedTaxonomy | null {
  if (!isRecord(value)) return null
  const version = asString(value.taxonomyVersion) ?? asString(value.taxonomy_version)
  const industriesRaw = Array.isArray(value.industries) ? value.industries : null
  const geographiesRaw = Array.isArray(value.geographies) ? value.geographies : null
  if (!version || !industriesRaw || !geographiesRaw) return null
  const industries = industriesRaw.map(normalizeIndustry).filter((v): v is HostedTaxonomyIndustry => v !== null)
  const geographies = geographiesRaw.map(normalizeGeography).filter((v): v is HostedTaxonomyGeography => v !== null)
  const dimensions = Array.isArray(value.dimensions)
    ? value.dimensions.filter((d): d is string => typeof d === 'string' && d.trim().length > 0).slice(0, 40)
    : []
  if (industries.length === 0 || geographies.length === 0) return null
  return { taxonomyVersion: version, industries, geographies, dimensions }
}

export async function fetchPublicTaxonomy(): Promise<HostedTaxonomy> {
  const raw = await hostedFetchJson<unknown>({ service: 'intelligence-public', path: '/taxonomy' })
  const taxonomy = normalizeTaxonomy(raw)
  if (!taxonomy) throw new Error('invalid_taxonomy')
  return taxonomy
}

export async function fetchMemberTaxonomy(bearer: string): Promise<HostedTaxonomy> {
  const raw = await hostedFetchJson<unknown>({ service: 'intelligence-api', path: '/taxonomy', bearer })
  const taxonomy = normalizeTaxonomy(raw)
  if (!taxonomy) throw new Error('invalid_taxonomy')
  return taxonomy
}

export function resolveIndustryId(taxonomy: HostedTaxonomy, input: unknown): string | null {
  const id = asString(input)
  if (!id) return null
  return taxonomy.industries.some((i) => i.id === id) ? id : null
}

export function resolveGeography(taxonomy: HostedTaxonomy, input: unknown): string | null {
  const value = asString(input)
  if (!value) return null
  const byId = taxonomy.geographies.find((g) => g.id === value)
  if (byId) return byId.id
  const byLabel = taxonomy.geographies.find((g) => g.label.toLowerCase() === value.toLowerCase())
  return byLabel?.id ?? null
}
