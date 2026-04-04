import type { ProposalStatus } from './types'

export const canEditProposal = (status?: string | ProposalStatus): boolean => {
  return (
    status === 'SUBMITTED' ||
    status === 'RESUBMITTED' ||
    status === 'REVISION_REQUESTED'
  )
}

export const isActionRequired = (status: string | ProposalStatus): boolean => {
  return status === 'REVISION_REQUESTED' || status === 'COORDINATOR_APPROVED'
}

export const isActiveReview = (status: string | ProposalStatus): boolean => {
  return [
    'SUBMITTED',
    'RESUBMITTED',
    'UNDER_COORDINATOR_REVIEW',
    'UNDER_PEC_REVIEW',
    'PEC_APPROVED',
  ].includes(status)
}

export const isFinalized = (status: string | ProposalStatus): boolean => {
  return !isActiveReview(status) && !isActionRequired(status)
}
