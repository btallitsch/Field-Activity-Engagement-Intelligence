import { useState, useEffect, useCallback } from 'react'
import type { Account, NewAccount } from '@/types'
import { getAccounts, addAccount, updateAccount } from '@/services/storageService'

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([])

  const reload = useCallback(() => {
    setAccounts(getAccounts())
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const create = useCallback(
    (data: NewAccount): Account => {
      const a = addAccount(data)
      reload()
      return a
    },
    [reload],
  )

  const update = useCallback(
    (id: string, changes: Partial<Account>): void => {
      updateAccount(id, changes)
      reload()
    },
    [reload],
  )

  const getById = useCallback(
    (id: string): Account | undefined => accounts.find((a) => a.id === id),
    [accounts],
  )

  const atRisk = accounts.filter((a) => a.riskScore > 60 || a.status === 'at_risk')
  const active = accounts.filter((a) => a.status === 'active')

  return { accounts, atRisk, active, create, update, getById, reload }
}
