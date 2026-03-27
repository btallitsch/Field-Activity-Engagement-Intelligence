import type { Visit } from '@/types'
import { StatusBadge, PriorityDot, Button } from '@/components/ui'
import { formatDateTime, getRelativeTime } from '@/utils/dateUtils'
import { WORKFLOW_LABELS } from '@/utils/dataUtils'
import { MapPin, User, Clock, Calendar, Tag, X, ArrowRight, Trash2 } from 'lucide-react'

interface VisitDetailProps {
  visit: Visit
  onClose: () => void
  onEdit: () => void
  onAdvance: () => void
  onDelete: () => void
}

export function VisitDetail({ visit, onClose, onEdit, onAdvance, onDelete }: VisitDetailProps) {
  const canAdvance = visit.status !== 'closed_won' && visit.status !== 'closed_lost'

  return (
    <div className="flex flex-col h-full bg-canvas-elevated border-l border-edge animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between px-5 py-4 border-b border-edge">
        <div>
          <h2 className="font-display font-700 text-lg uppercase tracking-wide text-ink-primary">
            {visit.accountName}
          </h2>
          <p className="text-xs font-mono text-ink-muted mt-0.5 tracking-wider">
            {WORKFLOW_LABELS[visit.workflowType]}
          </p>
        </div>
        <button onClick={onClose} className="text-ink-muted hover:text-ink-primary p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Status + Priority */}
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={visit.status} />
          <PriorityDot priority={visit.priority} />
          <span className="text-xs font-mono text-ink-muted capitalize">{visit.priority} priority</span>
        </div>

        {/* Details */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <User className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] font-mono text-ink-muted uppercase tracking-wider">Contact</p>
              <p className="text-sm font-body text-ink-primary mt-0.5">{visit.contactName}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] font-mono text-ink-muted uppercase tracking-wider">Location</p>
              <p className="text-sm font-body text-ink-primary mt-0.5">{visit.address}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] font-mono text-ink-muted uppercase tracking-wider">Scheduled</p>
              <p className="text-sm font-mono text-ink-primary mt-0.5">{formatDateTime(visit.scheduledAt)}</p>
              <p className="text-xs font-mono text-ink-muted">{getRelativeTime(visit.scheduledAt)}</p>
            </div>
          </div>
          {visit.completedAt && (
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-emerald mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-mono text-ink-muted uppercase tracking-wider">Completed</p>
                <p className="text-sm font-mono text-ink-primary mt-0.5">{formatDateTime(visit.completedAt)}</p>
                {visit.duration && (
                  <p className="text-xs font-mono text-ink-muted">{visit.duration} minutes</p>
                )}
              </div>
            </div>
          )}
          {visit.followUpDate && (
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-gold mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-mono text-ink-muted uppercase tracking-wider">Follow-Up Due</p>
                <p className="text-sm font-mono text-gold mt-0.5">{formatDateTime(visit.followUpDate)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Notes */}
        {visit.notes && (
          <div className="bg-canvas-surface border border-edge rounded-xl p-4">
            <p className="text-[11px] font-mono text-ink-muted uppercase tracking-wider mb-2">Visit Notes</p>
            <p className="text-sm font-body text-ink-secondary leading-relaxed whitespace-pre-wrap">
              {visit.notes}
            </p>
          </div>
        )}

        {/* Outcome */}
        {visit.outcome && (
          <div className="bg-emerald-dim border border-emerald/20 rounded-xl p-4">
            <p className="text-[11px] font-mono text-emerald uppercase tracking-wider mb-2">Outcome</p>
            <p className="text-sm font-body text-ink-primary leading-relaxed">{visit.outcome}</p>
          </div>
        )}

        {/* Tags */}
        {visit.tags.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Tag className="w-3.5 h-3.5 text-ink-muted" />
              <p className="text-[11px] font-mono text-ink-muted uppercase tracking-wider">Tags</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {visit.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-mono text-ink-secondary bg-canvas-overlay px-2 py-1 rounded-lg border border-edge"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Timestamps */}
        <div className="border-t border-edge pt-4 space-y-1">
          <p className="text-[11px] font-mono text-ink-ghost">
            Created {getRelativeTime(visit.createdAt)}
          </p>
          <p className="text-[11px] font-mono text-ink-ghost">
            Updated {getRelativeTime(visit.updatedAt)}
          </p>
        </div>
      </div>

      {/* Action bar */}
      <div className="px-5 py-4 border-t border-edge flex items-center justify-between gap-2">
        <Button variant="danger" size="sm" onClick={onDelete} icon={<Trash2 className="w-3.5 h-3.5" />}>
          Delete
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onEdit}>
            Edit
          </Button>
          {canAdvance && (
            <Button variant="primary" size="sm" onClick={onAdvance} icon={<ArrowRight className="w-3.5 h-3.5" />}>
              Advance Status
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
