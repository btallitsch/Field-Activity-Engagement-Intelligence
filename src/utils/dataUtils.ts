import type {
  Visit,
  Account,
  AIInsight,
  VisitStatus,
  WorkflowType,
  Priority,
  KPI,
  DailyActivity,
  WorkflowConfig,
} from '@/types'
import { getLast7Days } from '@/utils/dateUtils'

// ─── Label Maps ───────────────────────────────────────────────────────────────

export const STATUS_LABELS: Record<VisitStatus, string> = {
  scheduled: 'Scheduled',
  in_progress: 'In Progress',
  completed: 'Completed',
  follow_up_needed: 'Follow-Up',
  closed_won: 'Closed Won',
  closed_lost: 'Closed Lost',
}

export const STATUS_COLORS: Record<VisitStatus, string> = {
  scheduled: '#8b949e',
  in_progress: '#00c8e8',
  completed: '#3fb950',
  follow_up_needed: '#e3b341',
  closed_won: '#3fb950',
  closed_lost: '#f85149',
}

export const STATUS_BG: Record<VisitStatus, string> = {
  scheduled: 'bg-ink-muted/20 text-ink-secondary border-edge',
  in_progress: 'bg-signal-dim text-signal border-signal/30',
  completed: 'bg-emerald-dim text-emerald border-emerald/30',
  follow_up_needed: 'bg-gold-dim text-gold border-gold/30',
  closed_won: 'bg-emerald-dim text-emerald border-emerald/30',
  closed_lost: 'bg-rose-dim text-rose border-rose/30',
}

export const WORKFLOW_LABELS: Record<WorkflowType, string> = {
  sales: 'B2B Sales',
  service: 'Field Service',
  healthcare: 'Healthcare',
  real_estate: 'Real Estate',
  compliance: 'Compliance',
  retail: 'Retail',
}

export const WORKFLOW_COLORS: Record<WorkflowType, string> = {
  sales: '#00c8e8',
  service: '#ff9500',
  healthcare: '#3fb950',
  real_estate: '#e3b341',
  compliance: '#a78bfa',
  retail: '#f472b6',
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'text-ink-secondary',
  medium: 'text-gold',
  high: 'text-amber',
  critical: 'text-rose',
}

export const WORKFLOW_CONFIGS: WorkflowConfig[] = [
  {
    id: 'wf-sales',
    type: 'sales',
    name: 'B2B Sales',
    description: 'Enterprise and SMB sales cycle management',
    statusLabels: {
      scheduled: 'Demo Scheduled',
      in_progress: 'Meeting Active',
      completed: 'Meeting Done',
      follow_up_needed: 'Follow-Up Required',
      closed_won: 'Deal Closed',
      closed_lost: 'Lost to Competitor',
    },
    defaultPriority: 'medium',
    color: '#00c8e8',
  },
  {
    id: 'wf-service',
    type: 'service',
    name: 'Field Service',
    description: 'HVAC, plumbing, and trades service calls',
    statusLabels: {
      scheduled: 'Job Scheduled',
      in_progress: 'On-Site',
      completed: 'Job Complete',
      follow_up_needed: 'Parts Needed',
      closed_won: 'Invoice Sent',
      closed_lost: 'Customer Cancelled',
    },
    defaultPriority: 'high',
    color: '#ff9500',
  },
  {
    id: 'wf-healthcare',
    type: 'healthcare',
    name: 'Home Health',
    description: 'Patient home visits and care coordination',
    statusLabels: {
      scheduled: 'Visit Scheduled',
      in_progress: 'With Patient',
      completed: 'Visit Complete',
      follow_up_needed: 'Requires Follow-Up',
      closed_won: 'Care Plan Active',
      closed_lost: 'Patient Discharged',
    },
    defaultPriority: 'high',
    color: '#3fb950',
  },
]

// ─── KPI Calculations ─────────────────────────────────────────────────────────

