import 'server-only'

export type HostedErrorBody = {
  ok: false
  error?: unknown
  detail?: unknown
}

export type HostedTaxonomyIndustry = {
  id: string
  label: string
  researchQuestions: string[]
}

export type HostedTaxonomyGeography = {
  id: string
  label: string
}

export type HostedTaxonomy = {
  taxonomyVersion: string
  industries: HostedTaxonomyIndustry[]
  geographies: HostedTaxonomyGeography[]
  dimensions: string[]
}

export type HostedPublicSession = {
  token: string
  session: { id: string }
}

export type HostedResearchRequestStatus = 'queued' | 'claimed' | 'running' | 'completed' | 'failed' | 'exhausted'

export type HostedCreateResearchResponse = {
  requestId: string
  sharedJobId?: string
  status: HostedResearchRequestStatus
  scope?: unknown
}

export type HostedPublicJobResponse = {
  request: unknown
  sharedJob: unknown
  report: unknown
  interpretation: null
}

export type HostedSharedReportResponse = {
  report: unknown
  stale: boolean
  latestJob: unknown
}

export type PublicResearchScope = {
  industryId: string
  geography: string
  refresh?: boolean
}

export type NormalizedJobStatus =
  | { status: 'queued' | 'claimed' | 'running' | 'failed' | 'exhausted'; requestId: string; scope?: unknown }
  | { status: 'completed'; requestId: string; report: unknown; scope?: unknown }
