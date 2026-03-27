import { useState } from 'react'
import type { Account, NewAccount } from '@/types'
import { Input, Select, Textarea, Button } from '@/components/ui'

interface AccountFormProps {
  initial?: Partial<Account>
  onSave: (data: NewAccount) => void
  onCancel: () => void
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'at_risk', label: 'At Risk' },
  { value: 'prospect', label: 'Prospect' },
  { value: 'churned', label: 'Churned' },
]

export function AccountForm({ initial, onSave, onCancel }: AccountFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [industry, setIndustry] = useState(initial?.industry ?? '')
  const [address, setAddress] = useState(initial?.address ?? '')
  const [contactName, setContactName] = useState(initial?.contactName ?? '')
  const [contactEmail, setContactEmail] = useState(initial?.contactEmail ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [status, setStatus] = useState<Account['status']>(initial?.status ?? 'prospect')
  const [riskScore, setRiskScore] = useState(String(initial?.riskScore ?? 20))
  const [conversionProbability, setConversionProbability] = useState(
    String(initial?.conversionProbability ?? 50),
  )
  const [annualValue, setAnnualValue] = useState(String(initial?.annualValue ?? ''))
  const [notes, setNotes] = useState(initial?.notes ?? '')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({
      name,
      industry,
      address,
      contactName,
      contactEmail,
      phone,
      status,
      riskScore: Number(riskScore),
      conversionProbability: Number(conversionProbability),
      annualValue: annualValue ? Number(annualValue) : undefined,
      notes,
      lastVisitDate: initial?.lastVisitDate,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Company Name" value={name} onChange={setName} required className="col-span-2" />
        <Input label="Industry" value={industry} onChange={setIndustry} placeholder="e.g. Healthcare" />
        <Select
          label="Status"
          value={status}
          onChange={(v) => setStatus(v as Account['status'])}
          options={STATUS_OPTIONS}
        />
      </div>

      <Input label="Address" value={address} onChange={setAddress} />

      <div className="grid grid-cols-2 gap-3">
        <Input label="Contact Name" value={contactName} onChange={setContactName} required />
        <Input label="Phone" value={phone} onChange={setPhone} type="tel" />
        <Input label="Contact Email" value={contactEmail} onChange={setContactEmail} type="email" className="col-span-2" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Input
          label="Risk Score (0–100)"
          value={riskScore}
          onChange={setRiskScore}
          type="number"
        />
        <Input
          label="Conv. Probability %"
          value={conversionProbability}
          onChange={setConversionProbability}
          type="number"
        />
        <Input
          label="Annual Value ($)"
          value={annualValue}
          onChange={setAnnualValue}
          type="number"
          placeholder="e.g. 48000"
        />
      </div>

      <Textarea label="Notes" value={notes} onChange={setNotes} rows={3} />

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-edge">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" type="submit">
          {initial ? 'Save Changes' : 'Add Account'}
        </Button>
      </div>
    </form>
  )
}
