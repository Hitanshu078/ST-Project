import type { VersionDTO } from './VersionDTO'
import type { ReviewDTO } from './ReviewDTO'

export interface ProposalDetailsAdminDTO {
  proposalId: string
  piName: string
  piEmail: string
  coordinatorName: string | null
  currentVersion: number
  submittedAt: string
  versions: Array<VersionDTO>
  reviews: Array<ReviewDTO>
}
