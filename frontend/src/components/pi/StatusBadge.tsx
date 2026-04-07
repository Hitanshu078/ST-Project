import { Badge } from '@/components/ui/badge'
import type { ProposalStatus } from './types'

const statusConfig: Record<
  string,
  {
    label: string
    variant:
    | 'default'
    | 'secondary'
    | 'destructive'
    | 'outline'
    | 'success'
    | 'warning'
    | 'info'
    | 'purple'
  }
> = {
  SUBMITTED: {
    label: 'Submitted',
    variant: 'info'

  },
  RESUBMITTED: {
    label: 'Resubmitted',
    variant: 'info'

  },
  UNDER_COORDINATOR_REVIEW: {
    label: 'Coordinator Review',
    variant: 'warning'
  },
  UNDER_PEC_REVIEW: {
    label: 'PEC Review',
    variant: 'purple'
  },
  PEC_REVIEW_COMPLETED: {
    label: 'PEC Review Completed',
    variant: 'purple'
  },
  COORDINATOR_APPROVED: {
    label: 'Coordinator Approved',
    variant: 'success'
  },
  REVISION_REQUESTED: {
    label: 'Revision Needed',
    variant: 'warning'
  },
  REJECTED: {
    label: 'Rejected',
    variant: 'destructive'
  },
  DTA_SENT: {
    label: 'Sign Agreement',
    variant: 'warning'
  },
  DTA_SIGNED: {
    label: 'DTA Signed',
    variant: 'success'
  },
  DATA_ACCESS_GRANTED: {
    label: 'Access Granted',
    variant: 'success'
  },
}

export function StatusBadge({ status }: { status: ProposalStatus | string }) {
  const config = statusConfig[status] || { label: status, variant: 'outline' }
  return (
    <Badge variant={config.variant as any} className="capitalize">
      {config.label}
    </Badge>
  )
}
