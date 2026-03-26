export interface AssignedProposalDTO {
  assignmentId: string
  proposalId: string
  coordinatorId: string
  title: string
  abstractText: string
  status: string
  currentVersion: number
  assignedPecMemberIds: string[]
  assignedAt: string
}
