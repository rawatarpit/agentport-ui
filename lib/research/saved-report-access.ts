import { canManageWorkspace, type ActiveTenant } from '@/lib/tenant'

/**
 * Server-derived saved-report permissions for the console.
 *
 * The API and RLS remain the authority. This only decides whether the UI should
 * offer a write control at all, so a viewer is not shown an action the server
 * will refuse. `active` comes from resolveRequestTenant(), never from a request
 * body or a client-supplied role.
 */
export type SavedReportAccessState = 'active' | 'missing_workspace' | 'stale_session'

export type SavedReportAccess = {
  state: SavedReportAccessState
  canWrite: boolean
  explanation: string | null
}

export function savedReportAccess(active: ActiveTenant | null): SavedReportAccess {
  if (!active || active.status === 'selection_required') {
    return {
      state: 'missing_workspace',
      canWrite: false,
      explanation: 'Choose a workspace before saving or changing saved reports.',
    }
  }

  if (active.status === 'denied') {
    if (active.code === 'invalid_selection') {
      return {
        state: 'stale_session',
        canWrite: false,
        explanation:
          'Your selected workspace is no longer one your login belongs to. Choose a workspace again before making changes.',
      }
    }
    return {
      state: 'missing_workspace',
      canWrite: false,
      explanation:
        'No workspace is linked to this login yet. Contact the AgentPort team or ask the business owner to invite you.',
    }
  }

  if (!canManageWorkspace(active.membership.role)) {
    return {
      state: 'active',
      canWrite: false,
      explanation:
        'Viewers can open saved reports but cannot save, refresh, or delete them. Ask a workspace owner or admin to make changes.',
    }
  }

  return { state: 'active', canWrite: true, explanation: null }
}
