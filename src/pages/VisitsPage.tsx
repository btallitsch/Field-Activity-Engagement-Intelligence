import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Shell, TopBar } from '@/components/Layout/Shell'
import { VisitCard } from '@/components/Visits/VisitCard'
import { VisitForm } from '@/components/Visits/VisitForm'
import { VisitDetail } from '@/components/Visits/VisitDetail'
import { Modal, Button, EmptyState, Select } from '@/components/ui'
import { useVisits } from '@/hooks/useVisits'
import { useAccounts } from '@/hooks/useAccounts'
import { exportVisitsToCSV } from '@/utils/exportUtils'
import type { Visit, VisitStatus, WorkflowType, Priority } from '@/types'
import { MapPin, Plus, Download, Search, X } from 'lucide-react'

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'follow_up_needed', label: 'Follow-Up' },
  { value: 'closed_won', label: 'Closed Won' },
  { value: 'closed_lost', label: 'Closed Lost' },
]

const WORKFLOW_FILTER_OPTIONS = [
  { value: 'all', label: 'All Workflows' },
  { value: 'sales', label: 'B2B Sales' },
  { value: 'service', label: 'Field Service' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'retail', label: 'Retail' },
]

const PRIORITY_FILTER_OPTIONS = [
  { value: 'all', label: 'All Priorities' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

export function VisitsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { visits, filtered, filters, setFilters, create, update, remove, advanceStatus } =
    useVisits()
  const { accounts } = useAccounts()

  const [showForm, setShowForm] = useState(false)
  const [editVisit, setEditVisit] = useState<Visit | null>(null)
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null)

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setShowForm(true)
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  function handleCreate(data: Parameters<typeof create>[0]) {
    create(data)
    setShowForm(false)
  }

  function handleEdit(data: Parameters<typeof create>[0]) {
    if (!editVisit) return
    update(editVisit.id, data)
    setEditVisit(null)
    setSelectedVisit(null)
  }

  function handleDelete(id: string) {
    if (!confirm('Delete this visit?')) return
    remove(id)
    setSelectedVisit(null)
  }

  const hasFilters =
    filters.status !== 'all' ||
    filters.workflowType !== 'all' ||
    filters.priority !== 'all' ||
    filters.search !== ''

  return (
    <Shell>
      <TopBar
        title="Visit Pipeline"
        subtitle={`${filtered.length} of ${visits.length} visits`}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="w-3.5 h-3.5" />}
              onClick={() => exportVisitsToCSV(filtered)}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setShowForm(true)}
            >
              Log Visit
            </Button>
          </>
        }
      />

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 px-6 py-3 border-b border-edge bg-canvas-surface/50">
        <div className="flex items-center gap-1.5 bg-canvas-elevated border border-edge rounded-lg px-3 py-1.5 flex-1 min-w-40 max-w-64">
          <Search className="w-3.5 h-3.5 text-ink-muted" />
          <input
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search visits..."
            className="bg-transparent text-sm font-body text-ink-primary placeholder:text-ink-muted outline-none w-full"
          />
        </div>
        <Select
          value={filters.status}
          onChange={(v) => setFilters({ ...filters, status: v as VisitStatus | 'all' })}
          options={STATUS_FILTER_OPTIONS}
          className="min-w-36"
        />
        <Select
          value={filters.workflowType}
          onChange={(v) => setFilters({ ...filters, workflowType: v as WorkflowType | 'all' })}
          options={WORKFLOW_FILTER_OPTIONS}
          className="min-w-40"
        />
        <Select
          value={filters.priority}
          onChange={(v) => setFilters({ ...filters, priority: v as Priority | 'all' })}
          options={PRIORITY_FILTER_OPTIONS}
          className="min-w-36"
        />
        {hasFilters && (
          <button
            onClick={() =>
              setFilters({
                status: 'all',
                workflowType: 'all',
                priority: 'all',
                accountId: 'all',
                dateFrom: '',
                dateTo: '',
                search: '',
              })
            }
            className="flex items-center gap-1.5 text-xs font-mono text-ink-secondary hover:text-rose transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Visit grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<MapPin className="w-6 h-6" />}
              title="No Visits Found"
              description="Log your first field visit or adjust your filters."
              action={
                <Button
                  variant="primary"
                  icon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => setShowForm(true)}
                >
                  Log Visit
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((visit) => (
                <VisitCard
                  key={visit.id}
                  visit={visit}
                  onAdvance={() => advanceStatus(visit)}
                  onEdit={() => setEditVisit(visit)}
                  onSelect={() => setSelectedVisit(visit)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Visit detail panel */}
        {selectedVisit && (
          <div className="w-96 shrink-0 overflow-y-auto hidden xl:flex flex-col border-l border-edge">
            <VisitDetail
              visit={selectedVisit}
              onClose={() => setSelectedVisit(null)}
              onEdit={() => setEditVisit(selectedVisit)}
              onAdvance={() => {
                advanceStatus(selectedVisit)
                const updated = visits.find((v) => v.id === selectedVisit.id)
                if (updated) setSelectedVisit(updated)
              }}
              onDelete={() => handleDelete(selectedVisit.id)}
            />
          </div>
        )}
      </div>

      {/* Create modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Log New Visit">
        <VisitForm
          accounts={accounts}
          onSave={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editVisit} onClose={() => setEditVisit(null)} title="Edit Visit">
        {editVisit && (
          <VisitForm
            initial={editVisit}
            accounts={accounts}
            onSave={handleEdit}
            onCancel={() => setEditVisit(null)}
          />
        )}
      </Modal>
    </Shell>
  )
}
