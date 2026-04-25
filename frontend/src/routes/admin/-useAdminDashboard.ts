import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { Dispatch, SetStateAction } from 'react'

import type { CoordinatorSummaryDTO } from '@/lib/api/types/Admin/getAllCoordinators/CoordinatorSummaryDTO'
import type { CoordinatorReviewStatsDTO } from '@/lib/api/types/Admin/getCoordinatorReviewStats/CoordinatorReviewStatsDTO'
import type { PISummaryDTO } from '@/lib/api/types/Admin/getAllPIs/PISummaryDTO'
import type { PecMemberSummaryDTO } from '@/lib/api/types/Admin/getAllPecMembers/PecMemberSummaryDTO'
import type { PecReviewStatsDTO } from '@/lib/api/types/Admin/getPecReviewStats/PecReviewStatsDTO'
import type { UserSummaryDTO } from '@/lib/api/types/Admin/getAllUsers/UserSummaryDTO'
import type { ProposalSummaryDTO } from '@/lib/api/types/Admin/getAllProposals/ProposalSummaryDTO'
import type { ProposalDetailsAdminDTO } from '@/lib/api/types/Admin/getProposalDetails/ProposalDetailsAdminDTO'
import {
  getAllCoordinators,
  getAllPIs,
  getAllPecMembers,
  getAllProposals,
  getAllUsers,
  getCoordinatorReviewStats,
  getPecReviewStats,
  getProposalDetails,
  revokeCoordinator,
  revokePI,
  revokePecMember,
  setUserAccess,
} from '@/lib/api/admin'

type PendingByUserId = Record<string, boolean>

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  return 'Unknown error'
}

function setPendingForUser(
  setState: Dispatch<SetStateAction<PendingByUserId>>,
  userId: string,
  pending: boolean,
) {
  setState((prev) => ({ ...prev, [userId]: pending }))
}

