import type { AssignedProposalDetailsData } from '@/lib/api/types/Pec/viewAssignedProposals/AssignedProposalDetailsData'
import { Button } from '@/components/ui/button'

interface PecProposalCardProps {
  proposal: AssignedProposalDetailsData
  isExpanded: boolean
  onToggle: () => void
  readonly?: boolean
  feedbackDraft: string
  onFeedbackChange: (text: string) => void
  onDecision: (type: 'APPROVE' | 'REJECT') => void
  isSubmitting: boolean
}

export function PecProposalCard({
  proposal,
  isExpanded,
  onToggle,
  readonly = false,
  feedbackDraft,
  onFeedbackChange,
  onDecision,
  isSubmitting,
}: PecProposalCardProps) {
  return (
    <div className="rounded-lg border animate-in fade-in duration-200">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-muted/50"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-medium leading-snug">{proposal.title}</p>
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
        <div className="space-y-4 border-t px-4 pb-4 pt-3 animate-in fade-in-50 slide-in-from-top-1 duration-200">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Proposal Summary
            </p>
            <p className="text-sm leading-relaxed">{proposal.abstractText}</p>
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
                value={feedbackDraft}
                onChange={(e) => onFeedbackChange(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={isSubmitting}
                  onClick={() => onDecision('APPROVE')}
                >
                  {isSubmitting ? 'Submitting...' : 'Accept'}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={isSubmitting}
                  onClick={() => onDecision('REJECT')}
                >
                  {isSubmitting ? 'Submitting...' : 'Reject'}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
