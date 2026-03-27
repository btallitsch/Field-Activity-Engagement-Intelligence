// ─── Visit Domain ────────────────────────────────────────────────────────────

export type VisitStatus =
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'follow_up_needed'
  | 'closed_won'
  | 'closed_lost'

export type WorkflowType =
  | 'sales'
  | 'service'
  | 'healthcare'
  | 'real_estate'
  | 'compliance'
  | 'retail'

export type Priority = 'low' | 'medium' | 'high' | 'critical'

export interface Visit {
  id: string
  accountId: string
  accountName: string
  contactName: string
  address: string
  coordinates?: { lat: number; lng: number }
  status: VisitStatus
  workflowType: WorkflowType
  scheduledAt: string
  startedAt?: string
  completedAt?: string
  followUpDate?: string
  notes: string
  outcome?: string
  photos: string[]
  priority: Priority
  duration?: number
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type NewVisit = Omit<Visit, 'id' | 'createdAt' | 'updatedAt'>

// ─── Account Domain ───────────────────────────────────────────────────────────

export type AccountStatus = 'active' | 'at_risk' | 'churned' | 'prospect'

export interface Account {
  id: string
  name: string
  industry: string
  address: string
  contactName: string
  contactEmail: string
  phone: string
  riskScore: number
  conversionProbability: number
  lastVisitDate?: string
  totalVisits: number
  status: AccountStatus
  annualValue?: number
  notes: string
  createdAt: string
}

export type NewAccount = Omit<Account, 'id' | 'createdAt' | 'totalVisits'>

// ─── AI Intelligence Domain ───────────────────────────────────────────────────

export type InsightType = 'alert' | 'recommendation' | 'prediction' | 'optimization'

export interface AIInsight {
  id: string
  type: InsightType
  title: string
  description: string
  priority: Priority
  affectedAccounts: string[]
  actionLabel?: string
  generatedAt: string
  dismissed: boolean
}

export interface ConversionScore {
  accountId: string
  accountName: string
  score: number
  trend: 'up' | 'down' | 'stable'
  reasoning: string
  suggestedNextAction: string
  optimalNextVisitDays: number
}

export interface WeeklyReport {
  id: string
  weekOf: string
  totalVisits: number
  completedVisits: number
  closedWon: number
  closedLost: number
  followUpsCreated: number
  atRiskAccounts: number
  topPerformingAccounts: string[]
  summary: string
  recommendations: string[]
  generatedAt: string
}

// ─── Settings / Workflow ──────────────────────────────────────────────────────

export interface WorkflowConfig {
  id: string
  type: WorkflowType
  name: string
  description: string
  statusLabels: Record<VisitStatus, string>
  defaultPriority: Priority
  color: string
}

// ─── KPI / Analytics ─────────────────────────────────────────────────────────

export interface KPI {
  label: string
  value: string | number
  delta?: number
  deltaLabel?: string
  trend: 'up' | 'down' | 'neutral'
  unit?: string
}

export interface DailyActivity {
  date: string
  scheduled: number
  completed: number
  followUp: number
}

// ─── Filter State ─────────────────────────────────────────────────────────────

export interface VisitFilters {
  status: VisitStatus | 'all'
  workflowType: WorkflowType | 'all'
  priority: Priority | 'all'
  accountId: string | 'all'
  dateFrom: string
  dateTo: string
  search: string
}
