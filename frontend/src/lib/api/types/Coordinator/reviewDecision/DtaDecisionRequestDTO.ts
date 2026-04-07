export interface DtaDecisionRequestDTO {
  proposalId: string
  remarks?: string
  decision: 'APPROVE' | 'REJECT' | 'REVISION'
}
