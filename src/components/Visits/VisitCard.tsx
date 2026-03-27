import type { Visit } from '@/types'
import { StatusBadge, PriorityDot, Button, Card } from '@/components/ui'
import { getRelativeTime, isOverdue } from '@/utils/dateUtils'
import { WORKFLOW_LABELS, WORKFLOW_COLORS } from '@/utils/dataUtils'
import { MapPin, User, Clock, ChevronRight, ArrowRight } from 'lucide-react'

interface VisitCardProps {
  visit: Visit
  onAdvance: () => void
  onEdit: () => void
  onSelect: () => void
}

export function VisitCard({ visit, onAdvance, onEdit, onSelect }: VisitCardProps) {
  const overdue =
    visit.status === 'scheduled' && isOverdue(visit.scheduledAt)
  const canAdvance =
    visit.status !== 'closed_won' && visit.status !== 'closed_lost'
  const workflowColor = WORKFLOW_COLORS[visit.workflowType]

  return (
    <Card
      hover
      className={`flex flex-col gap-3 border-l-2 animate-fade-in ${overdue ? 'border-l-rose' : ''}`}
      style={{ borderLeftColor: overdue ? undefined : workflowColor + '80' } as React.CSSProperties}
      onClick={onSelect}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={visit.status} />
            <PriorityDot priority={visit.priority} />
            {overdue && (
              <span className="text-[10px] font-mono text-rose bg-rose-dim px-1.5 py-0.5 rounded border border-rose/30 uppercase tracking-wider">
                Overdue
              </span>
            )}
          </div>
          <h3 className="font-display font-700 text-base tracking-wide text-ink-primary mt-1.5 uppercase">
            {visit.accountName}
          </h3>
        </div>
        <div
          className="shrink-0 text-[10px] font-mono px-2 py-1 rounded border"
          style={{
            color: workflowColor,
            backgroundColor: workflowColor + '15',
            borderColor: workflowColor + '40',
          }}
        >
          {WORKFLOW_LABELS[visit.workflowType]}
        </div>
      </div>

      {/* Meta */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-xs font-body text-ink-secondary">
          <User className="w-3.5 h-3.5 text-ink-muted" />
          {visit.contactName}
        </div>
        <div className="flex items-center gap-2 text-xs font-body text-ink-secondary">
          <MapPin className="w-3.5 h-3.5 text-ink-muted" />
          <span className="truncate">{visit.address}</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-ink-muted">
          <Clock className="w-3.5 h-3.5" />
          {getRelativeTime(visit.scheduledAt)}
          {visit.duration && (
            <span className="text-ink-ghost">· {visit.duration}m</span>
          )}
        </div>
      </div>

      {/* Notes preview */}
      {visit.notes && (
        <p className="text-xs font-body text-ink-muted line-clamp-2 border-t border-edge pt-2">
          {visit.notes}
        </p>
      )}

      {/* Tags */}
      {visit.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {visit.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-mono text-ink-muted bg-canvas-overlay px-1.5 py-0.5 rounded border border-edge"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div
        className="flex items-center justify-between pt-2 border-t border-edge"
        onClick={(e) => e.stopPropagation()}
      >
        <Button size="sm" variant="ghost" onClick={onEdit}>
          Edit
        </Button>
        {canAdvance && (
          <Button
            size="sm"
            variant="primary"
            onClick={onAdvance}
            icon={<ArrowRight className="w-3 h-3" />}
          >
            Advance
          </Button>
        )}
        {!canAdvance && (
          <div className="flex items-center gap-1 text-xs font-mono text-emerald">
            <span>Closed</span>
            <ChevronRight className="w-3 h-3" />
          </div>
        )}
      </div>
    </Card>
  )
}
