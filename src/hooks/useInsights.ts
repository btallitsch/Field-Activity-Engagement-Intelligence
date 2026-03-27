import { useState, useEffect, useCallback } from 'react'
import type { AIInsight, Visit, Account, ConversionScore, WeeklyReport } from '@/types'
import { getInsights, dismissInsight, addInsights } from '@/services/storageService'
import {
  generateAIInsights,
  predictConversionScores,
  generateWeeklyReport,
} from '@/services/aiService'

export function useInsights() {
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [conversionScores, setConversionScores] = useState<ConversionScore[]>([])
  const [weeklyReport, setWeeklyReport] = useState<WeeklyReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(() => {
    setInsights(getInsights())
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const dismiss = useCallback(
    (id: string): void => {
      dismissInsight(id)
      reload()
    },
    [reload],
  )

  const runInsightAnalysis = useCallback(
    async (visits: Visit[], accounts: Account[]): Promise<void> => {
      setLoading(true)
      setError(null)
      try {
        const newInsights = await generateAIInsights(visits, accounts)
        addInsights(newInsights)
        reload()
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to generate insights')
      } finally {
        setLoading(false)
      }
    },
    [reload],
  )

  const runConversionAnalysis = useCallback(
    async (accounts: Account[], visits: Visit[]): Promise<void> => {
      setLoading(true)
      setError(null)
      try {
        const scores = await predictConversionScores(accounts, visits)
        setConversionScores(scores)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to predict conversions')
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  const runWeeklyReport = useCallback(
    async (visits: Visit[], accounts: Account[]): Promise<void> => {
      setLoading(true)
      setError(null)
      try {
        const report = await generateWeeklyReport(visits, accounts)
        setWeeklyReport(report)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to generate report')
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  const active = insights.filter((i) => !i.dismissed)
  const critical = active.filter((i) => i.priority === 'critical')

  return {
    insights: active,
    critical,
    conversionScores,
    weeklyReport,
    loading,
    error,
    dismiss,
    runInsightAnalysis,
    runConversionAnalysis,
    runWeeklyReport,
    reload,
  }
}
