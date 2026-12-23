import 'server-only'

import { hostedFetchJson } from './http'
import type { HostedCreateResearchResponse, HostedResearchRequestStatus, NormalizedJobStatus } from './types'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const STATUSES = new Set<HostedResearchRequestStatus>(['queued', 'claimed', 'running', 'completed', 'failed', 'exhausted'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value)
}

export function normalizeStatus(value: unknown): HostedResearchRequestStatus | null {
  return typeof value === 'string' && STATUSES.has(value as HostedResearchRequestStatus)
    ? (value as HostedResearchRequestStatus)
    : null
}

export function normalizeCreateResearchResponse(value: unknown): HostedCreateResearchResponse | null {
  if (!isRecord(value)) return null
  const requestId = isUuid(value.requestId) ? value.requestId : null
  const status = normalizeStatus(value.status)
  if (!requestId || !status) return null
  const out: HostedCreateResearchResponse = { requestId, status }
  if (isUuid(value.sharedJobId)) out.sharedJobId = value.sharedJobId
  if (value.scope !== undefined) out.scope = value.scope
  return out
}

export function normalizePublicJobResponse(value: unknown): NormalizedJobStatus | null {
  if (!isRecord(value)) return null
  const request = isRecord(value.request) ? value.request : null
  const sharedJob = isRecord(value.sharedJob) ? value.sharedJob : null
  const requestId = request && isUuid(request.id) ? request.id : isUuid(value.requestId) ? value.requestId : null
  const status = normalizeStatus(request?.status ?? value.status)
  if (!requestId || !status) return null
  const scope = isRecord(sharedJob?.scope)
    ? sharedJob.scope
    : isRecord(request?.scope)
      ? request.scope
      : undefined
  if (status === 'completed') {
    return { status, requestId, report: value.report ?? null, ...(scope ? { scope } : {}) } as NormalizedJobStatus
  }
  if (status === 'queued' || status === 'claimed' || status === 'running' || status === 'failed' || status === 'exhausted') {
    return { status, requestId, ...(scope ? { scope } : {}) } as NormalizedJobStatus
  }
  return null
}

export async function createPublicResearchRequest(args: {
  bearer: string
  industryId: string
  geography: string
  refresh?: boolean
}): Promise<HostedCreateResearchResponse> {
  const raw = await hostedFetchJson<unknown>({
    service: 'intelligence-public',
    path: '/research-requests',
    method: 'POST',
    bearer: args.bearer,
    body: {
      industryId: args.industryId,
      geography: args.geography,
      ...(args.refresh === true ? { refresh: true } : {}),
    },
  })
  const normalized = normalizeCreateResearchResponse(raw)
  if (!normalized) throw new Error('invalid_research_response')
  return normalized
}

export async function createProspectReportRequest(args: {
  bearer: string
  profile: {
    refresh?: boolean
    businessName: string
    website: string
    industryId: string
    subIndustry: string
    country: string
    targetGeography: string
    description: string
  }
}): Promise<{ profileId: string; status: HostedResearchRequestStatus }> {
  const raw = await hostedFetchJson<unknown>({
    service: 'intelligence-public',
    path: '/prospect-reports',
    method: 'POST',
    bearer: args.bearer,
    body: args.profile,
  })
  if (!isRecord(raw) || !isUuid(raw.profileId) || !normalizeStatus(raw.status)) {
    throw new Error('invalid_prospect_report_response')
  }
  return { profileId: raw.profileId, status: normalizeStatus(raw.status)! }
}

export async function getProspectReport(args: { bearer: string; profileId: string }): Promise<unknown> {
  return hostedFetchJson<unknown>({
    service: 'intelligence-public',
    path: '/prospect-reports',
    bearer: args.bearer,
    query: { profileId: args.profileId },
  })
}

export async function getPublicRawJob(args: { bearer: string; requestId: string }): Promise<unknown> {
  return hostedFetchJson<unknown>({
    service: 'intelligence-public',
    path: '/research-requests',
    bearer: args.bearer,
    query: { id: args.requestId },
  })
}

export async function getPublicResearchJob(args: { bearer: string; requestId: string }): Promise<NormalizedJobStatus> {
  const raw = await getPublicRawJob(args)
  const normalized = normalizePublicJobResponse(raw)
  if (!normalized) throw new Error('invalid_job_response')
  return normalized
}

export async function createProspectSession(): Promise<{ token: string; sessionId: string }> {
  const raw = await hostedFetchJson<unknown>({
    service: 'intelligence-public',
    path: '/sessions',
    method: 'POST',
  })
  if (!isRecord(raw) || typeof raw.token !== 'string' || !/^prospect_[a-f0-9]{32}$/i.test(raw.token)) {
    throw new Error('invalid_session')
  }
  const session = isRecord(raw.session) && typeof raw.session.id === 'string' ? raw.session.id : ''
  return { token: raw.token, sessionId: session }
}

export async function deleteProspectSession(bearer: string): Promise<void> {
  await hostedFetchJson<unknown>({
    service: 'intelligence-public',
    path: '/sessions',
    method: 'DELETE',
    bearer,
  })
}
