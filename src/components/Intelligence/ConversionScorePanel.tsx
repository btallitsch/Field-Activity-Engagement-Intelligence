import type { ConversionScore } from '@/types'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface ConversionScorePanelProps {
  scores: ConversionScore[]
}

export function ConversionScorePanel({ scores }: ConversionScorePanelProps) {
  if (!scores.length) return null

  const sorted = [...scores].sort((a, b) => b.score - a.score)

  return (
    <div className="space-y-3">
      {sorted.map((s) => {
        const color =
          s.score >= 70 ? 'text-emerald bg-emerald-dim border-emerald/20'
            : s.score >= 40 ? 'text-gold bg-gold-dim border-gold/20'
            : 'text-rose bg-rose-dim border-rose/20'

        const barColor = s.score >= 70 ? 'bg-emerald' : s.score >= 40 ? 'bg-gold' : 'bg-rose'

        const TrendIcon = s.trend === 'up' ? TrendingUp : s.trend === 'down' ? TrendingDown : Minus
        const trendColor = s.trend === 'up' ? 'text-emerald' : s.trend === 'down' ? 'text-rose' : 'text-ink-muted'

        return (
          <div key={s.accountId} className={`p-3 rounded-xl border ${color}`}>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex-1 min-w-0">
                <h4 className="font-display font-700 text-sm uppercase tracking-wide text-ink-primary">
                  {s.accountName}
                </h4>
                <p className="text-[11px] font-body text-ink-muted mt-0.5 leading-snug">
                  {s.reasoning}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <TrendIcon className={`w-3.5 h-3.5 ${trendColor}`} />
                <span className="text-xl font-display font-800 leading-none">{s.score}%</span>
              </div>
            </div>

            {/* Score bar */}
            <div className="h-1 bg-canvas-base/40 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all ${barColor}`}
                style={{ width: `${s.score}%` }}
              />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-[11px] font-mono text-ink-muted">
                → {s.suggestedNextAction}
              </p>
              <span className="text-[10px] font-mono text-ink-ghost">
                Visit in {s.optimalNextVisitDays}d
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