export function calculateKPIs(visits: Visit[], accounts: Account[]): KPI[] {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - 7)

  const thisWeek = visits.filter((v) => new Date(v.scheduledAt) >= weekStart)
  const lastWeek = visits.filter((v) => {
    const d = new Date(v.scheduledAt)
    const twoWeeksAgo = new Date(now)
    twoWeeksAgo.setDate(now.getDate() - 14)
    return d >= twoWeeksAgo && d < weekStart
  })

  const completedThisWeek = thisWeek.filter(
    (v) => v.status === 'completed' || v.status === 'closed_won',
  ).length
  const completedLastWeek = lastWeek.filter(
    (v) => v.status === 'completed' || v.status === 'closed_won',
  ).length

  const completionRate =
    thisWeek.length > 0 ? Math.round((completedThisWeek / thisWeek.length) * 100) : 0
  const lastRate =
    lastWeek.length > 0 ? Math.round((completedLastWeek / lastWeek.length) * 100) : 0

  const atRisk = accounts.filter((a) => a.status === 'at_risk' || a.riskScore > 60).length
  const followUpsDue = visits.filter((v) => v.status === 'follow_up_needed').length
  const overdue = visits.filter(
    (v) => v.status === 'scheduled' && new Date(v.scheduledAt) < now,
  ).length

  return [
    {
      label: 'Visits This Week',
      value: thisWeek.length,
      delta: thisWeek.length - lastWeek.length,
      deltaLabel: 'vs last week',
      trend: thisWeek.length >= lastWeek.length ? 'up' : 'down',
    },
    {
      label: 'Completion Rate',
      value: completionRate,
      delta: completionRate - lastRate,
      deltaLabel: 'vs last week',
      trend: completionRate >= lastRate ? 'up' : 'down',
      unit: '%',
    },
    {
      label: 'At-Risk Accounts',
      value: atRisk,
      delta: undefined,
      deltaLabel: 'need attention',
      trend: atRisk > 2 ? 'down' : 'neutral',
    },
    {
      label: 'Follow-Ups Due',
      value: followUpsDue + overdue,
      delta: overdue,
      deltaLabel: `${overdue} overdue`,
      trend: followUpsDue + overdue > 3 ? 'down' : 'neutral',
    },
  ]
}

export function getDailyActivity(visits: Visit[]): DailyActivity[] {
  const days = getLast7Days()
  return days.map((day) => {
    const dayVisits = visits.filter((v) => v.scheduledAt.startsWith(day))
    return {
      date: day,
      scheduled: dayVisits.filter((v) => v.status === 'scheduled').length,
      completed: dayVisits.filter(
        (v) => v.status === 'completed' || v.status === 'closed_won',
      ).length,
      followUp: dayVisits.filter((v) => v.status === 'follow_up_needed').length,
    }
  })
}

export function getStatusDistribution(
  visits: Visit[],
): { name: string; value: number; color: string }[] {
  const counts: Partial<Record<VisitStatus, number>> = {}
  for (const v of visits) {
    counts[v.status] = (counts[v.status] ?? 0) + 1
  }
  return Object.entries(counts)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      name: STATUS_LABELS[status as VisitStatus],
      value: count,
      color: STATUS_COLORS[status as VisitStatus],
    }))
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

function daysFromNow(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString()
}

