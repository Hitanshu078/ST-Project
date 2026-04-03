import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import type { AssignedProposalDetailsData } from '@/lib/api/types/Pec/viewAssignedProposals/AssignedProposalDetailsData'
import { submitPecReview, viewAssignedProposals } from '@/lib/api/pec'
import { useAuth } from '@/auth/context'

export function usePecDashboard() {
  const { user } = useAuth()
  const [proposals, setProposals] = useState<
    Array<AssignedProposalDetailsData>
  >([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>(
    {},
  )

  const fetchAssigned = async () => {
    try {
      setLoading(true)
      const data = await viewAssignedProposals()
      setProposals(data)
    } catch (err: any) {
      toast.error(`Error fetching assignments: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAssigned()
  }, [])

  const pendingProposals = proposals.filter((p) => !p.reviewed)
  const reviewedProposals = proposals.filter((p) => p.reviewed)

  async function handleDecision(
    proposalId: string,
    version: number,
    decision: 'APPROVE' | 'REJECT',
  ) {
    const remarks = (feedbackDrafts[proposalId] ?? '').trim()
    if (!remarks) {
      toast.error('Please provide some remarks for your decision.')
      return
    }

    try {
      setSubmitting(proposalId)
      const res = await submitPecReview({
        proposalId,
        version,
        decision,
        remarks,
      })

      toast.success(res.message)

      // Refresh list from server
      await fetchAssigned()

      // Clear draft and collapse
      setFeedbackDrafts((prev) => {
        const next = { ...prev }
        delete next[proposalId]
        return next
      })
      setExpandedId(null)
    } catch (err: any) {
      toast.error(`Submission failed: ${err.message}`)
    } finally {
      setSubmitting(null)
    }
  }

  return {
    user,
    loading,
    submitting,
    expandedId,
    setExpandedId,
    feedbackDrafts,
    setFeedbackDrafts,
    pendingProposals,
    reviewedProposals,
    handleDecision,
  }
}
