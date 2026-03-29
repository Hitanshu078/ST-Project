import type { ProposalStatus } from './types'

export type Tab = 'unclaimed' | 'needs-review' | 'in-review' | 'completed'

export function belongsToTab(status: ProposalStatus): Tab {
  if (
    status === 'SUBMITTED' ||
    status === 'UNDER_COORDINATOR_REVIEW' ||
    status === 'REVISION_REQUESTED' ||
    status === 'RESUBMITTED'
  ) {
    return 'needs-review'
  }
  if (status === 'UNDER_PEC_REVIEW') {
    return 'in-review'
  }
  return 'completed'
}

export const isTerminal = (status: ProposalStatus) =>
  status === 'COORDINATOR_APPROVED' ||
  status === 'REJECTED' ||
  status === 'REVISION_REQUESTED'