export function useAdminDashboard() {
  const [allUsers, setAllUsers] = useState<Array<UserSummaryDTO>>([])
  const [piUsers, setPiUsers] = useState<Array<PISummaryDTO>>([])
  const [coordinatorUsers, setCoordinatorUsers] = useState<
    Array<CoordinatorSummaryDTO>
  >([])
  const [pecUsers, setPecUsers] = useState<Array<PecMemberSummaryDTO>>([])
  const [pecReviewStats, setPecReviewStats] = useState<
    Array<PecReviewStatsDTO>
  >([])
  const [coordinatorReviewStats, setCoordinatorReviewStats] = useState<
    Array<CoordinatorReviewStatsDTO>
  >([])

  const [proposals, setProposals] = useState<Array<ProposalSummaryDTO>>([])
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(
    null,
  )
  const [proposalDetails, setProposalDetails] =
    useState<ProposalDetailsAdminDTO | null>(null)
  const [loadingProposalDetails, setLoadingProposalDetails] = useState(false)

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [togglingAccessByUserId, setTogglingAccessByUserId] =
    useState<PendingByUserId>({})
  const [revokingPiByUserId, setRevokingPiByUserId] = useState<PendingByUserId>(
    {},
  )
  const [revokingCoordinatorByUserId, setRevokingCoordinatorByUserId] =
    useState<PendingByUserId>({})
  const [revokingPecByUserId, setRevokingPecByUserId] =
    useState<PendingByUserId>({})

  const fetchDashboardData = useCallback(async (isInitialLoad: boolean) => {
    if (isInitialLoad) setLoading(true)
    else setRefreshing(true)

    try {
      const [
        usersResult,
        pisResult,
        coordinatorsResult,
        pecMembersResult,
        pecStatsResult,
        coordinatorStatsResult,
        proposalsResult,
      ] = await Promise.allSettled([
        getAllUsers(),
        getAllPIs(),
        getAllCoordinators(),
        getAllPecMembers(),
        getPecReviewStats(),
        getCoordinatorReviewStats(),
        getAllProposals(),
      ])

      const errors: Array<string> = []

      if (usersResult.status === 'fulfilled') {
        setAllUsers(usersResult.value)
      } else {
        setAllUsers([])
        errors.push(`users (${getErrorMessage(usersResult.reason)})`)
      }

      if (pisResult.status === 'fulfilled') {
        setPiUsers(pisResult.value)
      } else {
        setPiUsers([])
        errors.push(`PIs (${getErrorMessage(pisResult.reason)})`)
      }

      if (coordinatorsResult.status === 'fulfilled') {
        setCoordinatorUsers(coordinatorsResult.value)
      } else {
        setCoordinatorUsers([])
        errors.push(
          `coordinators (${getErrorMessage(coordinatorsResult.reason)})`,
        )
      }

      if (pecMembersResult.status === 'fulfilled') {
        setPecUsers(pecMembersResult.value)
      } else {
        setPecUsers([])
        errors.push(`PEC members (${getErrorMessage(pecMembersResult.reason)})`)
      }

      if (pecStatsResult.status === 'fulfilled') {
        setPecReviewStats(pecStatsResult.value)
      } else {
        setPecReviewStats([])
        errors.push(`PEC stats (${getErrorMessage(pecStatsResult.reason)})`)
      }

      if (coordinatorStatsResult.status === 'fulfilled') {
        setCoordinatorReviewStats(coordinatorStatsResult.value)
      } else {
        setCoordinatorReviewStats([])
        errors.push(
          `coordinator stats (${getErrorMessage(coordinatorStatsResult.reason)})`,
        )
      }

      if (proposalsResult.status === 'fulfilled') {
        setProposals(proposalsResult.value)
      } else {
        setProposals([])
        errors.push(`proposals (${getErrorMessage(proposalsResult.reason)})`)
      }

      if (errors.length > 0) {
        toast.error(`Some admin data could not be loaded: ${errors.join(', ')}`)
      }
    } catch (error: unknown) {
      toast.error(
        `Failed to fetch admin dashboard data: ${getErrorMessage(error)}`,
      )
    } finally {
      if (isInitialLoad) setLoading(false)
      else setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void fetchDashboardData(true)
  }, [fetchDashboardData])

  const refreshDashboard = useCallback(async () => {
    await fetchDashboardData(false)
  }, [fetchDashboardData])

  const summary = useMemo(() => {
    const activeUsers = allUsers.filter((user) => user.accessEnabled).length

    const totalPecDecisions = pecReviewStats.reduce(
      (sum, stat) =>
        sum + stat.approveCount + stat.rejectCount + stat.revisionCount,
      0,
    )

    const totalCoordinatorDecisions = coordinatorReviewStats.reduce(
      (sum, stat) =>
        sum + stat.approveCount + stat.rejectCount + stat.revisionCount,
      0,
    )

    return {
      totalUsers: allUsers.length,
      activeUsers,
      totalPecDecisions,
      totalCoordinatorDecisions,
    }
  }, [allUsers, pecReviewStats, coordinatorReviewStats])

  const handleToggleUserAccess = useCallback(
    async (userId: string, nextAccessEnabled: boolean) => {
      setPendingForUser(setTogglingAccessByUserId, userId, true)

      try {
        const response = await setUserAccess({
          userId,
          accessEnabled: nextAccessEnabled,
        })

        toast.success(response.message)
        await fetchDashboardData(false)
      } catch (error: unknown) {
        toast.error(`Failed to update access: ${getErrorMessage(error)}`)
      } finally {
        setPendingForUser(setTogglingAccessByUserId, userId, false)
      }
    },
    [fetchDashboardData],
  )

  const handleRevokePi = useCallback(
    async (userId: string) => {
      setPendingForUser(setRevokingPiByUserId, userId, true)

      try {
        const response = await revokePI({ userId })
        toast.success(response.message)
        await fetchDashboardData(false)
      } catch (error: unknown) {
        toast.error(`Failed to revoke PI access: ${getErrorMessage(error)}`)
      } finally {
        setPendingForUser(setRevokingPiByUserId, userId, false)
      }
    },
    [fetchDashboardData],
  )

  const handleRevokeCoordinator = useCallback(
    async (userId: string) => {
      setPendingForUser(setRevokingCoordinatorByUserId, userId, true)

      try {
        const response = await revokeCoordinator({ userId })
        toast.success(response.message)
        await fetchDashboardData(false)
      } catch (error: unknown) {
        toast.error(
          `Failed to revoke coordinator access: ${getErrorMessage(error)}`,
        )
      } finally {
        setPendingForUser(setRevokingCoordinatorByUserId, userId, false)
      }
    },
    [fetchDashboardData],
  )

  const handleRevokePecMember = useCallback(
    async (userId: string) => {
      setPendingForUser(setRevokingPecByUserId, userId, true)

      try {
        const response = await revokePecMember({ userId })
        toast.success(response.message)
        await fetchDashboardData(false)
      } catch (error: unknown) {
        toast.error(`Failed to revoke PEC access: ${getErrorMessage(error)}`)
      } finally {
        setPendingForUser(setRevokingPecByUserId, userId, false)
      }
    },
    [fetchDashboardData],
  )

  const handleSelectProposal = useCallback(
    async (proposalId: string | null) => {
      if (proposalId === null || proposalId === selectedProposalId) {
        setSelectedProposalId(null)
        setProposalDetails(null)
        return
      }

      setSelectedProposalId(proposalId)
      setProposalDetails(null)
      setLoadingProposalDetails(true)

      try {
        const details = await getProposalDetails(proposalId)
        setProposalDetails(details)
      } catch (error: unknown) {
        toast.error(
          `Failed to load proposal details: ${getErrorMessage(error)}`,
        )
        setSelectedProposalId(null)
      } finally {
        setLoadingProposalDetails(false)
      }
    },
    [selectedProposalId],
  )

  return {
    loading,
    refreshing,
    summary,
    allUsers,
    piUsers,
    coordinatorUsers,
    pecUsers,
    pecReviewStats,
    coordinatorReviewStats,
    proposals,
    selectedProposalId,
    proposalDetails,
    loadingProposalDetails,
    togglingAccessByUserId,
    revokingPiByUserId,
    revokingCoordinatorByUserId,
    revokingPecByUserId,
    refreshDashboard,
    handleToggleUserAccess,
    handleRevokePi,
    handleRevokeCoordinator,
    handleRevokePecMember,
    handleSelectProposal,
  }
}
