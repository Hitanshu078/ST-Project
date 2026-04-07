import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { FileText, FileSignature } from 'lucide-react'
import type { ProposalData } from '@/lib/api/types/PI/viewProposals/ProposalData'
import { StatusBadge } from './StatusBadge'
import { Button } from '@/components/ui/button'
import { DtaSubmissionDialog } from './DtaSubmissionDialog'

interface PiProposalCardProps {
  proposal: ProposalData
  onRefresh?: () => void
}

export function PiProposalCard({ proposal, onRefresh }: PiProposalCardProps) {
  const [isDtaOpen, setIsDtaOpen] = useState(false)

  const isActionRequired = proposal.status === 'COORDINATOR_APPROVED' || 
                         proposal.status === 'DTA_SENT' || 
                         proposal.status === 'REVISION_REQUESTED'

  return (
    <div className={`group relative flex items-center justify-between rounded-xl border bg-card p-4 transition-all hover:shadow-md ${isActionRequired ? 'border-primary/30 bg-primary/5' : 'hover:border-primary/20'}`}>
      <div className="flex items-center gap-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-muted/50 transition-colors ${isActionRequired ? 'bg-primary/20 text-primary' : 'text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'}`}>
          {isActionRequired ? <FileSignature size={20} /> : <FileText size={20} />}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <Link
            to="/pi/$proposalId"
            params={{ proposalId: String(proposal.proposalId) }}
            className="block text-sm font-semibold leading-tight text-foreground hover:underline break-words overflow-hidden"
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

      <div className="flex items-center gap-3">
        {(proposal.status === 'COORDINATOR_APPROVED' || proposal.status === 'DTA_SENT') && (
          <Button 
            size="sm" 
            className="h-8 gap-1.5 px-3 shadow-sm bg-primary hover:bg-primary/90"
            onClick={(e) => {
              e.preventDefault()
              setIsDtaOpen(true)
            }}
          >
            <FileSignature size={14} />
            <span>Sign DTA</span>
          </Button>
        )}
        <div className="shrink-0">
          <StatusBadge status={proposal.status} />
        </div>
      </div>

      <DtaSubmissionDialog
        isOpen={isDtaOpen}
        onClose={() => setIsDtaOpen(false)}
        proposalId={String(proposal.proposalId)}
        proposalTitle={proposal.title}
        onSuccess={() => {
          onRefresh?.()
        }}
      />
    </div>
  )
}
