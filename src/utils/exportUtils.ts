import type { Visit, Account } from '@/types'
import { formatDate } from '@/utils/dateUtils'

export function exportVisitsToCSV(visits: Visit[]): void {
  const headers = [
    'ID',
    'Account',
    'Contact',
    'Address',
    'Status',
    'Workflow',
    'Priority',
    'Scheduled',
    'Completed',
    'Follow-Up Date',
    'Duration (min)',
    'Notes',
    'Outcome',
    'Tags',
  ]

  const rows = visits.map((v) => [
    v.id,
    v.accountName,
    v.contactName,
    v.address,
    v.status,
    v.workflowType,
    v.priority,
    v.scheduledAt ? formatDate(v.scheduledAt) : '',
    v.completedAt ? formatDate(v.completedAt) : '',
    v.followUpDate ? formatDate(v.followUpDate) : '',
    v.duration ?? '',
    `"${v.notes.replace(/"/g, '""')}"`,
    v.outcome ?? '',
    v.tags.join('; '),
  ])

  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
  downloadFile(csv, 'faei-visits.csv', 'text/csv')
}

export function exportAccountsToCSV(accounts: Account[]): void {
  const headers = [
    'ID',
    'Name',
    'Industry',
    'Contact',
    'Email',
    'Phone',
    'Status',
    'Risk Score',
    'Conversion %',
    'Total Visits',
    'Last Visit',
    'Annual Value',
  ]

  const rows = accounts.map((a) => [
    a.id,
    a.name,
    a.industry,
    a.contactName,
    a.contactEmail,
    a.phone,
    a.status,
    a.riskScore,
    a.conversionProbability,
    a.totalVisits,
    a.lastVisitDate ? formatDate(a.lastVisitDate) : '',
    a.annualValue ?? '',
  ])

  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
  downloadFile(csv, 'faei-accounts.csv', 'text/csv')
}

export function exportReportToText(content: string): void {
  downloadFile(content, `faei-report-${new Date().toISOString().split('T')[0]}.txt`, 'text/plain')
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
