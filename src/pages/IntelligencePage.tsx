import { Shell, TopBar } from '@/components/Layout/Shell'
import { InsightAlert } from '@/components/Intelligence/InsightAlert'
import { ConversionScorePanel } from '@/components/Intelligence/ConversionScorePanel'
import { Card, SectionHeader, Button, Spinner, EmptyState } from '@/components/ui'
import { useVisits } from '@/hooks/useVisits'
import { useAccounts } from '@/hooks/useAccounts'
import { useInsights } from '@/hooks/useInsights'
import { Brain, TrendingUp, Zap, RefreshCw, AlertCircle } from 'lucide-react'

export function IntelligencePage() {
  const { visits } = useVisits()
  const { accounts } = useAccounts()
  const {
    insights,
    conversionScores,
    loading,
    error,
    dismiss,
    runInsightAnalysis,
    runConversionAnalysis,
  } = useInsights()

  return (
    <Shell>
      <TopBar
        title="AI Intelligence"
        subtitle="Powered by Claude · Real-time field analysis"
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Zap className="w-3.5 h-3.5" />}
            loading={loading}
            onClick={() => runInsightAnalysis(visits, accounts)}
          >
            Generate Insights
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6">
        {/* API key warning */}
        {!import.meta.env.VITE_ANTHROPIC_API_KEY && (
          <div className="mb-6 bg-amber-dim border border-amber/30 rounded-xl px-4 py-3 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-body font-semibold text-amber">API Key Required</p>
              <p className="text-xs font-body text-ink-secondary mt-0.5">
                Set <code className="font-mono bg-canvas-base/40 px-1 rounded">VITE_ANTHROPIC_API_KEY</code> in your <code className="font-mono bg-canvas-base/40 px-1 rounded">.env.local</code> file to enable AI features. See README for instructions.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-rose-dim border border-rose/30 rounded-xl px-4 py-3 flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-rose" />
            <p className="text-sm font-body text-rose">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Insights feed - 3 cols */}
          <div className="lg:col-span-3 space-y-4">
            <SectionHeader
              title={`Active Insights (${insights.length})`}
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                  loading={loading}
                  onClick={() => runInsightAnalysis(visits, accounts)}
                >
                  Refresh
                </Button>
              }
            />

            {loading && <Spinner label="Analyzing field data..." />}

            {!loading && insights.length === 0 && (
              <EmptyState
                icon={<Brain className="w-6 h-6" />}
                title="No Active Insights"
                description="Click Generate Insights to run AI analysis on your visit and account data."
                action={
                  <Button
                    variant="primary"
                    icon={<Zap className="w-3.5 h-3.5" />}
                    onClick={() => runInsightAnalysis(visits, accounts)}
                    loading={loading}
                  >
                    Run Analysis
                  </Button>
                }
              />
            )}

            {!loading &&
              insights.map((insight) => (
                <InsightAlert
                  key={insight.id}
                  insight={insight}
                  onDismiss={() => dismiss(insight.id)}
                />
              ))}
          </div>

          {/* Conversion scores - 2 cols */}
          <div className="lg:col-span-2 space-y-4">
            <SectionHeader
              title="Conversion Predictions"
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<TrendingUp className="w-3.5 h-3.5" />}
                  loading={loading}
                  onClick={() => runConversionAnalysis(accounts, visits)}
                >
                  Predict
                </Button>
              }
            />

            {loading && <Spinner label="Scoring accounts..." />}

            {!loading && conversionScores.length === 0 && (
              <Card className="py-8 text-center">
                <TrendingUp className="w-8 h-8 text-ink-muted mx-auto mb-3" />
                <p className="text-sm font-mono text-ink-muted">
                  Click Predict to generate AI conversion scores for all accounts.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  onClick={() => runConversionAnalysis(accounts, visits)}
                >
                  Score Accounts
                </Button>
              </Card>
            )}

            {!loading && conversionScores.length > 0 && (
              <ConversionScorePanel scores={conversionScores} />
            )}
          </div>
        </div>
      </div>
    </Shell>
  )
}
