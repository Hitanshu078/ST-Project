import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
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

type PecDecision = 'PENDING' | 'APPROVED' | 'REJECTED'

interface AssignedProposal {
  id: string
  title: string
  piName: string
  version: number
  assignedAt: string
  abstractText: string
  coordinatorComments?: string
  pecDecision: PecDecision
  pecFeedback?: string
}

const initialAssignedProposals: Array<AssignedProposal> = [
  {
    id: 'pec-prop-1',
    title: 'Cardiac Readmission Risk Forecasting',
    piName: 'Dr. Rohan Mehta',
    version: 2,
    assignedAt: '2026-02-22',
    abstractText:
      'A gradient-boosted model on longitudinal EHR data to estimate 30-day readmission risk and support targeted post-discharge intervention planning.',
    coordinatorComments:
      'Please validate generalizability across both metro and rural cohorts before final recommendation.',
    pecDecision: 'PENDING',
  },
  {
    id: 'pec-prop-2',
    title: 'Genomic Biomarker Discovery for Lung Cancer',
    piName: 'Dr. Kavita Joshi',
    version: 1,
    assignedAt: '2026-02-24',
    abstractText:
      'Multi-omics integration to identify biomarkers for early-stage NSCLC detection with explainable feature attribution.',
    pecDecision: 'PENDING',
  },
  {
    id: 'pec-prop-3',
    title: 'Maternal Health Outcome Prediction Model',
    piName: 'Dr. Fatima Khan',
    version: 1,
    assignedAt: '2026-02-10',
    abstractText:
      'Using maternal longitudinal records to predict high-risk pregnancy outcomes and enable proactive care pathways.',
    coordinatorComments:
      'Ethics section looked solid. Focus your review on data representativeness and confounding risk.',
    pecDecision: 'APPROVED',
    pecFeedback:
      'Methodology and ethical controls are appropriate. Recommend approval for next workflow step.',
  },
]

function PecDashboardPage() {
  const { user } = useAuth()
  const [proposals, setProposals] = useState<Array<AssignedProposal>>(
    initialAssignedProposals,
  )
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>(
    {},
  )

  const pendingProposals = proposals.filter((p) => p.pecDecision === 'PENDING')
  const reviewedProposals = proposals.filter((p) => p.pecDecision !== 'PENDING')

  function submitDecision(
    proposalId: string,
    decision: Exclude<PecDecision, 'PENDING'>,
  ) {
    const feedback = (feedbackDrafts[proposalId] ?? '').trim()

    setProposals((prev) =>
      prev.map((proposal) =>
        proposal.id === proposalId
          ? {
              ...proposal,
              pecDecision: decision,
              pecFeedback: feedback,
            }
          : proposal,
      ),
    )

    setFeedbackDrafts((prev) => {
      const next = { ...prev }
      delete next[proposalId]
      return next
    })
    setExpandedId(null)
  }

  function renderProposalItems(
    items: Array<AssignedProposal>,
    readonlyFeedback = false,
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
          const isExpanded = expandedId === proposal.id

          return (
            <div key={proposal.id} className="rounded-lg border">
              <button
                type="button"
                onClick={() =>
                  setExpandedId((prev) =>
                    prev === proposal.id ? null : proposal.id,
                  )
                }
                className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-muted/50"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-medium leading-snug">
                    {proposal.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PI: {proposal.piName} · v{proposal.version} · Assigned{' '}
                    {proposal.assignedAt}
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

                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Coordinator Comments
                    </p>
                    {proposal.coordinatorComments ? (
                      <p className="rounded-md border bg-muted/30 p-3 text-sm">
                        {proposal.coordinatorComments}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No coordinator comments yet.
                      </p>
                    )}
                  </div>

                  {readonlyFeedback ? (
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Your Feedback
                      </p>
                      <p className="rounded-md border bg-muted/30 p-3 text-sm">
                        {proposal.pecFeedback || 'No feedback submitted.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Your Feedback
                      </p>
                      <textarea
                        rows={3}
                        placeholder="Add PEC feedback before submitting your decision..."
                        value={feedbackDrafts[proposal.id] ?? ''}
                        onChange={(event) =>
                          setFeedbackDrafts((prev) => ({
                            ...prev,
                            [proposal.id]: event.target.value,
                          }))
                        }
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            submitDecision(proposal.id, 'APPROVED')
                          }
                        >
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            submitDecision(proposal.id, 'REJECTED')
                          }
                        >
                          Reject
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
            PEC Reviewer · Review assigned proposals and record your decision.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Proposals</CardTitle>
          <CardDescription>
            View coordinator comments, add your feedback, and accept or reject
            proposals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            defaultValue="pending"
            onValueChange={() => setExpandedId(null)}
          >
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
        </CardContent>
      </Card>
    </main>
  )
}
