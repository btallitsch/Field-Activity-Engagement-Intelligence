import { useState, useEffect, useCallback } from 'react'
import type { Visit, NewVisit, VisitFilters } from '@/types'
import {
  getVisits,
  addVisit,
  updateVisit,
  deleteVisit,
} from '@/services/storageService'

const DEFAULT_FILTERS: VisitFilters = {
  status: 'all',
  workflowType: 'all',
  priority: 'all',
  accountId: 'all',
  dateFrom: '',
  dateTo: '',
  search: '',
}

export function useVisits() {
  const [visits, setVisits] = useState<Visit[]>([])
  const [filters, setFilters] = useState<VisitFilters>(DEFAULT_FILTERS)

  const reload = useCallback(() => {
    setVisits(getVisits())
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const create = useCallback(
    (data: NewVisit): Visit => {
      const v = addVisit(data)
      reload()
      return v
    },
    [reload],
  )

  const update = useCallback(
    (id: string, changes: Partial<Visit>): void => {
      updateVisit(id, changes)
      reload()
    },
    [reload],
  )

  const remove = useCallback(
    (id: string): void => {
      deleteVisit(id)
      reload()
    },
    [reload],
  )

  const advanceStatus = useCallback(
    (visit: Visit): void => {
      const flow: Visit['status'][] = [
        'scheduled',
        'in_progress',
        'completed',
        'follow_up_needed',
        'closed_won',
      ]
      const idx = flow.indexOf(visit.status)
      if (idx === -1 || idx >= flow.length - 1) return
      const next = flow[idx + 1]
      const changes: Partial<Visit> = { status: next }
      if (next === 'in_progress') changes.startedAt = new Date().toISOString()
      if (next === 'completed') changes.completedAt = new Date().toISOString()
      update(visit.id, changes)
    },
    [update],
  )

  const filtered = visits.filter((v) => {
    if (filters.status !== 'all' && v.status !== filters.status) return false
    if (filters.workflowType !== 'all' && v.workflowType !== filters.workflowType) return false
    if (filters.priority !== 'all' && v.priority !== filters.priority) return false
    if (filters.accountId !== 'all' && v.accountId !== filters.accountId) return false
    if (filters.dateFrom && v.scheduledAt < filters.dateFrom) return false
    if (filters.dateTo && v.scheduledAt > filters.dateTo) return false
    if (filters.search) {
      const q = filters.search.toLowerCase()
      if (
        !v.accountName.toLowerCase().includes(q) &&
        !v.contactName.toLowerCase().includes(q) &&
        !v.notes.toLowerCase().includes(q) &&
        !v.address.toLowerCase().includes(q)
      )
        return false
    }
    return true
  })

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime(),
  )

  return {
    visits,
    filtered: sorted,
    filters,
    setFilters,
    create,
    update,
    remove,
    advanceStatus,
    reload,
  }
}
