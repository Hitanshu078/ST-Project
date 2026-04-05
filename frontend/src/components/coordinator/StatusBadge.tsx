import type { ProposalStatus } from './types'

export const statusConfig: Record<
  ProposalStatus,
  { label: string; className: string }
> = {
  SUBMITTED: {
    label: 'Submitted',
    className: 'bg-blue-100 text-blue-800'
  },
  UNDER_COORDINATOR_REVIEW: {
    label: 'Coordinator Review',
    className: 'bg-yellow-100 text-yellow-800'
  },
  UNDER_PEC_REVIEW: {
    label: 'PEC Review',
    className: 'bg-purple-100 text-purple-800'
  },
  PEC_REVIEW_COMPLETED: {
    label: 'PEC Review Completed',
    className: 'bg-indigo-100 text-indigo-800'
  },
  COORDINATOR_APPROVED: {
    label: 'Coordinator Approved',
    className: 'bg-green-100 text-green-800'
  },
  REVISION_REQUESTED: {
    label: 'Revision Requested',
    className: 'bg-orange-100 text-orange-800'
  },
  REJECTED: {
    label: 'Rejected',
    className: 'bg-red-100 text-red-800'
  },
  RESUBMITTED: {
    label: 'Resubmitted',
    className: 'bg-blue-100 text-blue-800'
  },
  DTA_SENT: {
    label: 'DTA Sent',
    className: 'bg-indigo-100 text-indigo-800'
  },
  DTA_SIGNED: {
    label: 'DTA Signed',
    className: 'bg-emerald-100 text-emerald-800'
  },
  DATA_ACCESS_GRANTED: {
    label: 'Access Granted',
    className: 'bg-green-100 text-green-800'
  },
}

export function StatusBadge({ status }: { status: ProposalStatus }) {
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
