import { createFileRoute } from '@tanstack/react-router'
import { usePecDashboard } from './-usePecDashboard'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { PecProposalCard } from '@/components/pec/PecProposalCard'

export const Route = createFileRoute('/pec/')({
  component: PecDashboardPage,
})

function PecDashboardPage() {
  const {
    user,
    loading,
    submitting,
    expandedId,
    setExpandedId,
    feedbackDrafts,
    setFeedbackDrafts,
    pendingProposals,
    reviewedProposals,
    handleDecision,
  } = usePecDashboard()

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
                {pendingProposals.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No proposals in this section.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pendingProposals.map((proposal) => (
                      <PecProposalCard
                        key={proposal.proposalId}
                        proposal={proposal}
                        isExpanded={expandedId === proposal.proposalId}
                        onToggle={() =>
                          setExpandedId((prev) =>
                            prev === proposal.proposalId
                              ? null
                              : proposal.proposalId,
                          )
                        }
                        feedbackDraft={
                          feedbackDrafts[proposal.proposalId] ?? ''
                        }
                        onFeedbackChange={(text) =>
                          setFeedbackDrafts((prev) => ({
                            ...prev,
                            [proposal.proposalId]: text,
                          }))
                        }
                        onDecision={(type) =>
                          handleDecision(
                            proposal.proposalId,
                            proposal.currentVersion,
                            type,
                          )
                        }
                        isSubmitting={submitting === proposal.proposalId}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="reviewed" className="pt-4">
                {reviewedProposals.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No proposals in this section.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviewedProposals.map((proposal) => (
                      <PecProposalCard
                        key={proposal.proposalId}
                        proposal={proposal}
                        readonly={true}
                        isExpanded={expandedId === proposal.proposalId}
                        onToggle={() =>
                          setExpandedId((prev) =>
                            prev === proposal.proposalId
                              ? null
                              : proposal.proposalId,
                          )
                        }
                        feedbackDraft=""
                        onFeedbackChange={() => {}}
                        onDecision={() => {}}
                        isSubmitting={false}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
