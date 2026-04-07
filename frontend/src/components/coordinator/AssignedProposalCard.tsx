import { StatusBadge } from './StatusBadge'
import type { PecMember, Proposal } from './types'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { getDtaFileUrl } from '@/lib/api/coordinator'
import { FileCheck, RefreshCw } from 'lucide-react'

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
  const [showDta, setShowDta] = useState(false)

  const isReadOnlyAssignment =
    proposal.status !== 'UNDER_COORDINATOR_REVIEW' &&
    proposal.status !== 'RESUBMITTED'

  const isDtaPhase =
    proposal.status === 'COORDINATOR_APPROVED' ||
    proposal.status === 'DTA_SENT' ||
    proposal.status === 'DTA_SIGNED'

  const showDtaDecision = proposal.status === 'DTA_SIGNED'

  return (
    <div className="rounded-lg border animate-in fade-in duration-200">
      {/* ---- collapsed row ---- */}
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-muted/50"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-medium leading-snug break-words overflow-hidden">{proposal.title}</p>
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
            <p className="text-sm leading-relaxed break-words overflow-hidden">{proposal.abstractText}</p>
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

          {/* ---- Coordinator History ---- */}
          {proposal.coordinatorRemarks &&
            proposal.coordinatorRemarks.length > 0 &&
            proposal.status !== 'DATA_ACCESS_GRANTED' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Coordinator Feedback History
                </p>
                <div className="space-y-2">
                  {proposal.coordinatorRemarks.map((cr, idx) => (
                    <div key={idx} className="rounded-md border bg-slate-50/50 p-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700"> Version {cr.version} · {cr.stage.replace('_', ' ')}</span>
                        <span className="text-[10px] text-slate-500">{new Date(cr.createdAt).toLocaleDateString()}</span>
                      </div>
                      {cr.decision && (
                        <span className={`inline-block px-1.5 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-wider ${cr.decision === 'APPROVE' ? 'bg-green-100 text-green-700' :
                          cr.decision === 'REJECT' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                          {cr.decision}
                        </span>
                      )}
                      <p className="text-slate-600 leading-relaxed italic break-words overflow-hidden">{cr.remarks || 'No remarks provided'}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
                            className={`h-2.5 w-2.5 rounded-full ${fb.decision === 'APPROVE'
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
                        <p className="text-xs text-muted-foreground leading-relaxed italic border-l-2 pl-2 border-muted break-words overflow-hidden">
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

          {/* ---- DTA Preview ---- */}
          {isDtaPhase && (
            <div className="space-y-3 rounded-lg bg-indigo-50/50 p-4 border border-indigo-100">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-900">
                    Agreement Phase (DTA)
                  </p>
                  <p className="text-[11px] text-indigo-700 font-medium">
                    {proposal.status === 'DTA_SIGNED'
                      ? 'The PI has submitted the signed agreement. Please review below.'
                      : 'Waiting for PI to submit the signed Data Transfer Agreement.'}
                  </p>
                </div>
                {proposal.status === 'DTA_SIGNED' && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                    onClick={() => setShowDta(!showDta)}
                  >
                    {showDta ? 'Hide Preview' : 'View Signed DTA'}
                  </Button>
                )}
              </div>

              {showDta && proposal.status === 'DTA_SIGNED' && (
                <div
                  className="relative mt-2 overflow-hidden rounded-md border border-indigo-200 bg-white"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <div className="flex items-center justify-between bg-indigo-100/50 px-3 py-1.5 border-b border-indigo-200">
                    <span className="text-[10px] uppercase font-bold text-indigo-600">Secure PDF Viewer</span>
                    <span className="text-[10px] text-indigo-400">Right-click & Printing Disabled</span>
                  </div>
                  <iframe
                    src={`${getDtaFileUrl(proposal.id)}#toolbar=0&navpanes=0&scrollbar=0`}
                    className="h-[500px] w-full"
                    title="DTA Preview"
                  />
                  {/* Overlay to prevent some interactions if needed, though iframe usually handles its own */}
                  <div className="absolute inset-0 pointer-events-none select-none" />
                </div>
              )}
            </div>
          )}

          {/* ---- Coordinator actions ---- */}
          {!isTerminal && (!isDtaPhase || showDtaDecision) && (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Your Decision
              </p>

              <>
                {(!isDtaPhase || !showDtaDecision) && (
                  <textarea
                    placeholder="Add feedback / remarks (optional)…"
                    value={feedbackText}
                    onChange={(e) => onFeedbackChange(e.target.value)}
                    rows={3}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                )}
                <div className="flex flex-wrap gap-2">
                  {/* --- Lock Message --- */}
                  {proposal.status === 'UNDER_PEC_REVIEW' && (
                    <p className="w-full text-xs text-amber-600 font-medium mb-1 flex items-center gap-1">
                      <span>🔒</span> Awaiting all PEC reviews to enable final decision.
                    </p>
                  )}

                  {/* --- Final Decisions (Only after PEC finishes) --- */}
                  {proposal.status === 'PEC_REVIEW_COMPLETED' && (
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
                  )}

                  {/* --- Revision Option (Only before/during coordination review) --- */}
                  {(proposal.status === 'UNDER_COORDINATOR_REVIEW' || proposal.status === 'RESUBMITTED') && !isDtaPhase && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isDeciding}
                      onClick={() => onDecision('REVISION')}
                    >
                      {isDeciding ? 'Saving...' : 'Request Revision'}
                    </Button>
                  )}

                  {/* --- Agreement Phase --- */}
                  {isDtaPhase && (
                    <>
                      <Button
                        size="sm"
                        variant="default"
                        className="bg-emerald-600 hover:bg-emerald-700 h-8 gap-1.5 shadow-sm"
                        disabled={isDeciding || !showDtaDecision}
                        onClick={() => onDecision('APPROVE')}
                      >
                        <FileCheck size={14} />
                        {isDeciding ? 'Saving...' : 'Grant Access'}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 gap-1.5 shadow-sm border-amber-200 hover:bg-amber-50 text-amber-700"
                        disabled={isDeciding || !showDtaDecision}
                        onClick={() => onDecision('REVISION')}
                      >
                        <RefreshCw size={14} className={isDeciding ? "animate-spin" : ""} />
                        {isDeciding ? 'Saving...' : 'Submit Again'}
                      </Button>
                    </>
                  )}
                </div>
              </>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
