import { apiClient } from '../api-client'
import type { UnclaimedProposalDTO } from './DTO/Coordinator/getUnclaimedProposals/UnclaimedProposalDTO'
import type { ClaimProposalRequestDTO } from './DTO/Coordinator/claimProposal/ClaimProposalRequestDTO'
import type { ClaimProposalResponseDTO } from './DTO/Coordinator/claimProposal/ClaimProposalResponseDTO'
import type { AssignedProposalDTO } from './DTO/Coordinator/viewAssignedProposals/AssignedProposalDTO'
import type { PecMemberDTO } from './DTO/Coordinator/getAllPecMembers/PecMemberDTO'
import type { AssignPecMembersRequestDTO } from './DTO/Coordinator/assignPECMembers/AssignPecMembersRequestDTO'
import type { AssignPecMembersResponseDTO } from './DTO/Coordinator/assignPECMembers/AssignPecMembersResponseDTO'

export const getUnclaimedProposals = () => {
  return apiClient<UnclaimedProposalDTO[]>('/coordinator/getUnclaimedProposals', {
    method: 'GET',
  })
}

export const claimProposal = (data: ClaimProposalRequestDTO) => {
  return apiClient<ClaimProposalResponseDTO>('/coordinator/claimProposal', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const viewAssignedProposals = () => {
  return apiClient<AssignedProposalDTO[]>('/coordinator/viewAssignedProposals', {
    method: 'GET',
  })
}

export const getAllPecMembers = () => {
  return apiClient<PecMemberDTO[]>('/coordinator/getAllPecMembers', {
    method: 'GET',
  })
}

export const assignPECMembers = (data: AssignPecMembersRequestDTO) => {
  return apiClient<AssignPecMembersResponseDTO>('/coordinator/assignPECMembers', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
