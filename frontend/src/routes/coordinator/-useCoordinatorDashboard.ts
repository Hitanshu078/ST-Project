import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import type { UnclaimedProposalDTO } from '@/lib/api/types/Coordinator/getUnclaimedProposals/UnclaimedProposalDTO'
import type { PecMemberDTO } from '@/lib/api/types/Coordinator/getAllPecMembers/PecMemberDTO'
import type {
  PecMember,
  Proposal,
  ProposalStatus,
} from '@/components/coordinator/types'
import type { Tab } from '@/components/coordinator/utils'
import {
  acceptProposal,
  assignPECMembers,
  claimProposal,
  getAllPecMembers,
  getUnclaimedProposals,
  rejectProposal,
  requestRevision,
  viewAssignedProposals,
} from '@/lib/api/coordinator'
import { belongsToTab } from '@/components/coordinator/utils'

export function useCoordinatorDashboard() {
  const [proposals, setProposals] = useState<Array<Proposal>>([])
  const [unclaimed, setUnclaimed] = useState<Array<UnclaimedProposalDTO>>([])
  const [pecMembers, setPecMembers] = useState<Array<PecMember>>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [feedbackText, setFeedbackText] = useState<Record<string, string>>({})
  const [pendingPec, setPendingPec] = useState<
    Partial<Record<string, Array<string>>>
  >({})
  const [claiming, setClaiming] = useState<string | null>(null)

  const fetchUnclaimed = () => {
    getUnclaimedProposals()
      .then((res) => setUnclaimed(res))
      .catch((err) => console.error('Failed to fetch unclaimed proposals', err))
  }

  const fetchAssigned = () => {
    viewAssignedProposals()
      .then((res) => {
        const mapped: Array<Proposal> = res.map((dto: any) => ({
          id: dto.proposalId,
          title: dto.title,
          abstractText: dto.abstractText,
          status: dto.status as ProposalStatus,
          version: dto.currentVersion,
          piName: 'N/A',
          createdAt: new Date(dto.assignedAt).toLocaleDateString(),
          assignedPecMemberIds: dto.assignedPecMemberIds || [],
          pecFeedbacks: dto.pecFeedbacks || [],
        }))
        setProposals(mapped)
      })
      .catch((err) => console.error('Failed to fetch assigned proposals', err))
  }

  const fetchPecMembers = () => {
    getAllPecMembers()
      .then((res: Array<PecMemberDTO>) => {
        const mapped: Array<PecMember> = res.map((dto: PecMemberDTO) => ({
          id: dto.pecMemberId,
          name: dto.name,
          expertiseArea: dto.expertiseArea,
        }))
        setPecMembers(mapped)
      })
      .catch((err: any) => console.error('Failed to fetch PEC members', err))
  }

  useEffect(() => {
    fetchUnclaimed()
    fetchAssigned()
    fetchPecMembers()
  }, [])

  /* ---- derived ---- */
  const grouped: Record<Exclude<Tab, 'unclaimed'>, Array<Proposal>> = {
    'needs-review': proposals.filter(
      (p) => belongsToTab(p.status) === 'needs-review',
    ),
    'in-review': proposals.filter(
      (p) => belongsToTab(p.status) === 'in-review',
    ),
    completed: proposals.filter((p) => belongsToTab(p.status) === 'completed'),
  }

  /* ---- helpers ---- */
  function toggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  function getPecSelections(
    proposalId: string,
    current: Array<string>,
  ): Array<string> {
    return pendingPec[proposalId] ?? current
  }

  function togglePecMember(
    proposalId: string,
    memberId: string,
    current: Array<string>,
  ) {
    const selections = getPecSelections(proposalId, current)
    const next = selections.includes(memberId)
      ? selections.filter((id) => id !== memberId)
      : [...selections, memberId]
    setPendingPec((prev) => ({ ...prev, [proposalId]: next }))
  }

  async function savePecAssignments(proposalId: string) {
    const selections = pendingPec[proposalId]
    if (!selections || selections.length === 0) return

    try {
      const res = await assignPECMembers({
        proposalId,
        pecMemberIds: selections,
      })

      fetchAssigned()

      setPendingPec((prev) => {
        const next = { ...prev }
        delete next[proposalId]
        return next
      })
      /* collapse the card since it will move tabs */
      setExpandedId(null)
      toast.success(res.message)
    } catch (err: any) {
      toast.error(`Error assigning PEC members: ${err.message}`)
    }
  }

  const handleDecision = async (
    proposalId: string,
    type: 'APPROVE' | 'REJECT' | 'REVISION',
  ) => {
    try {
      const remarks = feedbackText[proposalId] || ''
      const data = { proposalId, remarks }

      let res
      if (type === 'APPROVE') res = await acceptProposal(data)
      else if (type === 'REJECT') res = await rejectProposal(data)
      else res = await requestRevision(data)

      toast.success(res.message)

      // Refresh both lists to ensure consistent state
      fetchAssigned()

      // Clear feedback and collapse
      setFeedbackText((prev) => {
        const next = { ...prev }
        delete next[proposalId]
        return next
      })
      setExpandedId(null)
    } catch (err: any) {
      toast.error(`Decision failed: ${err.message}`)
    }
  }

  const handleClaimProposal = async (proposalId: string) => {
    setClaiming(proposalId)
    try {
      const res = await claimProposal({ proposalId })
      fetchUnclaimed()
      fetchAssigned()
      toast.success(res.message)
    } catch (err: any) {
      toast.error(`Error claiming proposal: ${err.message}`)
    } finally {
      setClaiming(null)
    }
  }

  return {
    unclaimed,
    pecMembers,
    expandedId,
    setExpandedId,
    feedbackText,
    setFeedbackText,
    pendingPec,
    claiming,
    grouped,
    toggleExpand,
    getPecSelections,
    togglePecMember,
    savePecAssignments,
    handleDecision,
    handleClaimProposal,
  }
}
