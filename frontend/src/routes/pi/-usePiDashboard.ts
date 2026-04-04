import { useEffect, useMemo, useState } from 'react'
import type { ProposalData } from '@/lib/api/types/PI/viewProposals/ProposalData'
import { viewProposals } from '@/lib/api/pi'
import {
  isActionRequired,
  isInProgress,
  isUnderReview,
  isFinalized,
} from '@/components/pi/utils'

export function usePiDashboard() {
  const [realProposals, setRealProposals] = useState<Array<ProposalData>>([])
  const [loadingProposals, setLoadingProposals] = useState(true)

  const refetch = () => {
    setLoadingProposals(true)
    viewProposals()
      .then((res) => {
        setRealProposals(res.proposals)
        setLoadingProposals(false)
      })
      .catch((err) => {
        console.error('Failed to load proposals', err)
        setLoadingProposals(false)
      })
  }

  useEffect(() => {
    refetch()
  }, [])

  const grouped = useMemo(() => {
    const action: Array<ProposalData> = []
    const inProgress: Array<ProposalData> = []
    const review: Array<ProposalData> = []
    const finalized: Array<ProposalData> = []

    realProposals.forEach((p) => {
      if (isActionRequired(p.status)) action.push(p)
      else if (isInProgress(p.status)) inProgress.push(p)
      else if (isUnderReview(p.status)) review.push(p)
      else if (isFinalized(p.status)) finalized.push(p)
    })

    return { action, inProgress, review, finalized }
  }, [realProposals])

  const datasets = [
    {
      id: 'ds-1',
      name: 'Clinical Encounters 2024',
      source: 'Hospital Records',
    },
    { id: 'ds-2', name: 'Regional Lab Reports', source: 'Diagnostics Network' },
    { id: 'ds-3', name: 'Public Health Cohort', source: 'Survey Program' },
  ]
  const [searchQuery, setSearchQuery] = useState('')

  const filteredDatasets = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    if (!normalizedQuery) return datasets
    return datasets.filter(
      (dataset) =>
        dataset.name.toLowerCase().includes(normalizedQuery) ||
        dataset.source.toLowerCase().includes(normalizedQuery),
    )
  }, [searchQuery])

  return {
    loadingProposals,
    grouped,
    searchQuery,
    setSearchQuery,
    filteredDatasets,
    refetch,
  }
}
