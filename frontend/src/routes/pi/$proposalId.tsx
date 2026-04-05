import { Link, createFileRoute } from '@tanstack/react-router'
import { useProposalDetails } from './-useProposalDetails'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export const Route = createFileRoute('/pi/$proposalId')({
  component: ProposalDetailsPage,
})

function ProposalDetailsPage() {
  const { proposalId } = Route.useParams()
  const {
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
  } = useProposalDetails(proposalId)

  if (loading)
    return (
      <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-9 w-28" />
        </div>

        <Card>
          <CardHeader className="space-y-3">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-4 w-1/3" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </CardContent>
        </Card>
      </main>
    )
  if (error) return <div className="p-8 text-destructive">Error: {error}</div>
  if (!proposal) return <div className="p-8">Proposal not found.</div>

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <Button asChild variant="outline">
          <Link to="/pi">← Back to Dashboard</Link>
        </Button>
        <div className="flex items-center gap-3">
          {refreshing && (
            <span className="text-xs font-medium text-muted-foreground animate-pulse">
              Updating...
            </span>
          )}
          {!isEditing && canEdit && (
            <Button onClick={() => setIsEditing(true)} disabled={refreshing}>
              Edit Proposal
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <Label>Title</Label>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <CardTitle>{proposal.title || 'Untitled Proposal'}</CardTitle>
          )}
          <CardDescription>
            ID: <span className="font-mono text-xs">{proposal.proposalId}</span>{' '}
            | Version: {proposal.version} | Status: {proposal.status}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing ? (
            <div className="space-y-1">
              <Label>Abstract / Description</Label>
              <textarea
                value={editAbstract}
                onChange={(e) => setEditAbstract(e.target.value)}
                rows={6}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button onClick={handleResubmit} disabled={saving}>
                  {saving ? 'Saving...' : 'Save & Resubmit New Version'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {proposal.coordinatorRemark && (
                <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Latest Feedback from Coordinator</p>
                  <p className="text-sm italic text-amber-900 leading-relaxed font-serif break-words overflow-hidden">" {proposal.coordinatorRemark} "</p>
                </div>
              )}
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Abstract / Description</h3>
                <div className="whitespace-pre-wrap rounded border bg-muted/30 p-4 text-sm text-foreground leading-relaxed break-words overflow-hidden">
                  {proposal.abstractText}
                </div>
              </div>
            </div>
          )}
          {!isEditing && (
            <div className="border-t pt-4 text-xs text-muted-foreground">
              Last updated: {new Date(proposal.updatedAt).toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>

      {versions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Version History</CardTitle>
            <CardDescription>
              Previous iterations of this proposal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {versions.map((v) => (
              <div
                key={v.version}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    Version {v.version}: {v.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Status: {v.status}
                  </p>
                  {v.coordinatorRemark && (
                    <p className="mt-1.5 text-xs italic text-amber-700 bg-amber-50/50 p-2 rounded border border-amber-100/50 break-words overflow-hidden">
                      Feedback: {v.coordinatorRemark}
                    </p>
                  )}
                </div>
                <div className="shrink-0 text-right text-xs text-muted-foreground self-start">
                  {new Date(v.updatedAt).toLocaleDateString()}
                  <br />
                  {new Date(v.updatedAt).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </main>
  )
}
