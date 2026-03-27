import { apiClient } from '../api-client'
import type { AssignedProposalDetailsData } from './DTO/Pec/viewAssignedProposals/AssignedProposalDetailsData'
import type { SubmitReviewRequest } from './DTO/Pec/submitReveiw/submitReview'
import type { SubmitReviewResponse } from './DTO/Pec/submitReveiw/submitReviewResponse'

export const viewAssignedProposals = () => {
  return apiClient<AssignedProposalDetailsData[]>('/pec/viewAssignedProposals', {
    method: 'GET',
  })
}

export const submitPecReview = (data: SubmitReviewRequest) => {
  return apiClient<SubmitReviewResponse>('/pec/submitReview', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
