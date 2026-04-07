import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useCoordinatorDashboard } from './-useCoordinatorDashboard'
import type { Tab } from '@/components/coordinator/utils'
import { AssignedProposalCard } from '@/components/coordinator/AssignedProposalCard'
import { UnclaimedProposalCard } from '@/components/coordinator/UnclaimedProposalCard'
import { isTerminal } from '@/components/coordinator/utils'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const Route = createFileRoute('/coordinator/')({
  component: CoordinatorDashboardPage,
})

function CoordinatorDashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>('unclaimed')

  const {
    loading,
    unclaimed,
    pecMembers,
    expandedId,
    setExpandedId,
    feedbackText,
    setFeedbackText,
    pendingPec,
    claiming,
    savingAssignmentsFor,
    decidingFor,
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
          {loading ? (
            <CoordinatorLoadingSkeleton />
          ) : (
            <Tabs
              value={activeTab}
              onValueChange={(value) => {
                setExpandedId(null)
                setActiveTab(value as Tab)
              }}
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
                <TabsTrigger value="agreement">
                  Agreement Phase ({grouped.agreement.length})
                </TabsTrigger>
                <TabsTrigger value="completed">
                  Completed ({grouped.completed.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent
                value="unclaimed"
                className="pt-2 animate-in fade-in duration-200"
              >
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
                        onClaim={async (proposalId) => {
                          const success = await handleClaimProposal(proposalId)
                          if (success) setActiveTab('needs-review')
                        }}
                        isClaiming={claiming === proposal.proposalId}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Needs Review Tab */}
              <TabsContent
                value="needs-review"
                className="pt-2 animate-in fade-in duration-200"
              >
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
                        onSavePec={async () => {
                          const success = await savePecAssignments(proposal.id)
                          if (success) setActiveTab('in-review')
                        }}
                        feedbackText={feedbackText[proposal.id] ?? ''}
                        onFeedbackChange={(text) =>
                          setFeedbackText((prev) => ({
                            ...prev,
                            [proposal.id]: text,
                          }))
                        }
                        onDecision={async (type) => {
                          await handleDecision(proposal.id, type)
                        }}
                        isSavingAssignment={
                          savingAssignmentsFor === proposal.id
                        }
                        isDeciding={decidingFor === proposal.id}
                        isTerminal={isTerminal(proposal.status)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* In PEC Review Tab */}
              <TabsContent
                value="in-review"
                className="pt-2 animate-in fade-in duration-200"
              >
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
                        onSavePec={async () => {
                          const success = await savePecAssignments(proposal.id)
                          if (success) setActiveTab('in-review')
                        }}
                        feedbackText={feedbackText[proposal.id] ?? ''}
                        onFeedbackChange={(text) =>
                          setFeedbackText((prev) => ({
                            ...prev,
                            [proposal.id]: text,
                          }))
                        }
                        onDecision={async (type) => {
                          const success = await handleDecision(
                            proposal.id,
                            type,
                          )
                          if (
                            success &&
                            (type === 'APPROVE' || type === 'REJECT')
                          ) {
                            if (type === 'APPROVE') setActiveTab('agreement')
                            else setActiveTab('completed')
                          }
                        }}
                        isSavingAssignment={
                          savingAssignmentsFor === proposal.id
                        }
                        isDeciding={decidingFor === proposal.id}
                        isTerminal={isTerminal(proposal.status)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Agreement Phase Tab */}
              <TabsContent
                value="agreement"
                className="pt-2 animate-in fade-in duration-200"
              >
                {grouped.agreement.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No proposals in this category.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {grouped.agreement.map((proposal) => (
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
                        onSavePec={async () => {
                          const success = await savePecAssignments(proposal.id)
                          if (success) setActiveTab('in-review')
                        }}
                        feedbackText={feedbackText[proposal.id] ?? ''}
                        onFeedbackChange={(text) =>
                          setFeedbackText((prev) => ({
                            ...prev,
                            [proposal.id]: text,
                          }))
                        }
                        onDecision={async (type) => {
                          const success = await handleDecision(
                            proposal.id,
                            type,
                          )
                          if (success) {
                            if (type === 'REVISION') {
                              setActiveTab('agreement')
                            } else {
                              setActiveTab('completed')
                            }
                          }
                        }}
                        isSavingAssignment={
                          savingAssignmentsFor === proposal.id
                        }
                        isDeciding={decidingFor === proposal.id}
                        isTerminal={isTerminal(proposal.status)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Completed Tab */}
              <TabsContent
                value="completed"
                className="pt-2 animate-in fade-in duration-200"
              >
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
                        onSavePec={async () => {
                          const success = await savePecAssignments(proposal.id)
                          if (success) setActiveTab('in-review')
                        }}
                        feedbackText={feedbackText[proposal.id] ?? ''}
                        onFeedbackChange={(text) =>
                          setFeedbackText((prev) => ({
                            ...prev,
                            [proposal.id]: text,
                          }))
                        }
                        onDecision={async (type) => {
                          const success = await handleDecision(
                            proposal.id,
                            type,
                          )
                          if (
                            success &&
                            (type === 'APPROVE' || type === 'REJECT')
                          ) {
                            setActiveTab('completed')
                          }
                        }}
                        isSavingAssignment={
                          savingAssignmentsFor === proposal.id
                        }
                        isDeciding={decidingFor === proposal.id}
                        isTerminal={isTerminal(proposal.status)}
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

function CoordinatorLoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-9 w-30" />
        <Skeleton className="h-9 w-28" />
      </div>

      <div className="space-y-3">
        <ProposalSkeletonCard />
        <ProposalSkeletonCard />
        <ProposalSkeletonCard />
      </div>
    </div>
  )
}

function ProposalSkeletonCard() {
  return (
    <div className="rounded-lg border p-4">
      <div className="space-y-3">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
      </div>
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  )
}
