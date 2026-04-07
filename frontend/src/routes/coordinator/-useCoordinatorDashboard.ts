import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import type { UnclaimedProposalDTO } from '@/lib/api/types/Coordinator/getUnclaimedProposals/UnclaimedProposalDTO'
import type { PecMemberDTO } from '@/lib/api/types/Coordinator/getAllPecMembers/PecMemberDTO'
import type {
  PecMember,
  Proposal,
  ProposalStatus,
} from '@/components/coordinator/types'
import type { ReviewDecisionRequestDTO } from '@/lib/api/types/Coordinator/reviewDecision/ReviewDecisionRequestDTO'
import type { DtaDecisionRequestDTO } from '@/lib/api/types/Coordinator/reviewDecision/DtaDecisionRequestDTO'
import type { Tab } from '@/components/coordinator/utils'
import {
  acceptProposal,
  assignPECMembers,
  claimProposal,
  getAllPecMembers,
  getUnclaimedProposals,
  recordDtaDecision,
  rejectProposal,
  requestRevision,
  viewAssignedProposals,
} from '@/lib/api/coordinator'
import { belongsToTab } from '@/components/coordinator/utils'

export function useCoordinatorDashboard() {
  const [proposals, setProposals] = useState<Array<Proposal>>([])
  const [unclaimed, setUnclaimed] = useState<Array<UnclaimedProposalDTO>>([])
  const [pecMembers, setPecMembers] = useState<Array<PecMember>>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [feedbackText, setFeedbackText] = useState<Record<string, string>>({})
  const [pendingPec, setPendingPec] = useState<
    Partial<Record<string, Array<string>>>
  >({})
  const [claiming, setClaiming] = useState<string | null>(null)
  const [savingAssignmentsFor, setSavingAssignmentsFor] = useState<
    string | null
  >(null)
  const [decidingFor, setDecidingFor] = useState<string | null>(null)

  const fetchUnclaimed = async () => {
    try {
      const res = await getUnclaimedProposals()
      setUnclaimed(res)
    } catch (err) {
      console.error('Failed to fetch unclaimed proposals', err)
    }
  }

  const fetchAssigned = async () => {
    try {
      const res = await viewAssignedProposals()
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
        coordinatorRemarks: dto.coordinatorRemarks || [],
      }))
      setProposals(mapped)
    } catch (err) {
      console.error('Failed to fetch assigned proposals', err)
    }
  }

  const fetchPecMembers = async () => {
    try {
      const res: Array<PecMemberDTO> = await getAllPecMembers()
      const mapped: Array<PecMember> = res.map((dto: PecMemberDTO) => ({
        id: dto.pecMemberId,
        name: dto.name,
        expertiseArea: dto.expertiseArea,
      }))
      setPecMembers(mapped)
    } catch (err) {
      console.error('Failed to fetch PEC members', err)
    }
  }

  useEffect(() => {
    let active = true

    setLoading(true)
    void Promise.allSettled([
      fetchUnclaimed(),
      fetchAssigned(),
      fetchPecMembers(),
    ]).finally(() => {
      if (active) setLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  /* ---- derived ---- */
  const grouped: Record<Exclude<Tab, 'unclaimed'>, Array<Proposal>> = {
    'needs-review': proposals.filter(
      (p) => belongsToTab(p.status) === 'needs-review',
    ),
    'in-review': proposals.filter(
      (p) => belongsToTab(p.status) === 'in-review',
    ),
    agreement: proposals.filter(
      (p) => belongsToTab(p.status) === 'agreement',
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

  async function savePecAssignments(proposalId: string): Promise<boolean> {
    const selections = pendingPec[proposalId]
    if (!selections || selections.length === 0) return false

    try {
      setSavingAssignmentsFor(proposalId)
      const res = await assignPECMembers({
        proposalId,
        pecMemberIds: selections,
      })

      setProposals((prev) =>
        prev.map((proposal) =>
          proposal.id === proposalId
            ? {
                ...proposal,
                assignedPecMemberIds: selections,
                status: 'UNDER_PEC_REVIEW',
              }
            : proposal,
        ),
      )

      void fetchAssigned()

      setPendingPec((prev) => {
        const next = { ...prev }
        delete next[proposalId]
        return next
      })
      /* collapse the card since it will move tabs */
      setExpandedId(null)
      toast.success(res.message)
      return true
    } catch (err: any) {
      toast.error(`Error assigning PEC members: ${err.message}`)
      return false
    } finally {
      setSavingAssignmentsFor(null)
    }
  }

  const handleDecision = async (
    proposalId: string,
    type: 'APPROVE' | 'REJECT' | 'REVISION',
  ): Promise<boolean> => {
    try {
      setDecidingFor(proposalId)
      const remarks = feedbackText[proposalId] || ''
      const proposal = proposals.find((p) => p.id === proposalId)
      if (!proposal) throw new Error('Proposal not found')

      const data: ReviewDecisionRequestDTO = { proposalId, remarks }

      let res
      if (type === 'APPROVE') {
        if (proposal.status === 'DTA_SIGNED') {
          const dtaData: DtaDecisionRequestDTO = {
            proposalId,
            remarks,
            decision: 'APPROVE',
          }
          res = await recordDtaDecision(dtaData)
        } else {
          res = await acceptProposal(data)
        }
      } else if (type === 'REJECT') {
        if (proposal.status === 'DTA_SIGNED') {
          const dtaData: DtaDecisionRequestDTO = {
            proposalId,
            remarks,
            decision: 'REJECT',
          }
          res = await recordDtaDecision(dtaData)
        } else {
          res = await rejectProposal(data)
        }
      } else {
        if (proposal.status === 'DTA_SIGNED') {
          const dtaData: DtaDecisionRequestDTO = {
            proposalId,
            remarks,
            decision: 'REVISION',
          }
          res = await recordDtaDecision(dtaData)
        } else {
          res = await requestRevision(data)
        }
      }

      setProposals((prev) =>
        prev.map((p) => {
          if (p.id !== proposalId) return p

          if (type === 'APPROVE') {
            return {
              ...p,
              status:
                p.status === 'DTA_SIGNED'
                  ? 'DATA_ACCESS_GRANTED'
                  : 'COORDINATOR_APPROVED',
            }
          }

          if (type === 'REJECT') {
            return { ...p, status: 'REJECTED' }
          }

          return { 
            ...p, 
            status: p.status === 'DTA_SIGNED' ? 'DTA_SENT' : 'REVISION_REQUESTED' 
          }
        }),
      )

      toast.success(res.message)

      // Refresh both lists to ensure consistent state
      void fetchAssigned()

      // Clear feedback and collapse
      setFeedbackText((prev) => {
        const next = { ...prev }
        delete next[proposalId]
        return next
      })
      setExpandedId(null)
      return true
    } catch (err: any) {
      toast.error(`Decision failed: ${err.message}`)
      return false
    } finally {
      setDecidingFor(null)
    }
  }

  const handleClaimProposal = async (proposalId: string): Promise<boolean> => {
    setClaiming(proposalId)
    try {
      const res = await claimProposal({ proposalId })
      const claimed = unclaimed.find(
        (proposal) => proposal.proposalId === proposalId,
      )

      setUnclaimed((prev) =>
        prev.filter((proposal) => proposal.proposalId !== proposalId),
      )

      if (claimed) {
        setProposals((prev) => {
          const withoutClaimed = prev.filter(
            (proposal) => proposal.id !== proposalId,
          )
          return [
            {
              id: claimed.proposalId,
              piName: 'N/A',
              title: claimed.title,
              abstractText: claimed.abstractText,
              version: claimed.currentVersion,
              status: 'UNDER_COORDINATOR_REVIEW',
              createdAt: new Date(claimed.createdAt).toLocaleDateString(),
              assignedPecMemberIds: [],
              pecFeedbacks: [],
              coordinatorRemarks: [],
            },
            ...withoutClaimed,
          ]
        })
      }

      void fetchUnclaimed()
      void fetchAssigned()
      toast.success(res.message)
      return true
    } catch (err: any) {
      toast.error(`Error claiming proposal: ${err.message}`)
      return false
    } finally {
      setClaiming(null)
    }
  }

  return {
    loading,
    unclaimed,
    pecMembers,
    expandedId,
    setExpandedId,
    feedbackText,
    setFeedbackText,
    pendingPec,
    claiming,
    savingAssignmentsFor,
    decidingFor,
    grouped,
    toggleExpand,
    getPecSelections,
    togglePecMember,
    savePecAssignments,
    handleDecision,
    handleClaimProposal,
  }
}
