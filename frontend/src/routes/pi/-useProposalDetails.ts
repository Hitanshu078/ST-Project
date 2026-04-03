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
  const [error, setError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editAbstract, setEditAbstract] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchData = () => {
    setLoading(true)
    Promise.all([
      getProposalDetails(proposalId),
      viewVersionHistory(proposalId),
    ])
      .then(([detailsRes, versionsRes]) => {
        setProposal(detailsRes.proposal)
        setVersions(versionsRes.versions)
        setEditTitle(detailsRes.proposal.title || '')
        setEditAbstract(detailsRes.proposal.abstractText || '')
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchData()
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
      fetchData()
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
