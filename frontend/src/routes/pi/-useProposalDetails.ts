import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import type { ProposalDetailsData } from '@/lib/api/types/PI/getProposalDetails/ProposalDetailsData'
import type { VersionHistoryData } from '@/lib/api/types/PI/viewVersionHistory/VersionHistoryData'
import {
  getProposalDetails,
  resubmitProposal,
  viewVersionHistory,
} from '@/lib/api/pi'

import { canEditProposal } from '@/components/pi/utils'

export function useProposalDetails(proposalId: string) {
  const [proposal, setProposal] = useState<ProposalDetailsData | null>(null)
  const [versions, setVersions] = useState<Array<VersionHistoryData>>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editAbstract, setEditAbstract] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchData = async ({ isInitialLoad }: { isInitialLoad: boolean }) => {
    if (isInitialLoad) {
      setLoading(true)
      setError(null)
    } else {
      setRefreshing(true)
    }

    try {
      const [detailsRes, versionsRes] = await Promise.all([
        getProposalDetails(proposalId),
        viewVersionHistory(proposalId),
      ])

      setProposal(detailsRes.proposal)
      setVersions(versionsRes.versions)
      setEditTitle(detailsRes.proposal.title || '')
      setEditAbstract(detailsRes.proposal.abstractText || '')
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      if (isInitialLoad) setLoading(false)
      else setRefreshing(false)
    }
  }

  useEffect(() => {
    void fetchData({ isInitialLoad: true })
  }, [proposalId])

  const handleResubmit = async () => {
    setSaving(true)
    try {
      await resubmitProposal({
        proposalId,
        title: editTitle,
        abstractText: editAbstract,
      })
      setIsEditing(false)
      void fetchData({ isInitialLoad: false })
      toast.success('Proposal resubmitted successfully!')
    } catch (err: any) {
      toast.error(`Error resubmitting: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const canEdit = canEditProposal(proposal?.status)

  return {
    proposal,
    versions,
    loading,
    refreshing,
    error,
    isEditing,
    setIsEditing,
    editTitle,
    setEditTitle,
    editAbstract,
    setEditAbstract,
    saving,
    handleResubmit,
    canEdit,
  }
}
