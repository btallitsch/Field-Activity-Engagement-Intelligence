import type { VisitStatus, Priority } from '@/types'
import { STATUS_BG, STATUS_LABELS, PRIORITY_COLORS } from '@/utils/dataUtils'
import { Loader2 } from 'lucide-react'

// ─── StatusBadge ──────────────────────────────────────────────────────────────

export function StatusBadge({ status }: { status: VisitStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono font-500 tracking-wider uppercase ${STATUS_BG[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}

// ─── PriorityDot ──────────────────────────────────────────────────────────────

export function PriorityDot({ priority }: { priority: Priority }) {
  const dotColors: Record<Priority, string> = {
    low: 'bg-ink-muted',
    medium: 'bg-gold',
    high: 'bg-amber',
    critical: 'bg-rose animate-pulse',
  }
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${dotColors[priority]} ${PRIORITY_COLORS[priority]}`}
      title={`Priority: ${priority}`}
    />
  )
}

// ─── Card ─────────────────────────────────────────────────────────────────────

interface CardProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
  hover?: boolean
}

export function Card({ children, className = '', style, onClick, hover }: CardProps) {
  return (
    <div
      onClick={onClick}
      style={style}
      className={`bg-canvas-elevated border border-edge rounded-xl p-4 ${hover ? 'hover:border-signal/30 hover:bg-canvas-overlay cursor-pointer transition-all duration-150' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

// ─── Button ───────────────────────────────────────────────────────────────────

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps {
  children: React.ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  className?: string
  type?: 'button' | 'submit'
  icon?: React.ReactNode
}

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-signal text-canvas-base hover:bg-signal-glow border-transparent font-semibold',
  secondary:
    'bg-canvas-elevated text-ink-primary border-edge hover:border-signal/40 hover:text-signal',
  ghost: 'bg-transparent text-ink-secondary border-transparent hover:text-ink-primary hover:bg-canvas-elevated',
  danger: 'bg-rose-dim text-rose border-rose/30 hover:bg-rose hover:text-canvas-base',
}

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'text-xs px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2 gap-2',
  lg: 'text-sm px-5 py-2.5 gap-2',
}

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  onClick,
  disabled,
  loading,
  className = '',
  type = 'button',
  icon,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-lg border font-body font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${BUTTON_STYLES[variant]} ${BUTTON_SIZES[size]} ${className}`}
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : icon}
      {children}
    </button>
  )
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

interface KPICardProps {
  label: string
  value: string | number
  delta?: number
  deltaLabel?: string
  trend: 'up' | 'down' | 'neutral'
  unit?: string
  icon?: React.ReactNode
}

export function KPICard({ label, value, delta, deltaLabel, trend, unit, icon }: KPICardProps) {
  const trendColor =
    trend === 'up' ? 'text-emerald' : trend === 'down' ? 'text-rose' : 'text-ink-muted'
  const trendBg =
    trend === 'up' ? 'bg-emerald-dim' : trend === 'down' ? 'bg-rose-dim' : 'bg-canvas-overlay'

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <p className="text-xs font-mono text-ink-muted tracking-widest uppercase">{label}</p>
        {icon && (
          <div className="w-7 h-7 rounded-lg bg-canvas-overlay flex items-center justify-center text-ink-secondary">
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-end gap-2">
        <span className="text-3xl font-display font-700 text-ink-primary leading-none">
          {value}
          {unit && <span className="text-lg font-500 text-ink-secondary ml-0.5">{unit}</span>}
        </span>
      </div>
      {(delta !== undefined || deltaLabel) && (
        <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-mono w-fit ${trendBg} ${trendColor}`}>
          {delta !== undefined && (
            <span>
              {delta > 0 ? '+' : ''}
              {delta}
            </span>
          )}
          {deltaLabel && <span className="opacity-75">{deltaLabel}</span>}
        </div>
      )}
    </Card>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

interface EmptyStateProps {
  icon: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-canvas-elevated border border-edge flex items-center justify-center text-ink-muted">
        {icon}
      </div>
      <div>
        <p className="font-display font-600 text-ink-primary text-lg uppercase tracking-wide">
          {title}
        </p>
        <p className="text-sm font-body text-ink-secondary mt-1 max-w-xs">{description}</p>
      </div>
      {action}
    </div>
  )
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-ink-secondary">
      <Loader2 className="w-5 h-5 animate-spin text-signal" />
      {label && <span className="text-sm font-mono tracking-wider">{label}</span>}
    </div>
  )
}

// ─── SectionHeader ────────────────────────────────────────────────────────────

export function SectionHeader({
  title,
  action,
}: {
  title: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="font-display font-700 text-sm tracking-widest uppercase text-ink-secondary">
        {title}
      </h2>
      {action}
    </div>
  )
}

// ─── RiskBar ──────────────────────────────────────────────────────────────────

export function RiskBar({ score }: { score: number }) {
  const color =
    score > 70 ? 'bg-rose' : score > 40 ? 'bg-amber' : 'bg-emerald'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-canvas-overlay rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-xs font-mono text-ink-secondary w-6 text-right">{score}</span>
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  wide?: boolean
}

export function Modal({ open, onClose, title, children, wide }: ModalProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-canvas-base/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative bg-canvas-elevated border border-edge rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-slide-up ${wide ? 'w-full max-w-2xl' : 'w-full max-w-lg'}`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-edge shrink-0">
          <h2 className="font-display font-700 text-base tracking-widest uppercase text-ink-primary">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-ink-muted hover:text-ink-primary transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-5">{children}</div>
      </div>
    </div>
  )
}

// ─── Input ────────────────────────────────────────────────────────────────────

interface InputProps {
  label?: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  required?: boolean
  className?: string
}

export function Input({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required,
  className = '',
}: InputProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-[11px] font-mono text-ink-muted uppercase tracking-widest">
          {label}
          {required && <span className="text-rose ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="bg-canvas-surface border border-edge rounded-lg px-3 py-2 text-sm font-body text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-signal/50 focus:ring-1 focus:ring-signal/20 transition-colors"
      />
    </div>
  )
}

// ─── Select ───────────────────────────────────────────────────────────────────

interface SelectProps {
  label?: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  required?: boolean
  className?: string
}

export function Select({ label, value, onChange, options, required, className = '' }: SelectProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-[11px] font-mono text-ink-muted uppercase tracking-widest">
          {label}
          {required && <span className="text-rose ml-1">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="bg-canvas-surface border border-edge rounded-lg px-3 py-2 text-sm font-body text-ink-primary focus:outline-none focus:border-signal/50 focus:ring-1 focus:ring-signal/20 transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}

// ─── Textarea ─────────────────────────────────────────────────────────────────

interface TextareaProps {
  label?: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
  className?: string
}

export function Textarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  className = '',
}: TextareaProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-[11px] font-mono text-ink-muted uppercase tracking-widest">
          {label}
        </label>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="bg-canvas-surface border border-edge rounded-lg px-3 py-2 text-sm font-body text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-signal/50 focus:ring-1 focus:ring-signal/20 transition-colors resize-none"
      />
    </div>
  )
}
