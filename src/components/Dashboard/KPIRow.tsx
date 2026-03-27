import type { KPI } from '@/types'
import { KPICard } from '@/components/ui'
import { Activity, Target, AlertTriangle, Clock } from 'lucide-react'

const ICONS = [
  <Activity className="w-4 h-4" />,
  <Target className="w-4 h-4" />,
  <AlertTriangle className="w-4 h-4" />,
  <Clock className="w-4 h-4" />,
]

export function KPIRow({ kpis }: { kpis: KPI[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {kpis.map((kpi, i) => (
        <KPICard key={kpi.label} {...kpi} icon={ICONS[i]} />
      ))}
    </div>
  )
}
