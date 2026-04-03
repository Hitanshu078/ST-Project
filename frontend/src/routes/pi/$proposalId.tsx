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

export const Route = createFileRoute('/pi/$proposalId')({
  component: ProposalDetailsPage,
})

function ProposalDetailsPage() {
  const { proposalId } = Route.useParams()
  const {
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
  } = useProposalDetails(proposalId)

  if (loading)
    return (
      <div className="p-8 text-muted-foreground">
        Loading proposal details...
      </div>
    )
  if (error) return <div className="p-8 text-destructive">Error: {error}</div>
  if (!proposal) return <div className="p-8">Proposal not found.</div>

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <Button asChild variant="outline">
          <Link to="/pi">← Back to Dashboard</Link>
        </Button>
        {!isEditing && canEdit && (
          <Button onClick={() => setIsEditing(true)}>Edit Proposal</Button>
        )}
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
            <div className="space-y-2">
              <h3 className="font-semibold">Abstract / Description</h3>
              <div className="whitespace-pre-wrap rounded border bg-muted/50 p-4 text-sm text-foreground">
                {proposal.abstractText}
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
                </div>
                <div className="text-right text-xs text-muted-foreground">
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
