import { apiClient } from '../api-client'

import type { UploadProposalRequest } from './types/PI/uploadProposal/UploadProposalRequest'
import type { UploadProposalResponse } from './types/PI/uploadProposal/UploadProposalResponse'
import type { ViewProposalsResponse } from './types/PI/viewProposals/ViewProposalsResponse'
import type { GetProposalDetailsResponse } from './types/PI/getProposalDetails/GetProposalDetailsResponse'
import type { ViewVersionHistoryResponse } from './types/PI/viewVersionHistory/ViewVersionHistoryResponse'
import type { ResubmitProposalRequest } from './types/PI/resubmitProposal/ResubmitProposalRequest'
import type { ResubmitProposalResponse } from './types/PI/resubmitProposal/ResubmitProposalResponse'

export const uploadProposal = (data: UploadProposalRequest) => {
  return apiClient<UploadProposalResponse>('/pi/uploadProposal', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const viewProposals = () => {
  return apiClient<ViewProposalsResponse>('/pi/viewProposals', {
    method: 'GET',
  })
}

export const getProposalDetails = (proposalId: string) => {
  return apiClient<GetProposalDetailsResponse>(`/pi/getProposalDetails?proposalId=${proposalId}`, {
    method: 'GET',
  })
}

export const viewVersionHistory = (proposalId: string) => {
  return apiClient<ViewVersionHistoryResponse>(`/pi/viewVersionHistory?proposalId=${proposalId}`, {
    method: 'GET',
  })
}

export const resubmitProposal = (data: ResubmitProposalRequest) => {
  return apiClient<ResubmitProposalResponse>('/pi/resubmitProposal', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const submitSignedDta = (proposalId: string, file: File) => {
  const formData = new FormData()
  formData.append('proposalId', proposalId)
  formData.append('file', file)

  return apiClient<string>('/pi/dta/upload', {
    method: 'POST',
    body: formData,
  })
}

export const getDtaTemplateUrl = () => {
  return `/api/pi/dta/template`
}
