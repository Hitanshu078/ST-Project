export interface ProposalSummaryDTO {
  proposalId: string
  title: string
  status: string
  currentVersion: number
  piName: string
  coordinatorName: string | null
  submittedAt: string
}
