import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { weeklyTrend } from '@/data/mockData'

export default function LineAnalyticsChart() {
  return (
    <div className="card p-5">
      <p className="section-title mb-1">Appointment Trend</p>
      <p className="section-sub mb-4">Booked vs cancelled</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={weeklyTrend} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={26} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: 'DM Sans' }}
          />
          <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'DM Sans' }} />
          <Line
            type="monotone"
            dataKey="booked"
            stroke="#0ea5b0"
            strokeWidth={2.5}
            dot={false}
            name="Booked"
          />
          <Line
            type="monotone"
            dataKey="cancelled"
            stroke="#ef4444"
            strokeWidth={2}
            strokeDasharray="4 2"
            dot={false}
            name="Cancelled"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
