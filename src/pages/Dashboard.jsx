import { Calendar, CheckCircle, X, MessageSquare, Users } from 'lucide-react'
import KpiCard from '@/components/cards/KpiCard'
import ActivityFeed from '@/components/cards/ActivityFeed'
import AIInsightsCard from '@/components/cards/AIInsightsCard'
import AppointmentTrendChart from '@/components/charts/AppointmentTrendChart'
import DeptPieChart from '@/components/charts/DeptPieChart'
import LangBarChart from '@/components/charts/LangBarChart'
import { useTranslation } from '@/hooks/useTranslation'

export default function Dashboard() {
  const { t } = useTranslation()

  const KPIS = [
    { icon: Calendar, label: t('dashboard.totalAppointments'), value: '284', delta: 12, color: '#0ea5b0', bg: 'rgba(14,165,176,0.1)' },
    { icon: CheckCircle, label: t('dashboard.scheduled'), value: '198', delta: 8, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    { icon: X, label: t('dashboard.cancelled'), value: '31', delta: -3, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
    { icon: MessageSquare, label: t('dashboard.chatSessions'), value: '512', delta: 22, color: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
    { icon: Users, label: t('dashboard.uniquePatients'), value: '143', delta: 6, color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  ]

  return (
    <div className="p-6 flex flex-col gap-5">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {KPIS.map((k, i) => (
          <KpiCard key={k.label} {...k} delay={i * 60} />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2"><AppointmentTrendChart /></div>
        <DeptPieChart />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <LangBarChart />
        <ActivityFeed />
      </div>
      <AIInsightsCard />
    </div>
  )
}
