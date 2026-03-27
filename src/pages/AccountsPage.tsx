import { useState } from 'react'
import { Shell, TopBar } from '@/components/Layout/Shell'
import { AccountCard } from '@/components/Accounts/AccountCard'
import { AccountForm } from '@/components/Accounts/AccountForm'
import { VisitForm } from '@/components/Visits/VisitForm'
import { Modal, Button, EmptyState, RiskBar, SectionHeader } from '@/components/ui'
import { useAccounts } from '@/hooks/useAccounts'
import { useVisits } from '@/hooks/useVisits'
import { exportAccountsToCSV } from '@/utils/exportUtils'
import { formatDate } from '@/utils/dateUtils'
import { StatusBadge } from '@/components/ui'
import type { Account, NewAccount } from '@/types'
import { Users, Plus, Download, Search, X } from 'lucide-react'

export function AccountsPage() {
  const { accounts, create, update } = useAccounts()
  const { visits, create: createVisit } = useVisits()
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editAccount, setEditAccount] = useState<Account | null>(null)
  const [logVisitAccount, setLogVisitAccount] = useState<Account | null>(null)
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null)

  const filtered = accounts.filter(
    (a) =>
      !search ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.contactName.toLowerCase().includes(search.toLowerCase()) ||
      a.industry.toLowerCase().includes(search.toLowerCase()),
  )

  function handleCreate(data: NewAccount) {
    create(data)
    setShowForm(false)
  }

  function handleEdit(data: NewAccount) {
    if (!editAccount) return
    update(editAccount.id, data)
    setEditAccount(null)
  }

  const accountVisits = selectedAccount
    ? visits.filter((v) => v.accountId === selectedAccount.id).sort(
        (a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime(),
      )
    : []

  return (
    <Shell>
      <TopBar
        title="Accounts"
        subtitle={`${accounts.length} accounts · ${accounts.filter((a) => a.status === 'at_risk').length} at risk`}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="w-3.5 h-3.5" />}
              onClick={() => exportAccountsToCSV(filtered)}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setShowForm(true)}
            >
              Add Account
            </Button>
          </>
        }
      />

      {/* Search bar */}
      <div className="flex items-center gap-2 px-6 py-3 border-b border-edge bg-canvas-surface/50">
        <div className="flex items-center gap-2 bg-canvas-elevated border border-edge rounded-lg px-3 py-1.5 w-72">
          <Search className="w-3.5 h-3.5 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search accounts..."
            className="bg-transparent text-sm font-body text-ink-primary placeholder:text-ink-muted outline-none w-full"
          />
          {search && (
            <button onClick={() => setSearch('')}>
              <X className="w-3.5 h-3.5 text-ink-muted" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Account grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Users className="w-6 h-6" />}
              title="No Accounts"
              description="Add your first account to start tracking field visits."
              action={
                <Button variant="primary" icon={<Plus className="w-3.5 h-3.5" />} onClick={() => setShowForm(true)}>
                  Add Account
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onSelect={() => setSelectedAccount(account)}
                  onLogVisit={() => setLogVisitAccount(account)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Account detail */}
        {selectedAccount && (
          <div className="w-96 shrink-0 hidden xl:flex flex-col border-l border-edge bg-canvas-elevated overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-edge">
              <div>
                <h2 className="font-display font-700 text-base uppercase tracking-wide text-ink-primary">
                  {selectedAccount.name}
                </h2>
                <p className="text-xs font-mono text-ink-muted mt-0.5">{selectedAccount.industry}</p>
              </div>
              <button onClick={() => setSelectedAccount(null)} className="text-ink-muted hover:text-ink-primary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              {/* Risk */}
              <div>
                <SectionHeader title="Risk & Conversion" />
                <div className="space-y-3">
                  <div>
                    <p className="text-[11px] font-mono text-ink-muted mb-1">Risk Score</p>
                    <RiskBar score={selectedAccount.riskScore} />
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-[11px] font-mono text-ink-muted">Conversion Probability</p>
                    <span className={`text-sm font-mono font-600 ${selectedAccount.conversionProbability >= 70 ? 'text-emerald' : selectedAccount.conversionProbability >= 40 ? 'text-gold' : 'text-rose'}`}>
                      {selectedAccount.conversionProbability}%
                    </span>
                  </div>
                  {selectedAccount.annualValue && (
                    <div className="flex justify-between items-center">
                      <p className="text-[11px] font-mono text-ink-muted">Annual Value</p>
                      <span className="text-sm font-mono text-emerald font-600">
                        ${selectedAccount.annualValue.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {selectedAccount.notes && (
                <div>
                  <SectionHeader title="Notes" />
                  <p className="text-sm font-body text-ink-secondary leading-relaxed">
                    {selectedAccount.notes}
                  </p>
                </div>
              )}

              {/* Visit history */}
              <div>
                <SectionHeader
                  title={`Visit History (${accountVisits.length})`}
                  action={
                    <Button size="sm" variant="primary" onClick={() => setLogVisitAccount(selectedAccount)}>
                      + Log
                    </Button>
                  }
                />
                {accountVisits.length === 0 ? (
                  <p className="text-xs font-mono text-ink-muted">No visits yet.</p>
                ) : (
                  <div className="space-y-2">
                    {accountVisits.slice(0, 8).map((v) => (
                      <div key={v.id} className="flex items-start gap-2 py-2 border-b border-edge/50 last:border-0">
                        <StatusBadge status={v.status} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-mono text-ink-muted">{formatDate(v.scheduledAt)}</p>
                          <p className="text-xs font-body text-ink-secondary truncate mt-0.5">{v.notes.slice(0, 60)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-4 border-t border-edge flex gap-2">
              <Button variant="secondary" size="sm" className="flex-1" onClick={() => setEditAccount(selectedAccount)}>
                Edit Account
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create Account modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Add Account">
        <AccountForm onSave={handleCreate} onCancel={() => setShowForm(false)} />
      </Modal>

      {/* Edit Account modal */}
      <Modal open={!!editAccount} onClose={() => setEditAccount(null)} title="Edit Account">
        {editAccount && (
          <AccountForm initial={editAccount} onSave={handleEdit} onCancel={() => setEditAccount(null)} />
        )}
      </Modal>

      {/* Log Visit from account */}
      <Modal open={!!logVisitAccount} onClose={() => setLogVisitAccount(null)} title="Log Visit">
        {logVisitAccount && (
          <VisitForm
            initial={{ accountId: logVisitAccount.id, accountName: logVisitAccount.name, contactName: logVisitAccount.contactName, address: logVisitAccount.address }}
            accounts={accounts}
            onSave={(data) => { createVisit(data); setLogVisitAccount(null) }}
            onCancel={() => setLogVisitAccount(null)}
          />
        )}
      </Modal>
    </Shell>
  )
}
