import { Shell, TopBar } from '@/components/Layout/Shell'
import { Card, SectionHeader, Button, Spinner } from '@/components/ui'
import { useVisits } from '@/hooks/useVisits'
import { useAccounts } from '@/hooks/useAccounts'
import { useInsights } from '@/hooks/useInsights'
import { exportVisitsToCSV, exportAccountsToCSV, exportReportToText } from '@/utils/exportUtils'
import { getStatusDistribution } from '@/utils/dataUtils'
import { formatDate } from '@/utils/dateUtils'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { FileText, Download, Brain, BarChart3, RefreshCw } from 'lucide-react'
import { WORKFLOW_LABELS, WORKFLOW_COLORS } from '@/utils/dataUtils'
import type { WorkflowType } from '@/types'

export function ReportsPage() {
  const { visits } = useVisits()
  const { accounts } = useAccounts()
  const { weeklyReport, loading, error, runWeeklyReport } = useInsights()

  const statusDist = getStatusDistribution(visits)

  const workflowDist = Object.entries(
    visits.reduce<Record<string, number>>((acc, v) => {
      acc[v.workflowType] = (acc[v.workflowType] ?? 0) + 1
      return acc
    }, {}),
  ).map(([wf, count]) => ({
    name: WORKFLOW_LABELS[wf as WorkflowType],
    count,
    fill: WORKFLOW_COLORS[wf as WorkflowType],
  }))

  return (
    <Shell>
      <TopBar
        title="Reports & Analytics"
        subtitle="Performance insights and exportable data"
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Brain className="w-3.5 h-3.5" />}
            loading={loading}
            onClick={() => runWeeklyReport(visits, accounts)}
          >
            Generate Weekly Report
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Export actions */}
        <Card className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 mr-auto">
            <BarChart3 className="w-4 h-4 text-signal" />
            <span className="text-sm font-display font-700 uppercase tracking-wide text-ink-primary">
              Export Data
            </span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<Download className="w-3.5 h-3.5" />}
            onClick={() => exportVisitsToCSV(visits)}
          >
            Visits CSV
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Download className="w-3.5 h-3.5" />}
            onClick={() => exportAccountsToCSV(accounts)}
          >
            Accounts CSV
          </Button>
          {weeklyReport && (
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="w-3.5 h-3.5" />}
              onClick={() => exportReportToText(weeklyReport.summary)}
            >
              Report TXT
            </Button>
          )}
        </Card>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Status distribution */}
          <Card>
            <SectionHeader title="Visit Status Distribution" />
            {statusDist.length === 0 ? (
              <p className="text-sm font-mono text-ink-muted text-center py-8">No visit data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={statusDist}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                    labelLine={false}
                  >
                    {statusDist.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#161b22',
                      border: '1px solid #21262d',
                      borderRadius: 8,
                      fontSize: 12,
                      fontFamily: 'JetBrains Mono',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Workflow distribution */}
          <Card>
            <SectionHeader title="Visits by Workflow" />
            {workflowDist.length === 0 ? (
              <p className="text-sm font-mono text-ink-muted text-center py-8">No visit data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={workflowDist} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#21262d" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#484f58', fontSize: 9, fontFamily: 'JetBrains Mono' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#484f58', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#161b22',
                      border: '1px solid #21262d',
                      borderRadius: 8,
                      fontSize: 12,
                      fontFamily: 'JetBrains Mono',
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {workflowDist.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        {/* AI Weekly Report */}
        <div>
          <SectionHeader
            title="AI Weekly Performance Report"
            action={
              <Button
                size="sm"
                variant="ghost"
                icon={<RefreshCw className="w-3.5 h-3.5" />}
                loading={loading}
                onClick={() => runWeeklyReport(visits, accounts)}
              >
                Regenerate
              </Button>
            }
          />

          {loading && <Spinner label="Generating report..." />}

          {error && (
            <Card className="border-rose/30 bg-rose-dim">
              <p className="text-sm font-body text-rose">{error}</p>
            </Card>
          )}

          {!loading && !weeklyReport && !error && (
            <Card className="text-center py-12">
              <FileText className="w-10 h-10 text-ink-muted mx-auto mb-4" />
              <p className="font-display font-700 uppercase tracking-wide text-ink-secondary text-sm mb-1">
                No Report Generated
              </p>
              <p className="text-xs font-body text-ink-muted mb-4">
                Click "Generate Weekly Report" to create an AI-powered summary of your team's performance.
              </p>
              <Button
                variant="primary"
                icon={<Brain className="w-3.5 h-3.5" />}
                onClick={() => runWeeklyReport(visits, accounts)}
              >
                Generate Now
              </Button>
            </Card>
          )}

          {weeklyReport && (
            <Card className="space-y-4">
              <div className="flex items-center justify-between border-b border-edge pb-3">
                <div>
                  <p className="font-display font-700 text-sm uppercase tracking-wide text-ink-primary">
                    Week of {formatDate(weeklyReport.weekOf)}
                  </p>
                  <p className="text-[11px] font-mono text-ink-muted mt-0.5">
                    Generated {formatDate(weeklyReport.generatedAt)}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xl font-display font-800 text-ink-primary">{weeklyReport.totalVisits}</p>
                    <p className="text-[10px] font-mono text-ink-muted uppercase">Total</p>
                  </div>
                  <div>
                    <p className="text-xl font-display font-800 text-emerald">{weeklyReport.completedVisits}</p>
                    <p className="text-[10px] font-mono text-ink-muted uppercase">Done</p>
                  </div>
                  <div>
                    <p className="text-xl font-display font-800 text-signal">{weeklyReport.closedWon}</p>
                    <p className="text-[10px] font-mono text-ink-muted uppercase">Won</p>
                  </div>
                </div>
              </div>

              <div
                className="text-sm font-body text-ink-secondary leading-relaxed prose-sm whitespace-pre-wrap max-h-96 overflow-y-auto"
                style={{ lineHeight: 1.7 }}
              >
                {weeklyReport.summary}
              </div>
            </Card>
          )}
        </div>
      </div>
    </Shell>
  )
}
