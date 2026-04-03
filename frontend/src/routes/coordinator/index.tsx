import { createFileRoute } from '@tanstack/react-router'
import { useCoordinatorDashboard } from './-useCoordinatorDashboard'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Import extracted components, utils, and hook
import { UnclaimedProposalCard } from '@/components/coordinator/UnclaimedProposalCard'
import { AssignedProposalCard } from '@/components/coordinator/AssignedProposalCard'
import { isTerminal } from '@/components/coordinator/utils'

export const Route = createFileRoute('/coordinator/')({
  component: CoordinatorDashboardPage,
})

function CoordinatorDashboardPage() {
  const {
    unclaimed,
    pecMembers,
    expandedId,
    setExpandedId,
    feedbackText,
    setFeedbackText,
    pendingPec,
    claiming,
    grouped,
    toggleExpand,
    getPecSelections,
    togglePecMember,
    savePecAssignments,
    handleDecision,
    handleClaimProposal,
  } = useCoordinatorDashboard()

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Proposals</CardTitle>
          <CardDescription>
            Review proposals, delegate PEC members, and take action.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            defaultValue="unclaimed"
            onValueChange={() => setExpandedId(null)}
          >
            <TabsList>
              <TabsTrigger value="unclaimed">
                Unclaimed ({unclaimed.length || 0})
              </TabsTrigger>
              <TabsTrigger value="needs-review">
                Needs Review ({grouped['needs-review'].length})
              </TabsTrigger>
              <TabsTrigger value="in-review">
                In PEC Review ({grouped['in-review'].length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({grouped.completed.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="unclaimed">
              {unclaimed.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No unclaimed proposals currently.
                </p>
              ) : (
                <div className="space-y-3">
                  {unclaimed.map((proposal) => (
                    <UnclaimedProposalCard
                      key={proposal.proposalId}
                      proposal={proposal}
                      isExpanded={expandedId === proposal.proposalId}
                      onToggle={() => toggleExpand(proposal.proposalId)}
                      onClaim={handleClaimProposal}
                      isClaiming={claiming === proposal.proposalId}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Needs Review Tab */}
            <TabsContent value="needs-review">
              {grouped['needs-review'].length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No proposals in this category.
                </p>
              ) : (
                <div className="space-y-3">
                  {grouped['needs-review'].map((proposal) => (
                    <AssignedProposalCard
                      key={proposal.id}
                      proposal={proposal}
                      isExpanded={expandedId === proposal.id}
                      onToggle={() => toggleExpand(proposal.id)}
                      pecMembers={pecMembers}
                      pecSelections={getPecSelections(
                        proposal.id,
                        proposal.assignedPecMemberIds,
                      )}
                      hasPendingPecChanges={proposal.id in pendingPec}
                      onTogglePec={(memberId) =>
                        togglePecMember(
                          proposal.id,
                          memberId,
                          proposal.assignedPecMemberIds,
                        )
                      }
                      onSavePec={() => savePecAssignments(proposal.id)}
                      feedbackText={feedbackText[proposal.id] ?? ''}
                      onFeedbackChange={(text) =>
                        setFeedbackText((prev) => ({
                          ...prev,
                          [proposal.id]: text,
                        }))
                      }
                      onDecision={(type) => handleDecision(proposal.id, type)}
                      isTerminal={isTerminal(proposal.status)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* In PEC Review Tab */}
            <TabsContent value="in-review">
              {grouped['in-review'].length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No proposals in this category.
                </p>
              ) : (
                <div className="space-y-3">
                  {grouped['in-review'].map((proposal) => (
                    <AssignedProposalCard
                      key={proposal.id}
                      proposal={proposal}
                      isExpanded={expandedId === proposal.id}
                      onToggle={() => toggleExpand(proposal.id)}
                      pecMembers={pecMembers}
                      pecSelections={getPecSelections(
                        proposal.id,
                        proposal.assignedPecMemberIds,
                      )}
                      hasPendingPecChanges={proposal.id in pendingPec}
                      onTogglePec={(memberId) =>
                        togglePecMember(
                          proposal.id,
                          memberId,
                          proposal.assignedPecMemberIds,
                        )
                      }
                      onSavePec={() => savePecAssignments(proposal.id)}
                      feedbackText={feedbackText[proposal.id] ?? ''}
                      onFeedbackChange={(text) =>
                        setFeedbackText((prev) => ({
                          ...prev,
                          [proposal.id]: text,
                        }))
                      }
                      onDecision={(type) => handleDecision(proposal.id, type)}
                      isTerminal={isTerminal(proposal.status)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Completed Tab */}
            <TabsContent value="completed">
              {grouped.completed.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No proposals in this category.
                </p>
              ) : (
                <div className="space-y-3">
                  {grouped.completed.map((proposal) => (
                    <AssignedProposalCard
                      key={proposal.id}
                      proposal={proposal}
                      isExpanded={expandedId === proposal.id}
                      onToggle={() => toggleExpand(proposal.id)}
                      pecMembers={pecMembers}
                      pecSelections={getPecSelections(
                        proposal.id,
                        proposal.assignedPecMemberIds,
                      )}
                      hasPendingPecChanges={proposal.id in pendingPec}
                      onTogglePec={(memberId) =>
                        togglePecMember(
                          proposal.id,
                          memberId,
                          proposal.assignedPecMemberIds,
                        )
                      }
                      onSavePec={() => savePecAssignments(proposal.id)}
                      feedbackText={feedbackText[proposal.id] ?? ''}
                      onFeedbackChange={(text) =>
                        setFeedbackText((prev) => ({
                          ...prev,
                          [proposal.id]: text,
                        }))
                      }
                      onDecision={(type) => handleDecision(proposal.id, type)}
                      isTerminal={isTerminal(proposal.status)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </main>
  )
}
