import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import { weeklyTrend } from '@/data/mockData'
import SectionHeader from '@/components/ui/SectionHeader'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-1.5">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function AppointmentTrendChart() {
  return (
    <div className="card p-5">
      <SectionHeader title="Weekly Appointment Trends" subtitle="This week" />
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={weeklyTrend} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="gBooked" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0ea5b0" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#0ea5b0" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gCompleted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={26} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="booked"
            stroke="#0ea5b0"
            fill="url(#gBooked)"
            strokeWidth={2}
            name="Booked"
          />
          <Area
            type="monotone"
            dataKey="completed"
            stroke="#10b981"
            fill="url(#gCompleted)"
            strokeWidth={2}
            strokeDasharray="4 2"
            name="Completed"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
