import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell, TopBar } from '@/components/Layout/Shell'
import { KPIRow } from '@/components/Dashboard/KPIRow'
import { ActivityChart } from '@/components/Dashboard/ActivityChart'
import { InsightAlert } from '@/components/Intelligence/InsightAlert'
import { Card, SectionHeader, Button, StatusBadge, Spinner } from '@/components/ui'
import { useVisits } from '@/hooks/useVisits'
import { useAccounts } from '@/hooks/useAccounts'
import { useInsights } from '@/hooks/useInsights'
import { calculateKPIs, getDailyActivity } from '@/utils/dataUtils'
import { formatDate, isOverdue } from '@/utils/dateUtils'
import { Brain, Plus, AlertTriangle, MapPin } from 'lucide-react'

export function DashboardPage() {
  const navigate = useNavigate()
  const { visits } = useVisits()
  const { accounts } = useAccounts()
  const { insights, loading, dismiss, runInsightAnalysis } = useInsights()

  const kpis = useMemo(() => calculateKPIs(visits, accounts), [visits, accounts])
  const activityData = useMemo(() => getDailyActivity(visits), [visits])

  const overdueVisits = visits.filter(
    (v) => v.status === 'scheduled' && isOverdue(v.scheduledAt),
  )
  const recentVisits = [...visits]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5)

  const activeInsights = insights.slice(0, 4)

  return (
    <Shell>
      <TopBar
        title="Command Center"
        subtitle={`${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<Brain className="w-3.5 h-3.5" />}
              loading={loading}
              onClick={() => runInsightAnalysis(visits, accounts)}
            >
              Run AI Analysis
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => navigate('/visits?new=1')}
            >
              Log Visit
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* KPIs */}
        <KPIRow kpis={kpis} />

        {/* Overdue banner */}
        {overdueVisits.length > 0 && (
          <div className="bg-rose-dim border border-rose/30 rounded-xl px-4 py-3 flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 text-rose shrink-0" />
            <p className="text-sm font-body text-ink-primary">
              <span className="font-semibold text-rose">{overdueVisits.length} visit{overdueVisits.length > 1 ? 's' : ''} overdue</span>
              {' '}— {overdueVisits.map((v) => v.accountName).join(', ')}
            </p>
            <Button
              size="sm"
              variant="danger"
              className="ml-auto shrink-0"
              onClick={() => navigate('/visits')}
            >
              Review
            </Button>
          </div>
        )}

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Activity chart spans 2 */}
          <div className="lg:col-span-2">
            <ActivityChart data={activityData} />
          </div>

          {/* Recent visits */}
          <Card className="flex flex-col gap-3">
            <SectionHeader
              title="Recent Activity"
              action={
                <button
                  onClick={() => navigate('/visits')}
                  className="text-[11px] font-mono text-signal hover:text-signal-glow"
                >
                  View all →
                </button>
              }
            />
            <div className="space-y-2">
              {recentVisits.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center gap-2 py-1.5 border-b border-edge/50 last:border-0"
                >
                  <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-body text-ink-primary truncate">{v.accountName}</p>
                    <p className="text-[10px] font-mono text-ink-muted">{formatDate(v.updatedAt)}</p>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* AI Insights */}
        <div>
          <SectionHeader
            title="AI Intelligence Feed"
            action={
              loading ? (
                <Spinner />
              ) : (
                <button
                  onClick={() => navigate('/intelligence')}
                  className="text-[11px] font-mono text-signal hover:text-signal-glow"
                >
                  Full Intelligence →
                </button>
              )
            }
          />
          {activeInsights.length === 0 ? (
            <Card className="text-center py-8">
              <p className="text-sm font-mono text-ink-muted">
                No active alerts. Click "Run AI Analysis" to generate insights.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeInsights.map((insight) => (
                <InsightAlert
                  key={insight.id}
                  insight={insight}
                  onDismiss={() => dismiss(insight.id)}
                  onAction={() => navigate('/intelligence')}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Shell>
  )
}
