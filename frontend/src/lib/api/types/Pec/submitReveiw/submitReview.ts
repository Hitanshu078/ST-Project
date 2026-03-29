export interface SubmitReviewRequest {
    proposalId: string
    version: number
    decision: 'APPROVE' | 'REJECT' | 'REVISION'
    remarks: string
}