export interface PecFeedbackData {
  pecMemberId: string
  pecMemberName: string
  decision: 'APPROVE' | 'REJECT' | null
  remarks: string | null
}
