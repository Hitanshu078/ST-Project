import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { RefreshCw } from 'lucide-react'
import { useAdminDashboard } from './-useAdminDashboard'
import {
  requireAuthenticated,
  requireRole,
  requireServerRole,
} from '@/auth/route-guards'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const Route = createFileRoute('/admin/')({
  beforeLoad: async ({ context, location }) => {
    await requireServerRole('Admin', location.href)

    if (context.auth.getUser()) {
      requireAuthenticated(context.auth, location.href)
      requireRole(context.auth, 'Admin')
    }
  },
  component: AdminPage,
})

function AdminPage() {
  const [searchQuery, setSearchQuery] = useState('')

  const {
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
  } = useAdminDashboard()

  const normalizedSearchQuery = searchQuery.trim().toLowerCase()

  const filteredAllUsers = useMemo(() => {
    if (!normalizedSearchQuery) return allUsers

    return allUsers.filter((user) =>
      matchesSearch(
        normalizedSearchQuery,
        user.name,
        user.email,
        user.role,
        user.userId,
      ),
    )
  }, [allUsers, normalizedSearchQuery])

  const filteredPiUsers = useMemo(() => {
    if (!normalizedSearchQuery) return piUsers

    return piUsers.filter((pi) =>
      matchesSearch(
        normalizedSearchQuery,
        pi.name,
        pi.email,
        pi.piId,
        pi.userId,
      ),
    )
  }, [piUsers, normalizedSearchQuery])

  const filteredCoordinatorUsers = useMemo(() => {
    if (!normalizedSearchQuery) return coordinatorUsers

    return coordinatorUsers.filter((coordinator) =>
      matchesSearch(
        normalizedSearchQuery,
        coordinator.name,
        coordinator.email,
        coordinator.coordinatorId,
        coordinator.userId,
      ),
    )
  }, [coordinatorUsers, normalizedSearchQuery])

  const filteredPecUsers = useMemo(() => {
    if (!normalizedSearchQuery) return pecUsers

    return pecUsers.filter((pec) =>
      matchesSearch(
        normalizedSearchQuery,
        pec.name,
        pec.email,
        pec.expertiseArea,
        pec.pecMemberId,
        pec.userId,
      ),
    )
  }, [pecUsers, normalizedSearchQuery])

  const filteredProposals = useMemo(() => {
    if (!normalizedSearchQuery) return proposals

    return proposals.filter((p) =>
      matchesSearch(
        normalizedSearchQuery,
        p.title,
        p.status,
        p.piName,
        p.coordinatorName ?? undefined,
        p.proposalId,
      ),
    )
  }, [proposals, normalizedSearchQuery])

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle>Admin Dashboard</CardTitle>
            <p className="text-sm text-muted-foreground">
              Manage user access and monitor coordinator/PEC review activity.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void refreshDashboard()
            }}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : undefined}
            />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </CardHeader>
      </Card>

      {loading ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatSkeleton />
            <AdminStatSkeleton />
            <AdminStatSkeleton />
            <AdminStatSkeleton />
          </section>

          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-9 w-20" />
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-9 w-30" />
                <Skeleton className="h-9 w-28" />
              </div>
              <div className="space-y-3">
                <AdminUserSkeleton />
                <AdminUserSkeleton />
                <AdminUserSkeleton />
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Total Users
                </p>
                <CardTitle>{summary.totalUsers}</CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Active Access
                </p>
                <CardTitle>{summary.activeUsers}</CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Coordinator Decisions
                </p>
                <CardTitle>{summary.totalCoordinatorDecisions}</CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  PEC Decisions
                </p>
                <CardTitle>{summary.totalPecDecisions}</CardTitle>
              </CardHeader>
            </Card>
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Manage Users</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                type="text"
                placeholder="Search by name, email, role, or ID..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="mb-4"
              />

              <Tabs defaultValue="all-users">
                <TabsList>
                  <TabsTrigger value="all-users">
                    All Users ({filteredAllUsers.length})
                  </TabsTrigger>
                  <TabsTrigger value="pis">
                    PIs ({filteredPiUsers.length})
                  </TabsTrigger>
                  <TabsTrigger value="coordinators">
                    Coordinators ({filteredCoordinatorUsers.length})
                  </TabsTrigger>
                  <TabsTrigger value="pec-members">
                    PEC Members ({filteredPecUsers.length})
                  </TabsTrigger>
                  <TabsTrigger value="review-stats">Review Stats</TabsTrigger>
                  <TabsTrigger value="proposals">
                    Proposals ({filteredProposals.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="all-users" className="pt-4">
                  {filteredAllUsers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      {normalizedSearchQuery
                        ? 'No users match your search.'
                        : 'No users found.'}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredAllUsers.map((user) => {
                        const isSaving = Boolean(
                          togglingAccessByUserId[user.userId],
                        )

                        return (
                          <div
                            key={user.userId}
                            className="flex flex-col gap-3 rounded-lg border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1">
                              <p className="font-medium">{user.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {user.email}
                              </p>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="secondary">{user.role}</Badge>
                                <Badge
                                  variant={
                                    user.accessEnabled ? 'success' : 'warning'
                                  }
                                >
                                  {user.accessEnabled
                                    ? 'Access Enabled'
                                    : 'Access Disabled'}
                                </Badge>
                                <p className="text-xs text-muted-foreground">
                                  Created {formatDate(user.createdAt)}
                                </p>
                              </div>
                            </div>

                            <Button
                              variant={
                                user.accessEnabled ? 'outline' : 'default'
                              }
                              onClick={() => {
                                void handleToggleUserAccess(
                                  user.userId,
                                  !user.accessEnabled,
                                )
                              }}
                              disabled={isSaving}
                            >
                              {isSaving
                                ? 'Saving...'
                                : user.accessEnabled
                                  ? 'Disable Access'
                                  : 'Enable Access'}
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="pis" className="pt-4">
                  {filteredPiUsers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      {normalizedSearchQuery
                        ? 'No PI users match your search.'
                        : 'No PI users found.'}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredPiUsers.map((pi) => {
                        const isRevoking = Boolean(
                          revokingPiByUserId[pi.userId],
                        )
                        const isEnabling = Boolean(
                          togglingAccessByUserId[pi.userId],
                        )
                        const isBusy = isRevoking || isEnabling

                        return (
                          <div
                            key={pi.piId}
                            className="flex flex-col gap-3 rounded-lg border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1">
                              <p className="font-medium">{pi.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {pi.email}
                              </p>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  variant={
                                    pi.accessEnabled ? 'success' : 'warning'
                                  }
                                >
                                  {pi.accessEnabled ? 'Active' : 'Revoked'}
                                </Badge>
                                <p className="text-xs text-muted-foreground">
                                  Created {formatDate(pi.createdAt)}
                                </p>
                              </div>
                            </div>

                            <Button
                              variant={
                                pi.accessEnabled ? 'destructive' : 'default'
                              }
                              onClick={() => {
                                if (pi.accessEnabled) {
                                  void handleRevokePi(pi.userId)
                                  return
                                }

                                void handleToggleUserAccess(pi.userId, true)
                              }}
                              disabled={isBusy}
                            >
                              {isBusy
                                ? pi.accessEnabled
                                  ? 'Revoking...'
                                  : 'Enabling...'
                                : pi.accessEnabled
                                  ? 'Revoke Access'
                                  : 'Enable Access'}
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="coordinators" className="pt-4">
                  {filteredCoordinatorUsers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      {normalizedSearchQuery
                        ? 'No coordinator users match your search.'
                        : 'No coordinator users found.'}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredCoordinatorUsers.map((coordinator) => {
                        const isRevoking = Boolean(
                          revokingCoordinatorByUserId[coordinator.userId],
                        )
                        const isEnabling = Boolean(
                          togglingAccessByUserId[coordinator.userId],
                        )
                        const isBusy = isRevoking || isEnabling

                        return (
                          <div
                            key={coordinator.coordinatorId}
                            className="flex flex-col gap-3 rounded-lg border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1">
                              <p className="font-medium">{coordinator.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {coordinator.email}
                              </p>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  variant={
                                    coordinator.accessEnabled
                                      ? 'success'
                                      : 'warning'
                                  }
                                >
                                  {coordinator.accessEnabled
                                    ? 'Active'
                                    : 'Revoked'}
                                </Badge>
                                <p className="text-xs text-muted-foreground">
                                  Created {formatDate(coordinator.createdAt)}
                                </p>
                              </div>
                            </div>

                            <Button
                              variant={
                                coordinator.accessEnabled
                                  ? 'destructive'
                                  : 'default'
                              }
                              onClick={() => {
                                if (coordinator.accessEnabled) {
                                  void handleRevokeCoordinator(
                                    coordinator.userId,
                                  )
                                  return
                                }

                                void handleToggleUserAccess(
                                  coordinator.userId,
                                  true,
                                )
                              }}
                              disabled={isBusy}
                            >
                              {isBusy
                                ? coordinator.accessEnabled
                                  ? 'Revoking...'
                                  : 'Enabling...'
                                : coordinator.accessEnabled
                                  ? 'Revoke Access'
                                  : 'Enable Access'}
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="pec-members" className="pt-4">
                  {filteredPecUsers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      {normalizedSearchQuery
                        ? 'No PEC users match your search.'
                        : 'No PEC users found.'}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredPecUsers.map((pec) => {
                        const isRevoking = Boolean(
                          revokingPecByUserId[pec.userId],
                        )
                        const isEnabling = Boolean(
                          togglingAccessByUserId[pec.userId],
                        )
                        const isBusy = isRevoking || isEnabling

                        return (
                          <div
                            key={pec.pecMemberId}
                            className="flex flex-col gap-3 rounded-lg border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1">
                              <p className="font-medium">{pec.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {pec.email}
                              </p>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="info">
                                  {pec.expertiseArea}
                                </Badge>
                                <Badge
                                  variant={
                                    pec.accessEnabled ? 'success' : 'warning'
                                  }
                                >
                                  {pec.accessEnabled ? 'Active' : 'Revoked'}
                                </Badge>
                                <p className="text-xs text-muted-foreground">
                                  Created {formatDate(pec.createdAt)}
                                </p>
                              </div>
                            </div>

                            <Button
                              variant={
                                pec.accessEnabled ? 'destructive' : 'default'
                              }
                              onClick={() => {
                                if (pec.accessEnabled) {
                                  void handleRevokePecMember(pec.userId)
                                  return
                                }

                                void handleToggleUserAccess(pec.userId, true)
                              }}
                              disabled={isBusy}
                            >
                              {isBusy
                                ? pec.accessEnabled
                                  ? 'Revoking...'
                                  : 'Enabling...'
                                : pec.accessEnabled
                                  ? 'Revoke Access'
                                  : 'Enable Access'}
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="review-stats" className="space-y-6 pt-4">
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">
                        Coordinator Decisions
                      </h3>
                      <Badge variant="secondary">
                        Reviewers: {coordinatorReviewStats.length}
                      </Badge>
                    </div>

                    {coordinatorReviewStats.length === 0 ? (
                      <p className="py-4 text-sm text-muted-foreground">
                        No coordinator review data yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {coordinatorReviewStats.map((stat) => (
                          <div
                            key={stat.coordinatorId}
                            className="flex flex-col gap-2 rounded-lg border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                          >
                            <p className="font-medium">{stat.name}</p>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="success">
                                Approve: {stat.approveCount}
                              </Badge>
                              <Badge variant="destructive">
                                Reject: {stat.rejectCount}
                              </Badge>
                              <Badge variant="warning">
                                Revision: {stat.revisionCount}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">PEC Decisions</h3>
                      <Badge variant="secondary">
                        Reviewers: {pecReviewStats.length}
                      </Badge>
                    </div>

                    {pecReviewStats.length === 0 ? (
                      <p className="py-4 text-sm text-muted-foreground">
                        No PEC review data yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {pecReviewStats.map((stat) => (
                          <div
                            key={stat.pecMemberId}
                            className="flex flex-col gap-2 rounded-lg border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div>
                              <p className="font-medium">{stat.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {stat.expertiseArea}
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <Badge variant="success">
                                Approve: {stat.approveCount}
                              </Badge>
                              <Badge variant="destructive">
                                Reject: {stat.rejectCount}
                              </Badge>
                              <Badge variant="warning">
                                Revision: {stat.revisionCount}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </TabsContent>
                <TabsContent value="proposals" className="pt-4">
                  {filteredProposals.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      {normalizedSearchQuery
                        ? 'No proposals match your search.'
                        : 'No proposals found.'}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredProposals.map((proposal) => {
                        const isSelected =
                          selectedProposalId === proposal.proposalId

                        return (
                          <div key={proposal.proposalId} className="space-y-0">
                            <div className="flex flex-col gap-3 rounded-lg border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between">
                              <div className="space-y-1">
                                <p className="font-medium">{proposal.title}</p>
                                <p className="text-sm text-muted-foreground">
                                  PI: {proposal.piName}
                                  {proposal.coordinatorName
                                    ? ` · Coordinator: ${proposal.coordinatorName}`
                                    : ' · Unassigned'}
                                </p>
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge
                                    variant={getStatusVariant(proposal.status)}
                                  >
                                    {formatStatus(proposal.status)}
                                  </Badge>
                                  <Badge variant="secondary">
                                    v{proposal.currentVersion}
                                  </Badge>
                                  <p className="text-xs text-muted-foreground">
                                    Submitted {formatDate(proposal.submittedAt)}
                                  </p>
                                </div>
                              </div>

                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  void handleSelectProposal(
                                    isSelected ? null : proposal.proposalId,
                                  )
                                }}
                              >
                                {isSelected ? 'Hide Details' : 'View Details'}
                              </Button>
                            </div>

                            {isSelected && (
                              <div className="rounded-b-lg border border-t-0 bg-muted/10 p-4">
                                {loadingProposalDetails ? (
                                  <div className="space-y-3">
                                    <Skeleton className="h-4 w-48" />
                                    <Skeleton className="h-4 w-64" />
                                    <Skeleton className="h-20 w-full" />
                                  </div>
                                ) : proposalDetails ? (
                                  <div className="space-y-5">
                                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                                      <span>
                                        <span className="text-muted-foreground">
                                          PI:{' '}
                                        </span>
                                        {proposalDetails.piName} (
                                        {proposalDetails.piEmail})
                                      </span>
                                      <span>
                                        <span className="text-muted-foreground">
                                          Coordinator:{' '}
                                        </span>
                                        {proposalDetails.coordinatorName ??
                                          'Unassigned'}
                                      </span>
                                    </div>

                                    <section className="space-y-2">
                                      <h4 className="text-sm font-semibold">
                                        Version History
                                      </h4>
                                      {proposalDetails.versions.length ===
                                      0 ? (
                                        <p className="text-sm text-muted-foreground">
                                          No versions found.
                                        </p>
                                      ) : (
                                        <div className="space-y-2">
                                          {proposalDetails.versions.map(
                                            (v) => (
                                              <div
                                                key={v.version}
                                                className="rounded-md border bg-background p-3"
                                              >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                  <div className="space-y-0.5">
                                                    <p className="text-sm font-medium">
                                                      v{v.version} — {v.title}
                                                    </p>
                                                    {v.abstractText && (
                                                      <p className="line-clamp-2 text-xs text-muted-foreground">
                                                        {v.abstractText}
                                                      </p>
                                                    )}
                                                  </div>
                                                  <div className="flex items-center gap-2">
                                                    <Badge
                                                      variant={getStatusVariant(
                                                        v.status,
                                                      )}
                                                    >
                                                      {formatStatus(v.status)}
                                                    </Badge>
                                                    <p className="text-xs text-muted-foreground">
                                                      {formatDate(v.updatedAt)}
                                                    </p>
                                                  </div>
                                                </div>
                                              </div>
                                            ),
                                          )}
                                        </div>
                                      )}
                                    </section>

                                    <section className="space-y-2">
                                      <h4 className="text-sm font-semibold">
                                        Reviews
                                      </h4>
                                      {proposalDetails.reviews.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">
                                          No reviews yet.
                                        </p>
                                      ) : (
                                        <div className="space-y-2">
                                          {proposalDetails.reviews.map(
                                            (r, idx) => (
                                              <div
                                                key={idx}
                                                className="rounded-md border bg-background p-3"
                                              >
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                  <div className="space-y-1">
                                                    <p className="text-sm font-medium">
                                                      {r.reviewerName}
                                                    </p>
                                                    {r.remarks && (
                                                      <p className="text-xs text-muted-foreground">
                                                        {r.remarks}
                                                      </p>
                                                    )}
                                                  </div>
                                                  <div className="flex flex-wrap items-center gap-2">
                                                    <Badge variant="secondary">
                                                      {r.reviewerRole}
                                                    </Badge>
                                                    {r.decision && (
                                                      <Badge
                                                        variant={getDecisionVariant(
                                                          r.decision,
                                                        )}
                                                      >
                                                        {r.decision}
                                                      </Badge>
                                                    )}
                                                    <p className="text-xs text-muted-foreground">
                                                      v{r.version} ·{' '}
                                                      {formatDate(r.createdAt)}
                                                    </p>
                                                  </div>
                                                </div>
                                              </div>
                                            ),
                                          )}
                                        </div>
                                      )}
                                    </section>
                                  </div>
                                ) : null}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </>
      )}
    </main>
  )
}

function AdminStatSkeleton() {
  return (
    <Card>
      <CardHeader className="space-y-2 pb-2">
        <Skeleton className="h-3 w-22" />
        <Skeleton className="h-8 w-14" />
      </CardHeader>
    </Card>
  )
}

function AdminUserSkeleton() {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-52" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-28" />
          </div>
        </div>
        <Skeleton className="h-9 w-28" />
      </div>
    </div>
  )
}

function formatDate(isoDate: string) {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return 'Unknown'
  return parsed.toLocaleDateString()
}

function matchesSearch(query: string, ...values: Array<string | undefined>) {
  return values.some((value) => value?.toLowerCase().includes(query))
}

type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'destructive'
  | 'outline'
  | 'success'
  | 'warning'
  | 'info'
  | 'purple'

function getStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case 'COORDINATOR_APPROVED':
    case 'DATA_ACCESS_GRANTED':
      return 'success'
    case 'REJECTED':
      return 'destructive'
    case 'REVISION_REQUESTED':
    case 'PEC_REVIEW_COMPLETED':
      return 'warning'
    case 'UNDER_COORDINATOR_REVIEW':
    case 'UNDER_PEC_REVIEW':
    case 'DTA_SENT':
    case 'DTA_SIGNED':
      return 'info'
    default:
      return 'secondary'
  }
}

function getDecisionVariant(decision: string): BadgeVariant {
  switch (decision) {
    case 'APPROVE':
      return 'success'
    case 'REJECT':
      return 'destructive'
    case 'REVISION':
      return 'warning'
    default:
      return 'secondary'
  }
}

function formatStatus(status: string) {
  return status.replace(/_/g, ' ')
}
