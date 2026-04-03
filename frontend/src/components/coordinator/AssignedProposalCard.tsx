import { StatusBadge } from './StatusBadge'
import type { PecMember, Proposal } from './types'
import { Button } from '@/components/ui/button'

interface AssignedProposalCardProps {
  proposal: Proposal
  isExpanded: boolean
  onToggle: () => void
  pecMembers: Array<PecMember>
  pecSelections: Array<string>
  hasPendingPecChanges: boolean
  onTogglePec: (memberId: string) => void
  onSavePec: () => void
  feedbackText: string
  onFeedbackChange: (text: string) => void
  onDecision: (type: 'APPROVE' | 'REJECT' | 'REVISION') => Promise<void> | void
  isSavingAssignment: boolean
  isDeciding: boolean
  isTerminal: boolean
}

export function AssignedProposalCard({
  proposal,
  isExpanded,
  onToggle,
  pecMembers,
  pecSelections,
  hasPendingPecChanges,
  onTogglePec,
  onSavePec,
  feedbackText,
  onFeedbackChange,
  onDecision,
  isSavingAssignment,
  isDeciding,
  isTerminal,
}: AssignedProposalCardProps) {
  const isReadOnlyAssignment =
    proposal.status !== 'UNDER_COORDINATOR_REVIEW' &&
    proposal.status !== 'RESUBMITTED'

  return (
    <div className="rounded-lg border animate-in fade-in duration-200">
      {/* ---- collapsed row ---- */}
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-muted/50"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-medium leading-snug">{proposal.title}</p>
          <p className="text-xs text-muted-foreground">
            PI: {proposal.piName} · v{proposal.version} · {proposal.createdAt}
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
            <p className="text-sm leading-relaxed">{proposal.abstractText}</p>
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
                    className={`flex cursor-pointer items-center gap-2 rounded-md border p-2.5 text-sm transition-colors ${
                      checked
                        ? 'border-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    } ${isReadOnlyAssignment ? 'pointer-events-none opacity-60' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isReadOnlyAssignment}
                      onChange={() => onTogglePec(member.id)}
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
                onClick={onSavePec}
                disabled={isSavingAssignment}
              >
                {isSavingAssignment ? 'Saving...' : 'Save Assignments'}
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
                          className={`h-2.5 w-2.5 rounded-full ${
                            fb.decision === 'APPROVE'
                              ? 'bg-green-500'
                              : fb.decision === 'REJECT'
                                ? 'bg-red-500'
                                : 'bg-slate-300'
                          }`}
                        />
                        <span className="text-sm font-semibold">
                          {fb.pecMemberName}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {fb.decision === 'APPROVE'
                          ? 'Accepted'
                          : fb.decision === 'REJECT'
                            ? 'Declined'
                            : 'Pending'}
                      </span>
                    </div>
                    {fb.remarks ? (
                      <p className="text-xs text-muted-foreground leading-relaxed italic border-l-2 pl-2 border-muted">
                        "{fb.remarks}"
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground/50 italic">
                        Waiting for feedback...
                      </p>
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

            {isTerminal ? (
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
                  value={feedbackText}
                  onChange={(e) => onFeedbackChange(e.target.value)}
                  rows={3}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <div className="flex flex-wrap gap-2">
                  {proposal.status === 'UNDER_PEC_REVIEW' ? (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={isDeciding}
                        onClick={() => onDecision('APPROVE')}
                      >
                        {isDeciding ? 'Saving...' : 'Approve'}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={isDeciding}
                        onClick={() => onDecision('REJECT')}
                      >
                        {isDeciding ? 'Saving...' : 'Reject'}
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isDeciding}
                      onClick={() => onDecision('REVISION')}
                    >
                      {isDeciding ? 'Saving...' : 'Request Revision'}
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
}
