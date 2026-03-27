import type { DailyActivity } from '@/types'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Card } from '@/components/ui'
import { formatShortDate } from '@/utils/dateUtils'

interface ActivityChartProps {
  data: DailyActivity[]
}

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean
  payload?: Array<{ value: number; name: string; color: string }>
  label?: string
}) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-canvas-elevated border border-edge rounded-xl px-3 py-2 shadow-xl">
      <p className="text-xs font-mono text-ink-muted mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs font-mono">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-ink-secondary capitalize">{p.name}:</span>
          <span className="text-ink-primary font-600">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export function ActivityChart({ data }: ActivityChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    date: formatShortDate(d.date),
  }))

  return (
    <Card className="col-span-2">
      <p className="text-[11px] font-mono text-ink-muted uppercase tracking-widest mb-4">
        7-Day Visit Activity
      </p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={formatted} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradScheduled" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b949e" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#8b949e" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3fb950" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3fb950" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradFollowUp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#e3b341" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#e3b341" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#21262d" strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tick={{ fill: '#484f58', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#484f58', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#8b949e', paddingTop: '12px' }}
          />
          <Area
            type="monotone"
            dataKey="scheduled"
            stroke="#8b949e"
            fill="url(#gradScheduled)"
            strokeWidth={1.5}
          />
          <Area
            type="monotone"
            dataKey="completed"
            stroke="#3fb950"
            fill="url(#gradCompleted)"
            strokeWidth={1.5}
          />
          <Area
            type="monotone"
            dataKey="followUp"
            stroke="#e3b341"
            fill="url(#gradFollowUp)"
            strokeWidth={1.5}
            name="follow-up"
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  )
}
