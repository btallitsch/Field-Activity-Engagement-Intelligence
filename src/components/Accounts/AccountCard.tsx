import type { Account } from '@/types'
import { Card, RiskBar, Button } from '@/components/ui'
import { getRelativeTime } from '@/utils/dateUtils'
import { Phone, Mail, MapPin, Activity } from 'lucide-react'

const STATUS_STYLES: Record<Account['status'], string> = {
  active: 'text-emerald border-emerald/30 bg-emerald-dim',
  at_risk: 'text-amber border-amber/30 bg-amber-dim',
  churned: 'text-rose border-rose/30 bg-rose-dim',
  prospect: 'text-signal border-signal/30 bg-signal-dim',
}

const STATUS_LABELS: Record<Account['status'], string> = {
  active: 'Active',
  at_risk: 'At Risk',
  churned: 'Churned',
  prospect: 'Prospect',
}

interface AccountCardProps {
  account: Account
  onSelect: () => void
  onLogVisit: () => void
}

export function AccountCard({ account, onSelect, onLogVisit }: AccountCardProps) {
  return (
    <Card hover className="flex flex-col gap-4 animate-fade-in" onClick={onSelect}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display font-700 text-base uppercase tracking-wide text-ink-primary">
            {account.name}
          </h3>
          <p className="text-xs font-mono text-ink-muted mt-0.5">{account.industry}</p>
        </div>
        <span
          className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider shrink-0 ${STATUS_STYLES[account.status]}`}
        >
          {STATUS_LABELS[account.status]}
        </span>
      </div>

      {/* Risk + Conversion */}
      <div className="space-y-2">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-[10px] font-mono text-ink-muted uppercase tracking-wider">Risk Score</span>
          </div>
          <RiskBar score={account.riskScore} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono text-ink-muted uppercase tracking-wider">
            Conversion Prob.
          </span>
          <span
            className={`text-xs font-mono font-600 ${
              account.conversionProbability >= 70
                ? 'text-emerald'
                : account.conversionProbability >= 40
                  ? 'text-gold'
                  : 'text-rose'
            }`}
          >
            {account.conversionProbability}%
          </span>
        </div>
      </div>

      {/* Contact info */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-body text-ink-secondary">
          <Activity className="w-3.5 h-3.5 text-ink-muted" />
          {account.contactName}
          {account.annualValue && (
            <span className="ml-auto text-[11px] font-mono text-emerald">
              ${(account.annualValue / 1000).toFixed(0)}K ARR
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs font-body text-ink-muted">
          <Mail className="w-3.5 h-3.5" />
          <span className="truncate">{account.contactEmail}</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-body text-ink-muted">
          <Phone className="w-3.5 h-3.5" />
          {account.phone}
        </div>
        <div className="flex items-center gap-2 text-xs font-body text-ink-muted">
          <MapPin className="w-3.5 h-3.5" />
          <span className="truncate">{account.address}</span>
        </div>
      </div>

      {/* Visit meta */}
      <div className="flex items-center justify-between text-[11px] font-mono border-t border-edge pt-3">
        <span className="text-ink-muted">
          {account.totalVisits} visit{account.totalVisits !== 1 ? 's' : ''}
        </span>
        <span className="text-ink-ghost">
          {account.lastVisitDate ? `Last: ${getRelativeTime(account.lastVisitDate)}` : 'No visits yet'}
        </span>
      </div>

      {/* Actions */}
      <div
        className="flex items-center justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <Button size="sm" variant="ghost" onClick={onSelect}>
          View Details
        </Button>
        <Button size="sm" variant="primary" onClick={onLogVisit}>
          + Log Visit
        </Button>
      </div>
    </Card>
  )
}
