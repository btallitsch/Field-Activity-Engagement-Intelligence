import type { Visit, Account, AIInsight, NewVisit, NewAccount } from '@/types'
import {
  generateSeedVisits,
  generateSeedAccounts,
  generateSeedInsights,
} from '@/utils/dataUtils'

const KEYS = {
  VISITS: 'faei_visits',
  ACCOUNTS: 'faei_accounts',
  INSIGHTS: 'faei_insights',
  SEEDED: 'faei_seeded',
} as const

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJSON<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

// ─── Seeding ──────────────────────────────────────────────────────────────────

export function ensureSeeded(): void {
  if (localStorage.getItem(KEYS.SEEDED)) return
  writeJSON(KEYS.VISITS, generateSeedVisits())
  writeJSON(KEYS.ACCOUNTS, generateSeedAccounts())
  writeJSON(KEYS.INSIGHTS, generateSeedInsights())
  localStorage.setItem(KEYS.SEEDED, '1')
}

export function resetToSeedData(): void {
  localStorage.removeItem(KEYS.SEEDED)
  ensureSeeded()
}

// ─── Visits ───────────────────────────────────────────────────────────────────

export function getVisits(): Visit[] {
  return readJSON<Visit[]>(KEYS.VISITS, [])
}

export function addVisit(data: NewVisit): Visit {
  const visits = getVisits()
  const now = new Date().toISOString()
  const visit: Visit = { ...data, id: generateId('vis'), createdAt: now, updatedAt: now }
  writeJSON(KEYS.VISITS, [...visits, visit])
  updateAccountAfterVisit(data.accountId)
  return visit
}

export function updateVisit(id: string, changes: Partial<Visit>): Visit | null {
  const visits = getVisits()
  const idx = visits.findIndex((v) => v.id === id)
  if (idx === -1) return null
  const updated = { ...visits[idx], ...changes, updatedAt: new Date().toISOString() }
  visits[idx] = updated
  writeJSON(KEYS.VISITS, visits)
  return updated
}

export function deleteVisit(id: string): void {
  writeJSON(
    KEYS.VISITS,
    getVisits().filter((v) => v.id !== id),
  )
}

// ─── Accounts ─────────────────────────────────────────────────────────────────

export function getAccounts(): Account[] {
  return readJSON<Account[]>(KEYS.ACCOUNTS, [])
}

export function addAccount(data: NewAccount): Account {
  const accounts = getAccounts()
  const account: Account = {
    ...data,
    id: generateId('acc'),
    totalVisits: 0,
    createdAt: new Date().toISOString(),
  }
  writeJSON(KEYS.ACCOUNTS, [...accounts, account])
  return account
}

export function updateAccount(id: string, changes: Partial<Account>): Account | null {
  const accounts = getAccounts()
  const idx = accounts.findIndex((a) => a.id === id)
  if (idx === -1) return null
  accounts[idx] = { ...accounts[idx], ...changes }
  writeJSON(KEYS.ACCOUNTS, accounts)
  return accounts[idx]
}

function updateAccountAfterVisit(accountId: string): void {
  const visits = getVisits()
  const accountVisits = visits.filter((v) => v.accountId === accountId)
  const latestVisit = accountVisits.sort(
    (a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime(),
  )[0]

  updateAccount(accountId, {
    totalVisits: accountVisits.length,
    lastVisitDate: latestVisit?.scheduledAt,
  })
}

// ─── Insights ─────────────────────────────────────────────────────────────────

export function getInsights(): AIInsight[] {
  return readJSON<AIInsight[]>(KEYS.INSIGHTS, [])
}

export function saveInsights(insights: AIInsight[]): void {
  writeJSON(KEYS.INSIGHTS, insights)
}

export function dismissInsight(id: string): void {
  const insights = getInsights().map((i) => (i.id === id ? { ...i, dismissed: true } : i))
  writeJSON(KEYS.INSIGHTS, insights)
}

export function addInsights(newInsights: AIInsight[]): void {
  const existing = getInsights()
  writeJSON(KEYS.INSIGHTS, [...newInsights, ...existing])
}
