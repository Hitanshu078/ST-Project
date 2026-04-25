export interface ReviewDTO {
  version: number
  reviewerName: string
  reviewerRole: string
  reviewStage: string
  decision: string | null
  remarks: string | null
  createdAt: string
}
