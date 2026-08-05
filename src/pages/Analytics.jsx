import { useState, useMemo } from 'react'
import { TrendingUp, X, MessageSquare, Globe, Download } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, Cell,
} from 'recharts'
import KpiCard from '@/components/cards/KpiCard'
import AIInsightsCard from '@/components/cards/AIInsightsCard'
import DeptPieChart from '@/components/charts/DeptPieChart'
import { weeklyTrend, monthlyTrend, peakHours, langData } from '@/data/mockData'
import { useTranslation } from '@/hooks/useTranslation'
import { useApp } from '@/context/AppContext'
import { exportToCSV } from '@/utils/exportUtils'
import Button from '@/components/ui/Button'

const TT = {
  contentStyle: {
    borderRadius: 12,
    border: '1px solid #e2e8f0',
    fontSize: 12,
    fontFamily: 'DM Sans, sans-serif',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  },
}

export default function Analytics() {
  const [tab, setTab] = useState('weekly')
  const { t } = useTranslation()
  const { showToast } = useApp()

  const trendData = useMemo(() => {
    if (tab === 'monthly') {
      return monthlyTrend.map((d) => ({
        label: d.month, booked: d.booked,
        cancelled: d.cancelled, completed: d.booked - d.cancelled,
      }))
    }
    return weeklyTrend.map((d) => ({
      label: d.day, booked: d.booked,
      cancelled: d.cancelled, completed: d.completed,
    }))
  }, [tab])

  const totalBooked    = trendData.reduce((s, d) => s + d.booked, 0)
  const totalCancelled = trendData.reduce((s, d) => s + d.cancelled, 0)
  const totalCompleted = trendData.reduce((s, d) => s + (d.completed || 0), 0)
  const bookingRate    = Math.round(((totalBooked - totalCancelled) / Math.max(totalBooked, 1)) * 100)
  const cancelRate     = Math.round((totalCancelled / Math.max(totalBooked, 1)) * 100)
  const maxPeak        = Math.max(...peakHours.map((p) => p.calls))

  function handleExport() {
    exportToCSV(trendData, `analytics_${tab}_${new Date().toISOString().slice(0, 10)}.csv`)
    showToast('Analytics exported to CSV', 'success')
  }

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={TrendingUp} label="Booking Rate"       value={`${bookingRate}%`} delta={3}  color="#10b981" bg="rgba(16,185,129,0.1)" delay={0}   />
        <KpiCard icon={MessageSquare} label="Avg Msgs / Session" value="7.2"            delta={1}  color="#0ea5b0" bg="rgba(14,165,176,0.1)" delay={60}  />
        <KpiCard icon={X}   label="Cancellation Rate"         value={`${cancelRate}%`} delta={-2} color="#ef4444" bg="rgba(239,68,68,0.1)"  delay={120} />
        <KpiCard icon={Globe} label="Multilingual Rate"        value="48%"              delta={5}  color="#38bdf8" bg="rgba(56,189,248,0.1)" delay={180} />
      </div>

      {/* Tab + export */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2">
          {['weekly', 'monthly'].map((tb) => (
            <button key={tb} onClick={() => setTab(tb)}
              className="text-xs font-semibold px-4 py-2 rounded-xl border transition-all duration-150 capitalize"
              style={{
                background:   tab === tb ? 'rgba(14,165,176,0.08)' : 'transparent',
                borderColor:  tab === tb ? '#0ea5b0' : '#e2e8f0',
                color:        tab === tb ? '#0ea5b0' : '#64748b',
              }}>
              {tb.charAt(0).toUpperCase() + tb.slice(1)}
            </button>
          ))}
        </div>
        <Button variant="ghost" icon={Download} size="sm" onClick={handleExport}>Export CSV</Button>
      </div>

      {/* Peak hours */}
      <div className="card p-5">
        <p className="section-title mb-1">Peak Call Hours</p>
        <p className="section-sub mb-4">Incoming call volume by hour</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={peakHours} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="h" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={26} />
            <Tooltip {...TT} formatter={(v) => [v, 'Calls']} />
            <Bar dataKey="calls" radius={[4, 4, 0, 0]} name="Calls">
              {peakHours.map((entry, i) => (
                <Cell key={i} fill={entry.calls === maxPeak ? '#0ea5b0' : 'rgba(14,165,176,0.25)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Trend + Lang */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Appointment trend — reacts to tab */}
        <div className="card p-5">
          <p className="section-title mb-1">Appointment Trend</p>
          <p className="section-sub mb-4">
            {tab === 'weekly' ? 'This week — booked vs cancelled' : 'This year — booked vs cancelled'}
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0ea5b0" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0ea5b0" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={32} />
              <Tooltip {...TT} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'DM Sans' }} />
              <Area   type="monotone" dataKey="booked"    stroke="#0ea5b0" fill="url(#gA)" strokeWidth={2.5} dot={false} name="Booked"    />
              <Line   type="monotone" dataKey="cancelled" stroke="#ef4444" fill="none"     strokeWidth={2}   dot={false} strokeDasharray="4 2" name="Cancelled" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Language horizontal */}
        <div className="card p-5">
          <p className="section-title mb-1">Language Usage</p>
          <p className="section-sub mb-4">By sessions</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={langData} layout="vertical" margin={{ top: 4, right: 4, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} width={65} />
              <Tooltip {...TT} formatter={(v) => [v, 'Sessions']} />
              <Bar dataKey="sessions" radius={[0, 4, 4, 0]} name="Sessions">
                {langData.map((l, i) => <Cell key={i} fill={l.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Booked',     value: totalBooked,    color: '#0ea5b0' },
          { label: 'Total Cancelled',  value: totalCancelled, color: '#ef4444' },
          { label: 'Completed',        value: totalCompleted, color: '#10b981' },
          { label: 'Net Success Rate', value: `${bookingRate}%`, color: '#a78bfa' },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">{s.label}</p>
            <p className="text-2xl font-bold tracking-tight" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Dept + AI insights */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <DeptPieChart />
        <div className="xl:col-span-2"><AIInsightsCard /></div>
      </div>
    </div>
  )
}
