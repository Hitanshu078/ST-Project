import type { PecFeedbackData } from './PecFeedbackData'

export interface AssignedProposalDTO {
  assignmentId: string
  proposalId: string
  coordinatorId: string
  title: string
  abstractText: string
  status: string
  currentVersion: number
  assignedPecMemberIds: string[]
  pecFeedbacks: PecFeedbackData[]
  assignedAt: string
}
