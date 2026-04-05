import type { UnclaimedProposalDTO } from '@/lib/api/types/Coordinator/getUnclaimedProposals/UnclaimedProposalDTO'
import { Button } from '@/components/ui/button'

interface UnclaimedProposalCardProps {
  proposal: UnclaimedProposalDTO
  isExpanded: boolean
  onToggle: () => void
  onClaim: (proposalId: string) => void
  isClaiming: boolean
}

export function UnclaimedProposalCard({
  proposal,
  isExpanded,
  onToggle,
  onClaim,
  isClaiming,
}: UnclaimedProposalCardProps) {
  return (
    <div className="rounded-lg border animate-in fade-in duration-200">
      <div className="flex w-full items-center justify-between gap-4 p-4">
        <button
          type="button"
          onClick={onToggle}
          className="flex-1 space-y-1 text-left transition-opacity hover:opacity-90"
        >
          <p className="text-sm font-medium leading-snug break-words overflow-hidden">{proposal.title}</p>
          <p className="text-xs text-muted-foreground">
            PI ID: {proposal.piId.substring(0, 8)}... · v
            {proposal.currentVersion} ·{' '}
            {new Date(proposal.createdAt).toLocaleDateString()}
          </p>
        </button>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground text-xs">
            {isExpanded ? '▲' : '▼'}
          </span>
          <Button
            size="sm"
            onClick={() => onClaim(proposal.proposalId)}
            disabled={isClaiming}
          >
            {isClaiming ? 'Claiming...' : 'Claim Proposal'}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-3 border-t px-4 pb-4 pt-3 animate-in fade-in-50 slide-in-from-top-1 duration-200">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Abstract
            </p>
            <p className="text-sm leading-relaxed text-foreground/90 break-words overflow-hidden">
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
}
