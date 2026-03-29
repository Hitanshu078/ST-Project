import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { getUnclaimedProposals, claimProposal, viewAssignedProposals, getAllPecMembers, assignPECMembers, acceptProposal, rejectProposal, requestRevision } from '@/lib/api/coordinator'
import type { UnclaimedProposalDTO } from '@/lib/api/DTO/Coordinator/getUnclaimedProposals/UnclaimedProposalDTO'
import { toast } from 'sonner'
import type { PecMemberDTO } from '@/lib/api/DTO/Coordinator/getAllPecMembers/PecMemberDTO'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const Route = createFileRoute('/coordinator/')({
  component: CoordinatorDashboardPage,
})

/* ------------------------------------------------------------------ */
/*  Types (page-local, mirrors backend model shapes)                  */
/* ------------------------------------------------------------------ */

type ProposalStatus =
  | 'SUBMITTED'
  | 'UNDER_COORDINATOR_REVIEW'
  | 'UNDER_PEC_REVIEW'
  | 'PEC_APPROVED'
  | 'COORDINATOR_APPROVED'
  | 'REVISION_REQUESTED'
  | 'REJECTED'
  | 'RESUBMITTED'
  | 'DTA_SENT'
  | 'DTA_SIGNED'
  | 'DATA_ACCESS_GRANTED'


interface PecFeedback {
  pecMemberId: string
  pecMemberName: string
  decision: 'APPROVE' | 'REJECT' | null
  remarks: string | null
}

interface Proposal {
  id: string
  piName: string
  title: string
  abstractText: string
  version: number
  status: ProposalStatus
  createdAt: string
  assignedPecMemberIds: Array<string>
  pecFeedbacks: Array<PecFeedback>
}

interface PecMember {
  id: string
  name: string
  expertiseArea: string
}

/* ------------------------------------------------------------------ */
/*  Dummy data                                                         */
/* ------------------------------------------------------------------ */

// No initial proposals needed (fetched from API)

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const statusConfig: Record<
  ProposalStatus,
  { label: string; className: string }
> = {
  SUBMITTED: {
    label: 'Submitted',
    className: 'bg-blue-100 text-blue-800',
  },
  UNDER_COORDINATOR_REVIEW: {
    label: 'Coordinator Review',
    className: 'bg-yellow-100 text-yellow-800',
  },
  UNDER_PEC_REVIEW: {
    label: 'PEC Review',
    className: 'bg-purple-100 text-purple-800',
  },
  PEC_APPROVED: {
    label: 'PEC Approved',
    className: 'bg-emerald-100 text-emerald-800',
  },
  COORDINATOR_APPROVED: {
    label: 'Approved',
    className: 'bg-green-100 text-green-800',
  },
  REVISION_REQUESTED: {
    label: 'Revision Requested',
    className: 'bg-orange-100 text-orange-800',
  },
  REJECTED: {
    label: 'Rejected',
    className: 'bg-red-100 text-red-800',
  },
  RESUBMITTED: {
    label: 'Resubmitted',
    className: 'bg-blue-100 text-blue-800',
  },
  DTA_SENT: {
    label: 'DTA Sent',
    className: 'bg-indigo-100 text-indigo-800',
  },
  DTA_SIGNED: {
    label: 'DTA Signed',
    className: 'bg-sky-100 text-sky-800',
  },
  DATA_ACCESS_GRANTED: {
    label: 'Access Granted',
    className: 'bg-purple-100 text-purple-800',
  },
}


