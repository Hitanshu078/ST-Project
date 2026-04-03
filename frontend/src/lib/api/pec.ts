import { apiClient } from '../api-client'
import type { AssignedProposalDetailsData } from './types/Pec/viewAssignedProposals/AssignedProposalDetailsData'
import type { SubmitReviewRequest } from './types/Pec/submitReveiw/submitReview'
import type { SubmitReviewResponse } from './types/Pec/submitReveiw/submitReviewResponse'

export const viewAssignedProposals = () => {
  return apiClient<Array<AssignedProposalDetailsData>>(
    '/pec/viewAssignedProposals',
    {
      method: 'GET',
    },
  )
}

export const submitPecReview = (data: SubmitReviewRequest) => {
  return apiClient<SubmitReviewResponse>('/pec/submitReview', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
