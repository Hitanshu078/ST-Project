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
    togglingAccessByUserId,
    revokingPiByUserId,
    revokingCoordinatorByUserId,
    revokingPecByUserId,
    refreshDashboard,
    handleToggleUserAccess,
    handleRevokePi,
    handleRevokeCoordinator,
    handleRevokePecMember,
  } = useAdminDashboard()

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
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-sm text-muted-foreground">
              Loading admin dashboard...
            </p>
          </CardContent>
        </Card>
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
              <Tabs defaultValue="all-users">
                <TabsList>
                  <TabsTrigger value="all-users">
                    All Users ({allUsers.length})
                  </TabsTrigger>
                  <TabsTrigger value="pis">PIs ({piUsers.length})</TabsTrigger>
                  <TabsTrigger value="coordinators">
                    Coordinators ({coordinatorUsers.length})
                  </TabsTrigger>
                  <TabsTrigger value="pec-members">
                    PEC Members ({pecUsers.length})
                  </TabsTrigger>
                  <TabsTrigger value="review-stats">Review Stats</TabsTrigger>
                </TabsList>

                <TabsContent value="all-users" className="pt-4">
                  {allUsers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No users found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {allUsers.map((user) => {
                        const isSaving = Boolean(
                          togglingAccessByUserId[user.userId],
                        )

                        return (
                          <div
                            key={user.userId}
                            className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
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
                  {piUsers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No PI users found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {piUsers.map((pi) => {
                        const isRevoking = Boolean(
                          revokingPiByUserId[pi.userId],
                        )

                        return (
                          <div
                            key={pi.piId}
                            className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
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
                              variant="destructive"
                              onClick={() => {
                                void handleRevokePi(pi.userId)
                              }}
                              disabled={isRevoking || !pi.accessEnabled}
                            >
                              {isRevoking
                                ? 'Revoking...'
                                : pi.accessEnabled
                                  ? 'Revoke Access'
                                  : 'Already Revoked'}
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="coordinators" className="pt-4">
                  {coordinatorUsers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No coordinator users found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {coordinatorUsers.map((coordinator) => {
                        const isRevoking = Boolean(
                          revokingCoordinatorByUserId[coordinator.userId],
                        )

                        return (
                          <div
                            key={coordinator.coordinatorId}
                            className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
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
                              variant="destructive"
                              onClick={() => {
                                void handleRevokeCoordinator(coordinator.userId)
                              }}
                              disabled={
                                isRevoking || !coordinator.accessEnabled
                              }
                            >
                              {isRevoking
                                ? 'Revoking...'
                                : coordinator.accessEnabled
                                  ? 'Revoke Access'
                                  : 'Already Revoked'}
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="pec-members" className="pt-4">
                  {pecUsers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No PEC users found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {pecUsers.map((pec) => {
                        const isRevoking = Boolean(
                          revokingPecByUserId[pec.userId],
                        )

                        return (
                          <div
                            key={pec.pecMemberId}
                            className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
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
                              variant="destructive"
                              onClick={() => {
                                void handleRevokePecMember(pec.userId)
                              }}
                              disabled={isRevoking || !pec.accessEnabled}
                            >
                              {isRevoking
                                ? 'Revoking...'
                                : pec.accessEnabled
                                  ? 'Revoke Access'
                                  : 'Already Revoked'}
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
                            className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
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
                            className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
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
              </Tabs>
            </CardContent>
          </Card>
        </>
      )}
    </main>
  )
}

function formatDate(isoDate: string) {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return 'Unknown'
  return parsed.toLocaleDateString()
}
