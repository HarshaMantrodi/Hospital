import { useState } from 'react'
import { TrendingUp, X, MessageSquare, Globe } from 'lucide-react'
import KpiCard from '@/components/cards/KpiCard'
import AIInsightsCard from '@/components/cards/AIInsightsCard'
import PeakHoursChart from '@/components/charts/PeakHoursChart'
import LineAnalyticsChart from '@/components/charts/LineAnalyticsChart'
import LangHorizontalChart from '@/components/charts/LangHorizontalChart'
import DeptPieChart from '@/components/charts/DeptPieChart'

const KPIS = [
  { icon: TrendingUp, label: 'Booking Rate', value: '88%', delta: 3, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  { icon: MessageSquare, label: 'Avg Msgs / Session', value: '7.2', delta: 1, color: '#0ea5b0', bg: 'rgba(14,165,176,0.1)' },
  { icon: X, label: 'Cancellation Rate', value: '11%', delta: -2, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  { icon: Globe, label: 'Multilingual Rate', value: '48%', delta: 5, color: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
]

const TABS = ['Weekly', 'Monthly']

export default function Analytics() {
  const [tab, setTab] = useState('Weekly')

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map((k, i) => (
          <KpiCard key={k.label} {...k} delay={i * 60} />
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="text-xs font-semibold px-4 py-2 rounded-xl border transition-all"
            style={{
              background: tab === t ? 'rgba(14,165,176,0.08)' : 'transparent',
              borderColor: tab === t ? '#0ea5b0' : '#e2e8f0',
              color: tab === t ? '#0ea5b0' : '#64748b',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Peak hours */}
      <PeakHoursChart />

      {/* Trend + lang */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <LineAnalyticsChart />
        <LangHorizontalChart />
      </div>

      {/* Dept + insights */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <DeptPieChart />
        <div className="xl:col-span-2">
          <AIInsightsCard />
        </div>
      </div>
    </div>
  )
}
