import { Link } from '@tanstack/react-router'
import { FileText } from 'lucide-react'
import type { ProposalData } from '@/lib/api/types/PI/viewProposals/ProposalData'
import { StatusBadge } from './StatusBadge'

export function PiProposalCard({ proposal }: { proposal: ProposalData }) {
  return (
    <div className="group relative flex items-center justify-between rounded-xl border bg-card p-4 transition-all hover:shadow-md hover:border-primary/20">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted/50 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
          <FileText size={20} />
        </div>
        <div className="space-y-1">
          <Link
            to="/pi/$proposalId"
            params={{ proposalId: String(proposal.proposalId) }}
            className="text-sm font-semibold leading-none text-foreground hover:underline"
          >
            {proposal.title}
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Version {proposal.currentVersion}</span>
            <span>•</span>
            <span>{new Date(proposal.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
      <StatusBadge status={proposal.status} />
    </div>
  )
}
