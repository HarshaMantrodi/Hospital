import { Calendar, CheckCircle, X, MessageSquare, Users, RefreshCw } from 'lucide-react'
import KpiCard         from '@/components/cards/KpiCard'
import ActivityFeed    from '@/components/cards/ActivityFeed'
import AIInsightsCard  from '@/components/cards/AIInsightsCard'
import AppointmentTrendChart from '@/components/charts/AppointmentTrendChart'
import DeptPieChart    from '@/components/charts/DeptPieChart'
import LangBarChart    from '@/components/charts/LangBarChart'
import { useTranslation }   from '@/hooks/useTranslation'
import { useBackendStats }  from '@/hooks/useBackendStats'

export default function Dashboard() {
  const { t }                       = useTranslation()
  const { stats, loading, online, refresh } = useBackendStats({ pollInterval: 30000 })

  const KPIS = [
    { icon: Calendar,      label: t('dashboard.totalAppointments'), value: String(stats.total),     delta: 12, color: '#0ea5b0', bg: 'rgba(14,165,176,0.1)'  },
    { icon: CheckCircle,   label: t('dashboard.scheduled'),         value: String(stats.scheduled), delta: 8,  color: '#10b981', bg: 'rgba(16,185,129,0.1)'  },
    { icon: X,             label: t('dashboard.cancelled'),         value: String(stats.cancelled), delta: -3, color: '#ef4444', bg: 'rgba(239,68,68,0.1)'   },
    { icon: MessageSquare, label: t('dashboard.chatSessions'),      value: String(stats.sessions),  delta: 22, color: '#38bdf8', bg: 'rgba(56,189,248,0.1)'  },
    { icon: Users,         label: t('dashboard.uniquePatients'),    value: '143',                   delta: 6,  color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  ]

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* Backend status banner */}
      {online === false && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', color: '#b45309' }}>
          <span>⚠️ Backend offline — showing cached data.</span>
          <button onClick={refresh}
            className="ml-auto flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: '#b45309' }}>
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}
      {online === true && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold"
          style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.18)', color: '#065f46' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
          Live data from Railway backend
          {loading && <RefreshCw size={10} className="ml-auto animate-spin" />}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {KPIS.map((k, i) => <KpiCard key={k.label} {...k} delay={i * 60} />)}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2"><AppointmentTrendChart /></div>
        <DeptPieChart />
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <LangBarChart />
        <ActivityFeed />
      </div>

      <AIInsightsCard />
    </div>
  )
}
