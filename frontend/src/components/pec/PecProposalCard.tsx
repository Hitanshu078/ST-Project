import type { AssignedProposalDetailsData } from '@/lib/api/types/Pec/viewAssignedProposals/AssignedProposalDetailsData'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText } from 'lucide-react'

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
        className="group flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-muted/50"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted/50 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
            <FileText size={20} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold leading-none text-foreground break-words overflow-hidden">
              {proposal.title}
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>PI: {proposal.piName}</span>
              <span>•</span>
              <span>v{proposal.currentVersion}</span>
              <span>•</span>
              <span>{new Date(proposal.assignedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {proposal.reviewed && (
            <Badge
              variant={
                proposal.reviewerDecision === 'APPROVE'
                  ? 'success'
                  : proposal.reviewerDecision === 'REJECT'
                    ? 'destructive'
                    : 'warning'
              }
              className="capitalize"
            >
              {proposal.reviewerDecision === 'APPROVE'
                ? 'Approved'
                : proposal.reviewerDecision === 'REJECT'
                  ? 'Rejected'
                  : 'Revision Needed'}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground transition-transform duration-200">
            {isExpanded ? '▲' : '▼'}
          </span>
        </div>
      </button>

      {isExpanded && (
        <div className="space-y-4 border-t px-4 pb-4 pt-3 animate-in fade-in-50 slide-in-from-top-1 duration-200">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Proposal Summary
            </p>
            <p className="text-sm leading-relaxed break-words overflow-hidden">{proposal.abstractText}</p>
          </div>

          {readonly && proposal.reviewed ? (
            <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Your Feedback ({proposal.reviewerDecision})
              </p>
              <p className="rounded-md border bg-muted/30 p-3 text-sm break-words overflow-hidden">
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
