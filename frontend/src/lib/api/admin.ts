import { apiClient } from '../api-client'

import type { UserSummaryDTO } from './types/Admin/getAllUsers/UserSummaryDTO'
import type { PISummaryDTO } from './types/Admin/getAllPIs/PISummaryDTO'
import type { CoordinatorSummaryDTO } from './types/Admin/getAllCoordinators/CoordinatorSummaryDTO'
import type { PecMemberSummaryDTO } from './types/Admin/getAllPecMembers/PecMemberSummaryDTO'
import type { PecReviewStatsDTO } from './types/Admin/getPecReviewStats/PecReviewStatsDTO'
import type { CoordinatorReviewStatsDTO } from './types/Admin/getCoordinatorReviewStats/CoordinatorReviewStatsDTO'
import type { SetUserAccessRequestDTO } from './types/Admin/setUserAccess/SetUserAccessRequestDTO'
import type { SetUserAccessResponseDTO } from './types/Admin/setUserAccess/SetUserAccessResponseDTO'
import type { RevokePIRequestDTO } from './types/Admin/revokePI/RevokePIRequestDTO'
import type { RevokePIResponseDTO } from './types/Admin/revokePI/RevokePIResponseDTO'
import type { RevokeCoordinatorRequestDTO } from './types/Admin/revokeCoordinator/RevokeCoordinatorRequestDTO'
import type { RevokeCoordinatorResponseDTO } from './types/Admin/revokeCoordinator/RevokeCoordinatorResponseDTO'
import type { RevokePecMemberRequestDTO } from './types/Admin/revokePecMember/RevokePecMemberRequestDTO'
import type { RevokePecMemberResponseDTO } from './types/Admin/revokePecMember/RevokePecMemberResponseDTO'
import type { ProposalSummaryDTO } from './types/Admin/getAllProposals/ProposalSummaryDTO'
import type { ProposalDetailsAdminDTO } from './types/Admin/getProposalDetails/ProposalDetailsAdminDTO'

export const getAllUsers = () => {
  return apiClient<Array<UserSummaryDTO>>('/admin/getAllUsers', {
    method: 'GET',
  })
}

export const getAllPIs = () => {
  return apiClient<Array<PISummaryDTO>>('/admin/getAllPIs', {
    method: 'GET',
  })
}

export const getAllCoordinators = () => {
  return apiClient<Array<CoordinatorSummaryDTO>>('/admin/getAllCoordinators', {
    method: 'GET',
  })
}

export const getAllPecMembers = () => {
  return apiClient<Array<PecMemberSummaryDTO>>('/admin/getAllPecMembers', {
    method: 'GET',
  })
}

export const getPecReviewStats = () => {
  return apiClient<Array<PecReviewStatsDTO>>('/admin/getPecReviewStats', {
    method: 'GET',
  })
}

export const getCoordinatorReviewStats = () => {
  return apiClient<Array<CoordinatorReviewStatsDTO>>(
    '/admin/getCoordinatorReviewStats',
    {
      method: 'GET',
    },
  )
}

export const setUserAccess = async (data: SetUserAccessRequestDTO) => {
  const message = await apiClient<string>('/admin/setUserAccess', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return { message } satisfies SetUserAccessResponseDTO
}

export const revokePI = async (data: RevokePIRequestDTO) => {
  const message = await apiClient<string>('/admin/revokePI', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return { message } satisfies RevokePIResponseDTO
}

export const revokeCoordinator = async (data: RevokeCoordinatorRequestDTO) => {
  const message = await apiClient<string>('/admin/revokeCoordinator', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return { message } satisfies RevokeCoordinatorResponseDTO
}

export const revokePecMember = async (data: RevokePecMemberRequestDTO) => {
  const message = await apiClient<string>('/admin/revokePecMember', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return { message } satisfies RevokePecMemberResponseDTO
}

export const getAllProposals = () => {
  return apiClient<Array<ProposalSummaryDTO>>('/admin/getAllProposals', {
    method: 'GET',
  })
}

export const getProposalDetails = (proposalId: string) => {
  return apiClient<ProposalDetailsAdminDTO>(
    `/admin/getProposalDetails?proposalId=${proposalId}`,
    { method: 'GET' },
  )
}