export function generateSeedAccounts(): Account[] {
  return [
    {
      id: 'acc-001',
      name: 'Apex HVAC Solutions',
      industry: 'Field Service',
      address: '1400 Industrial Pkwy, Oakland, CA 94601',
      contactName: 'Mike Torres',
      contactEmail: 'mtorres@apexhvac.com',
      phone: '(510) 555-0142',
      riskScore: 25,
      conversionProbability: 82,
      lastVisitDate: daysAgo(3),
      totalVisits: 8,
      status: 'active',
      annualValue: 48000,
      notes: 'Recurring maintenance contract. Expanding to 3 new locations next quarter.',
      createdAt: daysAgo(120),
    },
    {
      id: 'acc-002',
      name: 'Meridian Healthcare Partners',
      industry: 'Healthcare',
      address: '890 Medical Center Dr, San Francisco, CA 94110',
      contactName: 'Dr. Sarah Chen',
      contactEmail: 'schen@meridianhealth.org',
      phone: '(415) 555-0291',
      riskScore: 15,
      conversionProbability: 91,
      lastVisitDate: daysAgo(1),
      totalVisits: 12,
      status: 'active',
      annualValue: 120000,
      notes: 'Top account. Pilot expanding to 4 new clinics. Strong champion.',
      createdAt: daysAgo(200),
    },
    {
      id: 'acc-003',
      name: 'Coastal Properties Group',
      industry: 'Real Estate',
      address: '200 Harbor Blvd, Oakland, CA 94612',
      contactName: 'James Whitfield',
      contactEmail: 'jwhitfield@coastalprop.com',
      phone: '(510) 555-0378',
      riskScore: 68,
      conversionProbability: 34,
      lastVisitDate: daysAgo(22),
      totalVisits: 3,
      status: 'at_risk',
      annualValue: 28000,
      notes: 'Engagement cooling. James has been unresponsive to last 2 emails.',
      createdAt: daysAgo(90),
    },
    {
      id: 'acc-004',
      name: 'TechBridge Systems',
      industry: 'B2B Sales',
      address: '3300 Lakeshore Ave, Oakland, CA 94610',
      contactName: 'Priya Nair',
      contactEmail: 'pnair@techbridge.io',
      phone: '(510) 555-0524',
      riskScore: 22,
      conversionProbability: 78,
      lastVisitDate: daysAgo(5),
      totalVisits: 6,
      status: 'active',
      annualValue: 85000,
      notes: 'Deal in final stages. Legal review underway. Close expected Q1.',
      createdAt: daysAgo(150),
    },
    {
      id: 'acc-005',
      name: 'Morrison Building Supply',
      industry: 'B2B Sales',
      address: '750 Commerce Way, Hayward, CA 94541',
      contactName: 'Derek Hayes',
      contactEmail: 'dhayes@morrisonbuild.com',
      phone: '(510) 555-0689',
      riskScore: 74,
      conversionProbability: 29,
      lastVisitDate: daysAgo(31),
      totalVisits: 2,
      status: 'at_risk',
      annualValue: 22000,
      notes: 'Decision delayed twice. Budget concerns flagged by procurement.',
      createdAt: daysAgo(70),
    },
    {
      id: 'acc-006',
      name: 'Sunrise Home Health',
      industry: 'Healthcare',
      address: '450 Park Blvd, San Leandro, CA 94577',
      contactName: 'Linda Okafor',
      contactEmail: 'lokafor@sunrisehh.com',
      phone: '(510) 555-0734',
      riskScore: 18,
      conversionProbability: 88,
      lastVisitDate: daysAgo(2),
      totalVisits: 15,
      status: 'active',
      annualValue: 96000,
      notes: 'Flagship healthcare account. Full care team using platform daily.',
      createdAt: daysAgo(180),
    },
    {
      id: 'acc-007',
      name: 'Pacific Compliance LLC',
      industry: 'Compliance',
      address: '1200 Broadway, Oakland, CA 94612',
      contactName: 'Robert Kim',
      contactEmail: 'rkim@pacificcompliance.com',
      phone: '(510) 555-0855',
      riskScore: 31,
      conversionProbability: 65,
      lastVisitDate: daysAgo(8),
      totalVisits: 5,
      status: 'active',
      annualValue: 36000,
      notes: 'Audit season drives high activity Oct–Mar. Stable relationship.',
      createdAt: daysAgo(110),
    },
    {
      id: 'acc-008',
      name: 'Velocity Retail Corp',
      industry: 'Retail',
      address: '88 Fremont St, San Francisco, CA 94105',
      contactName: 'Amanda Frost',
      contactEmail: 'afrost@velocityretail.com',
      phone: '(415) 555-0922',
      riskScore: 92,
      conversionProbability: 12,
      lastVisitDate: daysAgo(45),
      totalVisits: 1,
      status: 'churned',
      annualValue: 15000,
      notes: 'Went with competitor in January. Re-engage in 6 months.',
      createdAt: daysAgo(60),
    },
  ]
}

