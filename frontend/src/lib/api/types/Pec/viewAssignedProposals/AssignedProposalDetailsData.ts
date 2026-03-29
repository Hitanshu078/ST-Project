export interface AssignedProposalDetailsData {
  assignmentId: string
  proposalId: string
  pecMemberId: string
  title: string
  piName: string
  currentVersion: number
  abstractText: string
  assignedAt: string
  reviewed: boolean
  reviewerDecision?: string
  reviewerRemarks?: string
}
