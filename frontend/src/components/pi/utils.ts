import type { ProposalStatus } from './types'

export const canEditProposal = (status?: string | ProposalStatus): boolean => {
  return (
    status === 'SUBMITTED' ||
    status === 'RESUBMITTED' ||
    status === 'REVISION_REQUESTED'
  )
}

export const isActionRequired = (status: string | ProposalStatus): boolean => {
  return status === 'REVISION_REQUESTED' || 
         status === 'COORDINATOR_APPROVED' || 
         status === 'DTA_SENT'
}

export const isInProgress = (status: string | ProposalStatus): boolean => {
  return status === 'SUBMITTED' || status === 'RESUBMITTED'
}

export const isUnderReview = (status: string | ProposalStatus): boolean => {
  return [
    'UNDER_COORDINATOR_REVIEW',
    'UNDER_PEC_REVIEW',
    'PEC_REVIEW_COMPLETED',
    'DTA_SIGNED',
  ].includes(status)
}

export const isFinalized = (status: string | ProposalStatus): boolean => {
  return status === 'REJECTED' || status === 'DATA_ACCESS_GRANTED'
}
