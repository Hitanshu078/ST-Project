import { apiClient } from '../api-client'
import type { UnclaimedProposalDTO } from './types/Coordinator/getUnclaimedProposals/UnclaimedProposalDTO'
import type { ClaimProposalRequestDTO } from './types/Coordinator/claimProposal/ClaimProposalRequestDTO'
import type { ClaimProposalResponseDTO } from './types/Coordinator/claimProposal/ClaimProposalResponseDTO'
import type { AssignedProposalDTO } from './types/Coordinator/viewAssignedProposals/AssignedProposalDTO'
import type { PecMemberDTO } from './types/Coordinator/getAllPecMembers/PecMemberDTO'
import type { AssignPecMembersRequestDTO } from './types/Coordinator/assignPECMembers/AssignPecMembersRequestDTO'
import type { AssignPecMembersResponseDTO } from './types/Coordinator/assignPECMembers/AssignPecMembersResponseDTO'
import type { ReviewDecisionRequestDTO } from './types/Coordinator/reviewDecision/ReviewDecisionRequestDTO'
import type { ReviewDecisionResponseDTO } from './types/Coordinator/reviewDecision/ReviewDecisionResponseDTO'
import type { DtaDecisionRequestDTO } from './types/Coordinator/reviewDecision/DtaDecisionRequestDTO'
import type { DtaDecisionResponseDTO } from './types/Coordinator/reviewDecision/DtaDecisionResponseDTO'

export const getUnclaimedProposals = () => {
  return apiClient<Array<UnclaimedProposalDTO>>(
    '/coordinator/getUnclaimedProposals',
    {
      method: 'GET',
    },
  )
}

export const claimProposal = (data: ClaimProposalRequestDTO) => {
  return apiClient<ClaimProposalResponseDTO>('/coordinator/claimProposal', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const viewAssignedProposals = () => {
  return apiClient<Array<AssignedProposalDTO>>(
    '/coordinator/viewAssignedProposals',
    {
      method: 'GET',
    },
  )
}

export const getAllPecMembers = () => {
  return apiClient<Array<PecMemberDTO>>('/coordinator/getAllPecMembers', {
    method: 'GET',
  })
}

export const assignPECMembers = (data: AssignPecMembersRequestDTO) => {
  return apiClient<AssignPecMembersResponseDTO>(
    '/coordinator/assignPECMembers',
    {
      method: 'POST',
      body: JSON.stringify(data),
    },
  )
}

export const acceptProposal = (data: ReviewDecisionRequestDTO) => {
  return apiClient<ReviewDecisionResponseDTO>('/coordinator/acceptProposal', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const rejectProposal = (data: ReviewDecisionRequestDTO) => {
  return apiClient<ReviewDecisionResponseDTO>('/coordinator/rejectProposal', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const requestRevision = (data: ReviewDecisionRequestDTO) => {
  return apiClient<ReviewDecisionResponseDTO>('/coordinator/requestRevision', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const recordDtaDecision = (data: DtaDecisionRequestDTO) => {
  return apiClient<DtaDecisionResponseDTO>('/coordinator/recordDtaDecision', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const getDtaFileUrl = (proposalId: string) => {
  return `/api/coordinator/dta-file/${proposalId}`
}
