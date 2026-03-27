import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { viewAssignedProposals, submitPecReview } from '@/lib/api/pec'
import type { AssignedProposalDetailsData } from '@/lib/api/DTO/Pec/viewAssignedProposals/AssignedProposalDetailsData'
import { toast } from 'sonner'
import { useAuth } from '@/auth/context'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const Route = createFileRoute('/pec/')({
  component: PecDashboardPage,
})

function PecDashboardPage() {
  const { user } = useAuth()
  const [proposals, setProposals] = useState<Array<AssignedProposalDetailsData>>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({})

  const fetchAssigned = async () => {
    try {
      setLoading(true)
      const data = await viewAssignedProposals()
      setProposals(data)
    } catch (err: any) {
      toast.error(`Error fetching assignments: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAssigned()
  }, [])

  const pendingProposals = proposals.filter((p) => !p.reviewed)
  const reviewedProposals = proposals.filter((p) => p.reviewed)

  async function handleDecision(
    proposalId: string,
    version: number,
    decision: 'APPROVE' | 'REJECT',
  ) {
    const remarks = (feedbackDrafts[proposalId] ?? '').trim()
    if (!remarks) {
      toast.error('Please provide some remarks for your decision.')
      return
    }

    try {
      setSubmitting(proposalId)
      const res = await submitPecReview({
        proposalId,
        version,
        decision,
        remarks,
      })

      toast.success(res.message)
      
      // Refresh list from server
      await fetchAssigned()

      // Clear draft and collapse
      setFeedbackDrafts((prev) => {
        const next = { ...prev }
        delete next[proposalId]
        return next
      })
      setExpandedId(null)
    } catch (err: any) {
      toast.error(`Submission failed: ${err.message}`)
    } finally {
      setSubmitting(null)
    }
  }

  function renderProposalItems(
    items: Array<AssignedProposalDetailsData>,
    readonly = false,
  ) {
    if (items.length === 0) {
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No proposals in this section.
        </p>
      )
    }

    return (
      <div className="space-y-3">
        {items.map((proposal) => {
          const isExpanded = expandedId === proposal.proposalId

          return (
            <div key={proposal.proposalId} className="rounded-lg border">
              <button
                type="button"
                onClick={() =>
                  setExpandedId((prev) =>
                    prev === proposal.proposalId ? null : proposal.proposalId,
                  )
                }
                className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-muted/50"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-medium leading-snug">
                    {proposal.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PI: {proposal.piName} · v{proposal.currentVersion} · Assigned{' '}
                    {new Date(proposal.assignedAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {isExpanded ? '▲' : '▼'}
                </span>
              </button>

              {isExpanded && (
                <div className="space-y-4 border-t px-4 pb-4 pt-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Proposal Summary
                    </p>
                    <p className="text-sm leading-relaxed">
                      {proposal.abstractText}
                    </p>
                  </div>

                  {readonly && proposal.reviewed ? (
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Your Feedback ({proposal.reviewerDecision})
                      </p>
                      <p className="rounded-md border bg-muted/30 p-3 text-sm">
                        {proposal.reviewerRemarks || 'No feedback provided.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Your Feedback
                      </p>
                      <textarea
                        rows={3}
                        placeholder="Add your review comments here..."
                        value={feedbackDrafts[proposal.proposalId] ?? ''}
                        onChange={(e) =>
                          setFeedbackDrafts((prev) => ({
                            ...prev,
                            [proposal.proposalId]: e.target.value,
                          }))
                        }
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={submitting === proposal.proposalId}
                          onClick={() => handleDecision(proposal.proposalId, proposal.currentVersion, 'APPROVE')}
                        >
                          {submitting === proposal.proposalId ? 'Submitting...' : 'Accept'}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={submitting === proposal.proposalId}
                          onClick={() => handleDecision(proposal.proposalId, proposal.currentVersion, 'REJECT')}
                        >
                          {submitting === proposal.proposalId ? 'Submitting...' : 'Reject'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Welcome, {user?.name ?? 'PEC Member'}</CardTitle>
          <CardDescription>
            Review assigned proposals and provide your expert feedback.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Proposals</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : (
            <Tabs defaultValue="pending" onValueChange={() => setExpandedId(null)}>
              <TabsList>
                <TabsTrigger value="pending">
                  Pending ({pendingProposals.length})
                </TabsTrigger>
                <TabsTrigger value="reviewed">
                  Reviewed ({reviewedProposals.length})
                </TabsTrigger>
              </TabsList>
              <TabsContent value="pending" className="pt-4">
                {renderProposalItems(pendingProposals)}
              </TabsContent>
              <TabsContent value="reviewed" className="pt-4">
                {renderProposalItems(reviewedProposals, true)}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
