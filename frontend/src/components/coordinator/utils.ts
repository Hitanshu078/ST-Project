import type { ProposalStatus } from './types'

export type Tab = 'unclaimed' | 'needs-review' | 'in-review' | 'agreement' | 'completed'

export function belongsToTab(status: ProposalStatus): Tab {
  if (
    status === 'SUBMITTED' ||
    status === 'UNDER_COORDINATOR_REVIEW' ||
    status === 'REVISION_REQUESTED' ||
    status === 'RESUBMITTED'
  ) {
    return 'needs-review'
  }
  if (status === 'UNDER_PEC_REVIEW' || status === 'PEC_REVIEW_COMPLETED') {
    return 'in-review'
  }
  if (status === 'COORDINATOR_APPROVED' || status === 'DTA_SENT' || status === 'DTA_SIGNED') {
    return 'agreement'
  }
  return 'completed'
}

export const isTerminal = (status: ProposalStatus) =>
  status === 'REJECTED' || status === 'DATA_ACCESS_GRANTED'
