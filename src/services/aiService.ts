import type { Visit, Account, AIInsight, ConversionScore, WeeklyReport } from '@/types'
import { STATUS_LABELS, WORKFLOW_LABELS } from '@/utils/dataUtils'
import { formatDate } from '@/utils/dateUtils'

const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-20250514'

function getApiKey(): string {
  return import.meta.env.VITE_ANTHROPIC_API_KEY ?? ''
}

async function callClaude(systemPrompt: string, userMessage: string): Promise<string> {
  const apiKey = getApiKey()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'anthropic-version': '2023-06-01',
    'anthropic-dangerous-direct-browser-access': 'true',
  }

  if (apiKey) {
    headers['x-api-key'] = apiKey
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Claude API error ${response.status}: ${err}`)
  }

  const data = (await response.json()) as {
    content: Array<{ type: string; text?: string }>
  }
  return data.content.filter((b) => b.type === 'text').map((b) => b.text ?? '').join('')
}

// ─── Insight Generation ───────────────────────────────────────────────────────

function summarizeVisits(visits: Visit[]): string {
  return visits
    .slice(0, 20)
    .map(
      (v) =>
        `- [${STATUS_LABELS[v.status]}] ${v.accountName} | ${WORKFLOW_LABELS[v.workflowType]} | ${formatDate(v.scheduledAt)} | Priority: ${v.priority} | Notes: "${v.notes.slice(0, 80)}"`,
    )
    .join('\n')
}

function summarizeAccounts(accounts: Account[]): string {
  return accounts
    .map(
      (a) =>
        `- ${a.name} (${a.industry}) | Status: ${a.status} | Risk: ${a.riskScore}/100 | Conv%: ${a.conversionProbability}% | Visits: ${a.totalVisits} | Last visit: ${a.lastVisitDate ? formatDate(a.lastVisitDate) : 'never'}`,
    )
    .join('\n')
}

export async function generateAIInsights(
  visits: Visit[],
  accounts: Account[],
): Promise<AIInsight[]> {
  const system = `You are a field sales and operations intelligence analyst. Analyze visit and account data to generate 3 high-value, actionable insights. Focus on: at-risk accounts, conversion opportunities, scheduling patterns, and revenue risk.

Respond ONLY with a valid JSON array. No markdown, no preamble. Each insight object must have exactly these fields:
{
  "type": "alert" | "recommendation" | "prediction" | "optimization",
  "title": "concise title under 60 chars",
  "description": "2-3 sentence actionable description with specific data points",
  "priority": "critical" | "high" | "medium" | "low",
  "affectedAccounts": ["account name"],
  "actionLabel": "short CTA label"
}`

  const user = `RECENT VISITS:\n${summarizeVisits(visits)}\n\nACCOUNT OVERVIEW:\n${summarizeAccounts(accounts)}\n\nGenerate 3 targeted intelligence insights.`

  const raw = await callClaude(system, user)
  const clean = raw.replace(/```json|```/g, '').trim()

  const parsed = JSON.parse(clean) as Array<{
    type: AIInsight['type']
    title: string
    description: string
    priority: AIInsight['priority']
    affectedAccounts: string[]
    actionLabel: string
  }>

  return parsed.map((item, idx) => ({
    id: `ai-${Date.now()}-${idx}`,
    type: item.type,
    title: item.title,
    description: item.description,
    priority: item.priority,
    affectedAccounts: item.affectedAccounts ?? [],
    actionLabel: item.actionLabel,
    generatedAt: new Date().toISOString(),
    dismissed: false,
  }))
}

// ─── Conversion Score Prediction ──────────────────────────────────────────────

export async function predictConversionScores(
  accounts: Account[],
  visits: Visit[],
): Promise<ConversionScore[]> {
  const system = `You are a B2B sales conversion analyst. Assess each account's close probability based on visit cadence, notes sentiment, status progression, and engagement patterns.

Respond ONLY with a valid JSON array. No markdown. Each object:
{
  "accountId": "string",
  "accountName": "string",
  "score": number (0-100),
  "trend": "up" | "down" | "stable",
  "reasoning": "1 sentence with key factor",
  "suggestedNextAction": "specific action under 80 chars",
  "optimalNextVisitDays": number
}`

  const user = accounts
    .filter((a) => a.status !== 'churned')
    .map((a) => {
      const accountVisits = visits.filter((v) => v.accountId === a.id).slice(0, 5)
      return `ACCOUNT: ${a.name} (${a.id}) | Industry: ${a.industry} | Risk: ${a.riskScore} | Current conv%: ${a.conversionProbability}
VISITS: ${accountVisits.map((v) => `[${v.status}] ${formatDate(v.scheduledAt)}: ${v.notes.slice(0, 60)}`).join(' | ')}`
    })
    .join('\n\n')

  const raw = await callClaude(system, `Assess conversion probability:\n\n${user}`)
  const clean = raw.replace(/```json|```/g, '').trim()
  return JSON.parse(clean) as ConversionScore[]
}

// ─── Weekly Report ────────────────────────────────────────────────────────────

export async function generateWeeklyReport(
  visits: Visit[],
  accounts: Account[],
): Promise<WeeklyReport> {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - 7)

  const weekVisits = visits.filter((v) => new Date(v.scheduledAt) >= weekStart)

  const system = `You are a field operations executive analyst. Write a professional weekly performance report for a field team. Be direct, data-driven, and include specific metrics. Format as clean markdown with sections: ## Executive Summary, ## Performance Highlights, ## At-Risk Accounts, ## Recommendations for Next Week.`

  const stats = {
    total: weekVisits.length,
    completed: weekVisits.filter((v) => v.status === 'completed' || v.status === 'closed_won').length,
    closedWon: weekVisits.filter((v) => v.status === 'closed_won').length,
    closedLost: weekVisits.filter((v) => v.status === 'closed_lost').length,
    followUps: weekVisits.filter((v) => v.status === 'follow_up_needed').length,
    atRisk: accounts.filter((a) => a.riskScore > 60).length,
  }

  const user = `WEEK: ${formatDate(weekStart.toISOString())} – ${formatDate(now.toISOString())}

STATS: ${stats.total} total visits | ${stats.completed} completed | ${stats.closedWon} closed-won | ${stats.closedLost} closed-lost | ${stats.followUps} follow-ups pending | ${stats.atRisk} at-risk accounts

VISIT DETAILS:\n${summarizeVisits(weekVisits)}

ACCOUNTS:\n${summarizeAccounts(accounts)}

Write the weekly report.`

  const summary = await callClaude(system, user)

  return {
    id: `report-${Date.now()}`,
    weekOf: weekStart.toISOString(),
    totalVisits: stats.total,
    completedVisits: stats.completed,
    closedWon: stats.closedWon,
    closedLost: stats.closedLost,
    followUpsCreated: stats.followUps,
    atRiskAccounts: stats.atRisk,
    topPerformingAccounts: accounts
      .filter((a) => a.conversionProbability > 70)
      .map((a) => a.name)
      .slice(0, 3),
    summary,
    recommendations: [],
    generatedAt: new Date().toISOString(),
  }
}