function StatusBadge({ status }: { status: ProposalStatus }) {
  const config = statusConfig[status] || {
    label: status,
    className: 'bg-gray-100 text-gray-800',
  }

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

type Tab = 'unclaimed' | 'needs-review' | 'in-review' | 'completed'

function belongsToTab(status: ProposalStatus): Tab {
  if (
    status === 'SUBMITTED' ||
    status === 'UNDER_COORDINATOR_REVIEW' ||
    status === 'REVISION_REQUESTED' ||
    status === 'RESUBMITTED'
  )
    return 'needs-review'
  if (status === 'UNDER_PEC_REVIEW') return 'in-review'
  return 'completed'
}

function CoordinatorDashboardPage() {
  const [proposals, setProposals] = useState<Array<Proposal>>([])
  const [unclaimed, setUnclaimed] = useState<Array<UnclaimedProposalDTO>>([])
  const [pecMembers, setPecMembers] = useState<Array<PecMember>>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [feedbackText, setFeedbackText] = useState<Record<string, string>>({})
  const [pendingPec, setPendingPec] = useState<Record<string, Array<string>>>({})
  const [claiming, setClaiming] = useState<string | null>(null)

  const fetchUnclaimed = () => {
    getUnclaimedProposals()
      .then(res => setUnclaimed(res || []))
      .catch(err => console.error("Failed to fetch unclaimed proposals", err))
  }

  const fetchAssigned = () => {
    viewAssignedProposals()
      .then(res => {
        const mapped: Proposal[] = (res || []).map(dto => ({
          id: dto.proposalId,
          title: dto.title,
          abstractText: dto.abstractText,
          status: dto.status as ProposalStatus,
          version: dto.currentVersion,
          piName: "N/A",
          createdAt: new Date(dto.assignedAt).toLocaleDateString(),
          assignedPecMemberIds: dto.assignedPecMemberIds || [],
          pecFeedbacks: dto.pecFeedbacks || []
        }))
        setProposals(mapped)
      })
      .catch(err => console.error("Failed to fetch assigned proposals", err))
  }

  const fetchPecMembers = () => {
    getAllPecMembers()
      .then((res: PecMemberDTO[]) => {
        const mapped: PecMember[] = (res || []).map((dto: PecMemberDTO) => ({
          id: dto.pecMemberId,
          name: dto.name,
          expertiseArea: dto.expertiseArea,
        }))
        setPecMembers(mapped)
      })
      .catch((err: any) => console.error('Failed to fetch PEC members', err))
  }

  useEffect(() => {
    fetchUnclaimed()
    fetchAssigned()
    fetchPecMembers()
  }, [])

  /* ---- derived ---- */
  const grouped: Record<Exclude<Tab, 'unclaimed'>, Array<Proposal>> = {
    'needs-review': proposals.filter(
      (p) => belongsToTab(p.status) === 'needs-review',
    ),
    'in-review': proposals.filter(
      (p) => belongsToTab(p.status) === 'in-review',
    ),
    completed: proposals.filter((p) => belongsToTab(p.status) === 'completed'),
  }

  /* ---- helpers ---- */
  function toggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  function getPecSelections(
    proposalId: string,
    current: Array<string>,
  ): Array<string> {
    return pendingPec[proposalId] ?? current
  }

  function togglePecMember(
    proposalId: string,
    memberId: string,
    current: Array<string>,
  ) {
    const selections = getPecSelections(proposalId, current)
    const next = selections.includes(memberId)
      ? selections.filter((id) => id !== memberId)
      : [...selections, memberId]
    setPendingPec((prev) => ({ ...prev, [proposalId]: next }))
  }

  async function savePecAssignments(proposalId: string) {
    const selections = pendingPec[proposalId]
    if (!selections || selections.length === 0) return

    try {
      const res = await assignPECMembers({
        proposalId,
        pecMemberIds: selections,
      })

      fetchAssigned()

      setPendingPec((prev) => {
        const next = { ...prev }
        delete next[proposalId]
        return next
      })
      /* collapse the card since it will move tabs */
      setExpandedId(null)
      toast.success(res.message)
    } catch (err: any) {
      toast.error(`Error assigning PEC members: ${err.message}`)
    }
  }

  const handleDecision = async (
    proposalId: string,
    type: 'APPROVE' | 'REJECT' | 'REVISION',
  ) => {
    try {
      const remarks = feedbackText[proposalId] || ''
      const data = { proposalId, remarks }

      let res
      if (type === 'APPROVE') res = await acceptProposal(data)
      else if (type === 'REJECT') res = await rejectProposal(data)
      else res = await requestRevision(data)

      toast.success(res.message)

      // Refresh both lists to ensure consistent state
      fetchAssigned()

      // Clear feedback and collapse
      setFeedbackText((prev) => {
        const next = { ...prev }
        delete next[proposalId]
        return next
      })
      setExpandedId(null)
    } catch (err: any) {
      toast.error(`Decision failed: ${err.message}`)
    }
  }

  const isTerminal = (status: ProposalStatus) =>
    status === 'COORDINATOR_APPROVED' ||
    status === 'REJECTED' ||
    status === 'REVISION_REQUESTED'

  const handleClaimProposal = async (proposalId: string) => {
    setClaiming(proposalId)
    try {
      const res = await claimProposal({ proposalId })
      fetchUnclaimed()
      fetchAssigned()
      toast.success(res.message)
    } catch (err: any) {
      toast.error(`Error claiming proposal: ${err.message}`)
    } finally {
      setClaiming(null)
    }
  }

  function renderUnclaimedList(items: Array<UnclaimedProposalDTO>) {
    if (items.length === 0) {
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No unclaimed proposals currently.
        </p>
      )
    }

    return (
      <div className="space-y-3">
        {items.map((proposal) => {
          const isExpanded = expandedId === proposal.proposalId
          return (
            <div key={proposal.proposalId} className="rounded-lg border">
              <div className="flex w-full items-center justify-between gap-4 p-4">
                <button
                  type="button"
                  onClick={() => toggleExpand(proposal.proposalId)}
                  className="flex-1 text-left space-y-1"
                >
                  <p className="text-sm font-medium leading-snug">
                    {proposal.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PI ID: {proposal.piId.substring(0, 8)}... · v{proposal.currentVersion} · {new Date(proposal.createdAt).toLocaleDateString()}
                  </p>
                </button>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground text-xs">
                    {isExpanded ? '▲' : '▼'}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => handleClaimProposal(proposal.proposalId)}
                    disabled={claiming === proposal.proposalId}
                  >
                    {claiming === proposal.proposalId ? 'Claiming...' : 'Claim Proposal'}
                  </Button>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t px-4 pb-4 pt-3 space-y-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Abstract
                    </p>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {proposal.abstractText}
                    </p>
                  </div>
                  <div className="pt-2 border-t text-[10px] text-muted-foreground font-mono">
                    Proposal ID: {proposal.proposalId}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  function renderProposalList(items: Array<Proposal>) {
    if (items.length === 0) {
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No proposals in this category.
        </p>
      )
    }

    return (
      <div className="space-y-3">
        {items.map((proposal) => {
          const isExpanded = expandedId === proposal.id
          const pecSelections = getPecSelections(
            proposal.id,
            proposal.assignedPecMemberIds,
          )
          const hasPendingPecChanges = proposal.id in pendingPec
          const isReadOnlyAssignment =
            proposal.status !== 'UNDER_COORDINATOR_REVIEW' &&
            proposal.status !== 'RESUBMITTED'
          const terminal = isTerminal(proposal.status)

          return (
            <div key={proposal.id} className="rounded-lg border">
              {/* ---- collapsed row ---- */}
              <button
                type="button"
                onClick={() => toggleExpand(proposal.id)}
                className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-muted/50"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-medium leading-snug">
                    {proposal.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PI: {proposal.piName} · v{proposal.version} ·{' '}
                    {proposal.createdAt}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={proposal.status} />
                  <span className="text-muted-foreground text-xs">
                    {isExpanded ? '▲' : '▼'}
                  </span>
                </div>
              </button>

              {/* ---- expanded detail ---- */}
              {isExpanded && (
                <div className="border-t px-4 pb-4 pt-3 space-y-5">
                  {/* abstract */}
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Abstract
                    </p>
                    <p className="text-sm leading-relaxed">
                      {proposal.abstractText}
                    </p>
                  </div>

                  {/* ---- PEC delegation ---- */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Delegate PEC Members
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {pecMembers.map((member) => {
                        const checked = pecSelections.includes(member.id)
                        return (
                          <label
                            key={member.id}
                            className={`flex cursor-pointer items-center gap-2 rounded-md border p-2.5 text-sm transition-colors ${checked
                              ? 'border-primary bg-primary/5'
                              : 'hover:bg-muted/50'
                              } ${isReadOnlyAssignment ? 'pointer-events-none opacity-60' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={isReadOnlyAssignment}
                              onChange={() =>
                                togglePecMember(
                                  proposal.id,
                                  member.id,
                                  proposal.assignedPecMemberIds,
                                )
                              }
                              className="accent-primary h-4 w-4"
                            />
                            <span className="font-medium">{member.name}</span>
                            <span className="text-xs text-muted-foreground">
                              ({member.expertiseArea})
                            </span>
                          </label>
                        )
                      })}
                    </div>
                    {hasPendingPecChanges && !isReadOnlyAssignment && (
                      <Button
                        size="sm"
                        onClick={() => savePecAssignments(proposal.id)}
                      >
                        Save Assignments
                      </Button>
                    )}
                  </div>

                  {/* ---- PEC feedback ---- */}
                  {proposal.pecFeedbacks.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        PEC Member Reviews
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {proposal.pecFeedbacks.map((fb) => (
                          <div
                            key={fb.pecMemberId}
                            className="rounded-lg border bg-muted/20 p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div
                                  className={`h-2.5 w-2.5 rounded-full ${fb.decision === 'APPROVE' ? 'bg-green-500' :
                                    fb.decision === 'REJECT' ? 'bg-red-500' : 'bg-slate-300'
                                    }`}
                                />
                                <span className="text-sm font-semibold">{fb.pecMemberName}</span>
                              </div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                {fb.decision === 'APPROVE' ? 'Accepted' :
                                  fb.decision === 'REJECT' ? 'Declined' : 'Pending'}
                              </span>
                            </div>
                            {fb.remarks ? (
                              <p className="text-xs text-muted-foreground leading-relaxed italic border-l-2 pl-2 border-muted">
                                "{fb.remarks}"
                              </p>
                            ) : (
                              <p className="text-xs text-muted-foreground/50 italic">Waiting for feedback...</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ---- Coordinator actions ---- */}
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Your Decision
                    </p>

                    {terminal ? (
                      <p className="text-sm text-muted-foreground italic">
                        Decision recorded — this proposal has been{' '}
                        {proposal.status === 'COORDINATOR_APPROVED'
                          ? 'approved'
                          : proposal.status === 'REVISION_REQUESTED'
                            ? 'flagged for revision, waiting for PI to resubmit'
                            : 'rejected'}
                        .
                      </p>
                    ) : (
                      <>
                        <textarea
                          placeholder="Add feedback / remarks (optional)…"
                          value={feedbackText[proposal.id] ?? ''}
                          onChange={(e) =>
                            setFeedbackText((prev) => ({
                              ...prev,
                              [proposal.id]: e.target.value,
                            }))
                          }
                          rows={3}
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <div className="flex flex-wrap gap-2">
                          {proposal.status === 'UNDER_PEC_REVIEW' ? (
                            <>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleDecision(proposal.id, 'APPROVE')}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDecision(proposal.id, 'REJECT')}
                              >
                                Reject
                              </Button>
                            </>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDecision(proposal.id, 'REVISION')}
                            >
                              Request Revision
                            </Button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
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
              {renderUnclaimedList(unclaimed)}
            </TabsContent>
            <TabsContent value="needs-review">
              {renderProposalList(grouped['needs-review'])}
            </TabsContent>
            <TabsContent value="in-review">
              {renderProposalList(grouped['in-review'])}
            </TabsContent>
            <TabsContent value="completed">
              {renderProposalList(grouped.completed)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </main>
  )
}
