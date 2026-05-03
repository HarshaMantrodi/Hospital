import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { peakHours } from '@/data/mockData'
import SectionHeader from '@/components/ui/SectionHeader'

export default function PeakHoursChart() {
  const maxVal = Math.max(...peakHours.map((d) => d.calls))

  return (
    <div className="card p-5">
      <SectionHeader title="Peak Call Hours" subtitle="Incoming call volume by hour" />
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={peakHours} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="h" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={26} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: 'DM Sans' }}
            formatter={(val) => [val, 'Calls']}
          />
          <Bar dataKey="calls" radius={[4, 4, 0, 0]} name="Calls">
            {peakHours.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.calls === maxVal ? '#0ea5b0' : '#0ea5b040'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
