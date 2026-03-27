import type { AIInsight } from '@/types'
import { Button } from '@/components/ui'
import { AlertTriangle, TrendingUp, Lightbulb, Route, X } from 'lucide-react'

const INSIGHT_ICONS = {
  alert: AlertTriangle,
  prediction: TrendingUp,
  recommendation: Lightbulb,
  optimization: Route,
}

const INSIGHT_COLORS: Record<AIInsight['type'], string> = {
  alert: 'border-rose/30 bg-rose-dim',
  prediction: 'border-signal/30 bg-signal-dim',
  recommendation: 'border-gold/30 bg-gold-dim',
  optimization: 'border-emerald/20 bg-emerald-dim',
}

const ICON_COLORS: Record<AIInsight['type'], string> = {
  alert: 'text-rose',
  prediction: 'text-signal',
  recommendation: 'text-gold',
  optimization: 'text-emerald',
}

const PRIORITY_LABEL: Record<AIInsight['priority'], string> = {
  critical: 'text-rose',
  high: 'text-amber',
  medium: 'text-gold',
  low: 'text-ink-muted',
}

interface InsightAlertProps {
  insight: AIInsight
  onDismiss: () => void
  onAction?: () => void
}

export function InsightAlert({ insight, onDismiss, onAction }: InsightAlertProps) {
  const Icon = INSIGHT_ICONS[insight.type]
  const colorClass = INSIGHT_COLORS[insight.type]
  const iconColor = ICON_COLORS[insight.type]

  return (
    <div
      className={`flex flex-col gap-3 p-4 rounded-xl border animate-slide-up ${colorClass}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
          <div>
            <p className={`text-[10px] font-mono uppercase tracking-widest ${PRIORITY_LABEL[insight.priority]} mb-1`}>
              {insight.type} · {insight.priority}
            </p>
            <h4 className="font-display font-700 text-sm uppercase tracking-wide text-ink-primary leading-tight">
              {insight.title}
            </h4>
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="text-ink-muted hover:text-ink-secondary shrink-0 p-0.5"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-xs font-body text-ink-secondary leading-relaxed pl-6">
        {insight.description}
      </p>

      {insight.affectedAccounts.length > 0 && (
        <div className="flex flex-wrap gap-1 pl-6">
          {insight.affectedAccounts.map((acc) => (
            <span
              key={acc}
              className="text-[10px] font-mono text-ink-muted bg-canvas-base/40 px-2 py-0.5 rounded-full border border-edge"
            >
              {acc}
            </span>
          ))}
        </div>
      )}

      {insight.actionLabel && onAction && (
        <div className="pl-6">
          <Button size="sm" variant="ghost" onClick={onAction} className={iconColor}>
            {insight.actionLabel} →
          </Button>
        </div>
      )}
    </div>
  )
}
