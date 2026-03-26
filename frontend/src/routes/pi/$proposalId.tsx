import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getProposalDetails, viewVersionHistory, resubmitProposal } from '@/lib/api/pi'
import type { ProposalDetailsData } from '@/lib/api/DTO/PI/getProposalDetails/ProposalDetailsData'
import type { VersionHistoryData } from '@/lib/api/DTO/PI/viewVersionHistory/VersionHistoryData'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'

export const Route = createFileRoute('/pi/$proposalId')({
  component: ProposalDetailsPage,
})

function ProposalDetailsPage() {
  const { proposalId } = Route.useParams()
  const [proposal, setProposal] = useState<ProposalDetailsData | null>(null)
  const [versions, setVersions] = useState<VersionHistoryData[]>([])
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
      viewVersionHistory(proposalId)
    ])
      .then(([detailsRes, versionsRes]) => {
        setProposal(detailsRes.proposal)
        setVersions(versionsRes.versions)
        setEditTitle(detailsRes.proposal.title || '')
        setEditAbstract(detailsRes.proposal.abstractText || '')
        setLoading(false)
      })
      .catch(err => {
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
        abstractText: editAbstract
      })
      setIsEditing(false)
      fetchData() // Refresh details and version history
      toast.success('Proposal resubmitted successfully!')
    } catch (err: any) {
      toast.error(`Error resubmitting: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-8 text-muted-foreground">Loading proposal details...</div>
  if (error) return <div className="p-8 text-destructive">Error: {error}</div>
  if (!proposal) return <div className="p-8">Proposal not found.</div>

        const canEdit =
          proposal.status === 'SUBMITTED' ||
          proposal.status === 'RESUBMITTED' ||
          proposal.status === 'REVISION_REQUESTED'

        return (
          <main className="mx-auto w-full max-w-3xl px-4 py-8 space-y-6">
            <div className="flex justify-between items-center">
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
                <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} />
              </div>
            </div>
          ) : (
            <CardTitle>{proposal.title || 'Untitled Proposal'}</CardTitle>
          )}
          <CardDescription>
            ID: <span className="font-mono text-xs">{proposal.proposalId}</span> | Version: {proposal.version} | Status: {proposal.status}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing ? (
            <div className="space-y-1">
              <Label>Abstract / Description</Label>
              <textarea
                value={editAbstract}
                onChange={e => setEditAbstract(e.target.value)}
                rows={6}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-smring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => setIsEditing(false)} disabled={saving}>Cancel</Button>
                <Button onClick={handleResubmit} disabled={saving}>
                  {saving ? 'Saving...' : 'Save & Resubmit New Version'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <h3 className="font-semibold">Abstract / Description</h3>
              <div className="text-sm text-foreground whitespace-pre-wrap rounded bg-muted/50 p-4 border">
                {proposal.abstractText}
              </div>
            </div>
          )}
          {!isEditing && (
            <div className="text-xs text-muted-foreground pt-4 border-t">
              Last updated: {new Date(proposal.updatedAt).toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>

      {versions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Version History</CardTitle>
            <CardDescription>Previous iterations of this proposal.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {versions.map((v) => (
              <div key={v.version} className="rounded-md border p-3 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium">Version {v.version}: {v.title}</p>
                  <p className="text-xs text-muted-foreground">Status: {v.status}</p>
                </div>
                <div className="text-xs text-muted-foreground text-right">
                  {new Date(v.updatedAt).toLocaleDateString()}<br/>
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
