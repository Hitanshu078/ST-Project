export type ProposalStatus =
  | 'SUBMITTED'
  | 'UNDER_COORDINATOR_REVIEW'
  | 'UNDER_PEC_REVIEW'
  | 'PEC_REVIEW_COMPLETED'
  | 'COORDINATOR_APPROVED'
  | 'REVISION_REQUESTED'
  | 'REJECTED'
  | 'RESUBMITTED'
  | 'DTA_SENT'
  | 'DTA_SIGNED'
  | 'DATA_ACCESS_GRANTED'

export interface PecFeedback {
  pecMemberId: string
  pecMemberName: string
  decision: 'APPROVE' | 'REJECT' | null
  remarks: string | null
}

export interface CoordinatorRemark {
  version: number
  stage: string
  decision: string | null
  remarks: string | null
  createdAt: string
}

export interface Proposal {
  id: string
  piName: string
  title: string
  abstractText: string
  version: number
  status: ProposalStatus
  createdAt: string
  assignedPecMemberIds: Array<string>
  pecFeedbacks: Array<PecFeedback>
  coordinatorRemarks: Array<CoordinatorRemark>
}

export interface PecMember {
  id: string
  name: string
  expertiseArea: string
}
