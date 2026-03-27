import { useState } from 'react'
import type { Visit, NewVisit, VisitStatus, WorkflowType, Priority } from '@/types'
import type { Account } from '@/types'
import { Input, Select, Textarea, Button } from '@/components/ui'
import { toInputDatetime, fromInputDatetime } from '@/utils/dateUtils'

interface VisitFormProps {
  initial?: Partial<Visit>
  accounts: Account[]
  onSave: (data: NewVisit) => void
  onCancel: () => void
}

const STATUS_OPTIONS: { value: VisitStatus; label: string }[] = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'follow_up_needed', label: 'Follow-Up Needed' },
  { value: 'closed_won', label: 'Closed Won' },
  { value: 'closed_lost', label: 'Closed Lost' },
]

const WORKFLOW_OPTIONS: { value: WorkflowType; label: string }[] = [
  { value: 'sales', label: 'B2B Sales' },
  { value: 'service', label: 'Field Service' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'retail', label: 'Retail' },
]

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

function now(): string {
  return toInputDatetime(new Date().toISOString())
}

export function VisitForm({ initial, accounts, onSave, onCancel }: VisitFormProps) {
  const [accountId, setAccountId] = useState(initial?.accountId ?? '')
  const [contactName, setContactName] = useState(initial?.contactName ?? '')
  const [address, setAddress] = useState(initial?.address ?? '')
  const [status, setStatus] = useState<VisitStatus>(initial?.status ?? 'scheduled')
  const [workflowType, setWorkflowType] = useState<WorkflowType>(initial?.workflowType ?? 'sales')
  const [scheduledAt, setScheduledAt] = useState(
    initial?.scheduledAt ? toInputDatetime(initial.scheduledAt) : now(),
  )
  const [followUpDate, setFollowUpDate] = useState(
    initial?.followUpDate ? toInputDatetime(initial.followUpDate) : '',
  )
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [outcome, setOutcome] = useState(initial?.outcome ?? '')
  const [tagsRaw, setTagsRaw] = useState(initial?.tags?.join(', ') ?? '')

  const accountOptions = [
    { value: '', label: '— Select Account —' },
    ...accounts.map((a) => ({ value: a.id, label: a.name })),
  ]

  function handleAccountChange(id: string) {
    setAccountId(id)
    const acc = accounts.find((a) => a.id === id)
    if (acc) {
      setAddress(acc.address)
      setContactName(acc.contactName)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const selectedAccount = accounts.find((a) => a.id === accountId)
    onSave({
      accountId,
      accountName: selectedAccount?.name ?? '',
      contactName,
      address,
      status,
      workflowType,
      scheduledAt: fromInputDatetime(scheduledAt),
      followUpDate: followUpDate ? fromInputDatetime(followUpDate) : undefined,
      priority,
      notes,
      outcome: outcome || undefined,
      photos: [],
      tags: tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Select
        label="Account"
        value={accountId}
        onChange={handleAccountChange}
        options={accountOptions}
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Contact Name"
          value={contactName}
          onChange={setContactName}
          placeholder="Full name"
          required
        />
        <Select
          label="Workflow"
          value={workflowType}
          onChange={(v) => setWorkflowType(v as WorkflowType)}
          options={WORKFLOW_OPTIONS}
        />
      </div>

      <Input
        label="Address"
        value={address}
        onChange={setAddress}
        placeholder="Visit location"
      />

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Status"
          value={status}
          onChange={(v) => setStatus(v as VisitStatus)}
          options={STATUS_OPTIONS}
        />
        <Select
          label="Priority"
          value={priority}
          onChange={(v) => setPriority(v as Priority)}
          options={PRIORITY_OPTIONS}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Scheduled At"
          value={scheduledAt}
          onChange={setScheduledAt}
          type="datetime-local"
          required
        />
        <Input
          label="Follow-Up Date"
          value={followUpDate}
          onChange={setFollowUpDate}
          type="datetime-local"
        />
      </div>

      <Textarea
        label="Visit Notes"
        value={notes}
        onChange={setNotes}
        placeholder="What happened? Key observations, decisions, sentiment..."
        rows={4}
      />

      <Textarea
        label="Outcome"
        value={outcome}
        onChange={setOutcome}
        placeholder="Result of this visit (optional)"
        rows={2}
      />

      <Input
        label="Tags (comma separated)"
        value={tagsRaw}
        onChange={setTagsRaw}
        placeholder="expansion, renewal, at-risk"
      />

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-edge">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit">
          {initial ? 'Save Changes' : 'Log Visit'}
        </Button>
      </div>
    </form>
  )
}