export function generateSeedVisits(): Visit[] {
  return [
    {
      id: 'vis-001',
      accountId: 'acc-002',
      accountName: 'Meridian Healthcare Partners',
      contactName: 'Dr. Sarah Chen',
      address: '890 Medical Center Dr, San Francisco, CA',
      status: 'completed',
      workflowType: 'healthcare',
      scheduledAt: daysAgo(1),
      completedAt: daysAgo(1),
      notes:
        'Quarterly review. Discussed expansion to Mission Hill clinic. Patient outcomes data looks excellent.',
      outcome: 'Expansion contract signed for 2 additional clinics.',
      photos: [],
      priority: 'high',
      duration: 65,
      tags: ['expansion', 'quarterly-review'],
      createdAt: daysAgo(7),
      updatedAt: daysAgo(1),
    },
    {
      id: 'vis-002',
      accountId: 'acc-004',
      accountName: 'TechBridge Systems',
      contactName: 'Priya Nair',
      address: '3300 Lakeshore Ave, Oakland, CA',
      status: 'follow_up_needed',
      workflowType: 'sales',
      scheduledAt: daysAgo(3),
      completedAt: daysAgo(3),
      followUpDate: daysFromNow(2),
      notes: 'Final product walkthrough. Legal team reviewing MSA. Good energy.',
      outcome: 'Awaiting legal signoff on contract.',
      photos: [],
      priority: 'critical',
      duration: 90,
      tags: ['legal-review', 'close-imminent'],
      createdAt: daysAgo(10),
      updatedAt: daysAgo(3),
    },
    {
      id: 'vis-003',
      accountId: 'acc-001',
      accountName: 'Apex HVAC Solutions',
      contactName: 'Mike Torres',
      address: '1400 Industrial Pkwy, Oakland, CA',
      status: 'completed',
      workflowType: 'service',
      scheduledAt: daysAgo(3),
      completedAt: daysAgo(3),
      notes: 'Quarterly system inspection. 3 units serviced. All operating within spec.',
      outcome: 'Maintenance complete. Next visit in 90 days.',
      photos: [],
      priority: 'medium',
      duration: 180,
      tags: ['maintenance', 'inspection'],
      createdAt: daysAgo(14),
      updatedAt: daysAgo(3),
    },
    {
      id: 'vis-004',
      accountId: 'acc-007',
      accountName: 'Pacific Compliance LLC',
      contactName: 'Robert Kim',
      address: '1200 Broadway, Oakland, CA',
      status: 'in_progress',
      workflowType: 'compliance',
      scheduledAt: new Date().toISOString(),
      startedAt: new Date().toISOString(),
      notes: 'Annual audit preparation kickoff. Reviewing Q4 documentation.',
      photos: [],
      priority: 'high',
      tags: ['audit', 'q4-review'],
      createdAt: daysAgo(5),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'vis-005',
      accountId: 'acc-006',
      accountName: 'Sunrise Home Health',
      contactName: 'Linda Okafor',
      address: '450 Park Blvd, San Leandro, CA',
      status: 'completed',
      workflowType: 'healthcare',
      scheduledAt: daysAgo(2),
      completedAt: daysAgo(2),
      notes: 'Patient care coordinator training on new triage workflow.',
      outcome: '8 staff trained. Platform adoption at 94%.',
      photos: [],
      priority: 'medium',
      duration: 120,
      tags: ['training', 'onboarding'],
      createdAt: daysAgo(9),
      updatedAt: daysAgo(2),
    },
    {
      id: 'vis-006',
      accountId: 'acc-003',
      accountName: 'Coastal Properties Group',
      contactName: 'James Whitfield',
      address: '200 Harbor Blvd, Oakland, CA',
      status: 'follow_up_needed',
      workflowType: 'real_estate',
      scheduledAt: daysAgo(5),
      completedAt: daysAgo(5),
      followUpDate: daysAgo(1),
      notes: 'Site walkthrough for new commercial listing tools. James seemed distracted.',
      photos: [],
      priority: 'high',
      duration: 45,
      tags: ['at-risk', 'lukewarm'],
      createdAt: daysAgo(12),
      updatedAt: daysAgo(5),
    },
    {
      id: 'vis-007',
      accountId: 'acc-005',
      accountName: 'Morrison Building Supply',
      contactName: 'Derek Hayes',
      address: '750 Commerce Way, Hayward, CA',
      status: 'follow_up_needed',
      workflowType: 'sales',
      scheduledAt: daysAgo(31),
      completedAt: daysAgo(31),
      followUpDate: daysAgo(10),
      notes: 'Budget review meeting. Procurement flagged cost concerns. Competitor comparison requested.',
      photos: [],
      priority: 'high',
      duration: 60,
      tags: ['budget-hold', 'competitive'],
      createdAt: daysAgo(35),
      updatedAt: daysAgo(31),
    },
    {
      id: 'vis-008',
      accountId: 'acc-002',
      accountName: 'Meridian Healthcare Partners',
      contactName: 'Dr. Sarah Chen',
      address: '890 Medical Center Dr, San Francisco, CA',
      status: 'scheduled',
      workflowType: 'healthcare',
      scheduledAt: daysFromNow(3),
      notes: 'Onboarding kickoff for Mission Hill clinic expansion.',
      photos: [],
      priority: 'high',
      tags: ['expansion', 'onboarding'],
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: 'vis-009',
      accountId: 'acc-004',
      accountName: 'TechBridge Systems',
      contactName: 'Priya Nair',
      address: '3300 Lakeshore Ave, Oakland, CA',
      status: 'scheduled',
      workflowType: 'sales',
      scheduledAt: daysFromNow(2),
      notes: 'Contract signing ceremony. CFO and legal team attending.',
      photos: [],
      priority: 'critical',
      tags: ['close', 'executive'],
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: 'vis-010',
      accountId: 'acc-001',
      accountName: 'Apex HVAC Solutions',
      contactName: 'Mike Torres',
      address: '2200 Broadway Ter, Oakland, CA',
      status: 'scheduled',
      workflowType: 'service',
      scheduledAt: daysFromNow(5),
      notes: 'New location install assessment. 12-unit system scope.',
      photos: [],
      priority: 'medium',
      tags: ['new-location', 'assessment'],
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: 'vis-011',
      accountId: 'acc-007',
      accountName: 'Pacific Compliance LLC',
      contactName: 'Robert Kim',
      address: '1200 Broadway, Oakland, CA',
      status: 'completed',
      workflowType: 'compliance',
      scheduledAt: daysAgo(8),
      completedAt: daysAgo(8),
      notes: 'Document collection phase 1. 340 records reviewed. 12 exceptions flagged.',
      outcome: '97.4% compliance rate. Exceptions documented.',
      photos: [],
      priority: 'high',
      duration: 240,
      tags: ['audit', 'phase-1'],
      createdAt: daysAgo(15),
      updatedAt: daysAgo(8),
    },
    {
      id: 'vis-012',
      accountId: 'acc-006',
      accountName: 'Sunrise Home Health',
      contactName: 'Linda Okafor',
      address: '450 Park Blvd, San Leandro, CA',
      status: 'scheduled',
      workflowType: 'healthcare',
      scheduledAt: daysFromNow(1),
      notes: 'Monthly care plan review and outcome metrics session.',
      photos: [],
      priority: 'medium',
      tags: ['monthly-review'],
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
    {
      id: 'vis-013',
      accountId: 'acc-003',
      accountName: 'Coastal Properties Group',
      contactName: 'James Whitfield',
      address: '200 Harbor Blvd, Oakland, CA',
      status: 'scheduled',
      workflowType: 'real_estate',
      scheduledAt: daysFromNow(7),
      notes: 'Re-engagement meeting. Bringing updated pricing and case studies.',
      photos: [],
      priority: 'critical',
      tags: ['re-engagement', 'at-risk'],
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: 'vis-014',
      accountId: 'acc-002',
      accountName: 'Meridian Healthcare Partners',
      contactName: 'Dr. Sarah Chen',
      address: '890 Medical Center Dr, San Francisco, CA',
      status: 'closed_won',
      workflowType: 'healthcare',
      scheduledAt: daysAgo(14),
      completedAt: daysAgo(14),
      notes: 'Annual renewal negotiation. 18-month extension agreed.',
      outcome: '$120K ARR renewed. Upsell to enterprise tier.',
      photos: [],
      priority: 'critical',
      duration: 75,
      tags: ['renewal', 'upsell', 'closed-won'],
      createdAt: daysAgo(21),
      updatedAt: daysAgo(14),
    },
    {
      id: 'vis-015',
      accountId: 'acc-008',
      accountName: 'Velocity Retail Corp',
      contactName: 'Amanda Frost',
      address: '88 Fremont St, San Francisco, CA',
      status: 'closed_lost',
      workflowType: 'retail',
      scheduledAt: daysAgo(45),
      completedAt: daysAgo(45),
      notes: 'Final renewal discussion. Amanda confirmed switching to competitor.',
      outcome: 'Lost to RetailForce. Price and feature gap cited.',
      photos: [],
      priority: 'critical',
      duration: 30,
      tags: ['churn', 'competitor-loss'],
      createdAt: daysAgo(50),
      updatedAt: daysAgo(45),
    },
    {
      id: 'vis-016',
      accountId: 'acc-001',
      accountName: 'Apex HVAC Solutions',
      contactName: 'Mike Torres',
      address: '1400 Industrial Pkwy, Oakland, CA',
      status: 'completed',
      workflowType: 'service',
      scheduledAt: daysAgo(6),
      completedAt: daysAgo(6),
      notes: 'Emergency repair call. Compressor failure on unit 4. Resolved same day.',
      outcome: 'Repair complete. Warranty claim filed.',
      photos: [],
      priority: 'critical',
      duration: 210,
      tags: ['emergency', 'repair'],
      createdAt: daysAgo(6),
      updatedAt: daysAgo(6),
    },
    {
      id: 'vis-017',
      accountId: 'acc-006',
      accountName: 'Sunrise Home Health',
      contactName: 'Linda Okafor',
      address: '450 Park Blvd, San Leandro, CA',
      status: 'completed',
      workflowType: 'healthcare',
      scheduledAt: daysAgo(4),
      completedAt: daysAgo(4),
      notes: 'Intake process review. New patient onboarding reduced from 45 to 18 minutes.',
      outcome: 'Workflow optimized. Case coordinator capacity +30%.',
      photos: [],
      priority: 'medium',
      duration: 90,
      tags: ['process-improvement', 'efficiency'],
      createdAt: daysAgo(10),
      updatedAt: daysAgo(4),
    },
  ]
}

export function generateSeedInsights(): AIInsight[] {
  return [
    {
      id: 'ins-001',
      type: 'alert',
      title: '3 Follow-Ups Overdue — Route Optimization Available',
      description:
        'Morrison Building Supply, Coastal Properties Group, and Velocity Retail have overdue follow-ups. These accounts are clustered in the East Bay. One optimized route covers all 3 within 2 hours.',
      priority: 'critical',
      affectedAccounts: ['Morrison Building Supply', 'Coastal Properties Group'],
      actionLabel: 'View Route',
      generatedAt: new Date().toISOString(),
      dismissed: false,
    },
    {
      id: 'ins-002',
      type: 'prediction',
      title: 'TechBridge Systems: 78% Close Probability This Week',
      description:
        'Pattern analysis of 6 visits shows accelerating engagement velocity (+40% meeting duration trend). Contract is in legal review. Recommend executive touchpoint before Friday to maintain momentum.',
      priority: 'high',
      affectedAccounts: ['TechBridge Systems'],
      actionLabel: 'View Account',
      generatedAt: new Date().toISOString(),
      dismissed: false,
    },
    {
      id: 'ins-003',
      type: 'alert',
      title: 'Coastal Properties: At-Risk Flag — 22 Days No Engagement',
      description:
        "James Whitfield has not responded to 2 emails since last visit. Sentiment analysis of visit notes shows declining enthusiasm. Recommend C-level touchpoint or competitor comparison document.",
      priority: 'high',
      affectedAccounts: ['Coastal Properties Group'],
      actionLabel: 'Draft Outreach',
      generatedAt: new Date().toISOString(),
      dismissed: false,
    },
    {
      id: 'ins-004',
      type: 'optimization',
      title: 'Healthcare Visits: Tuesday AM Is Your Highest-Impact Window',
      description:
        'Analysis of 27 healthcare visits shows 68% higher outcome quality and 22% shorter meeting duration when visits occur Tuesday 9am–12pm. Consider shifting 4 upcoming healthcare appointments.',
      priority: 'medium',
      affectedAccounts: ['Meridian Healthcare Partners', 'Sunrise Home Health'],
      actionLabel: 'Reschedule',
      generatedAt: new Date().toISOString(),
      dismissed: false,
    },
    {
      id: 'ins-005',
      type: 'recommendation',
      title: 'Apex HVAC: Expansion Signal Detected',
      description:
        'Mike Torres mentioned "3 new locations" in last visit notes. Recommend sending a multi-site service contract proposal within 48 hours while decision is fresh.',
      priority: 'medium',
      affectedAccounts: ['Apex HVAC Solutions'],
      actionLabel: 'Create Proposal',
      generatedAt: new Date().toISOString(),
      dismissed: false,
    },
  ]
}
