import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Cell, ResponsiveContainer,
} from 'recharts'
import { langData } from '@/data/mockData'

export default function LangHorizontalChart() {
  return (
    <div className="card p-5">
      <p className="section-title mb-1">Language Usage</p>
      <p className="section-sub mb-4">By sessions</p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart
          data={langData}
          layout="vertical"
          margin={{ top: 4, right: 4, left: 10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis
            dataKey="name"
            type="category"
            tick={{ fontSize: 12, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
            width={65}
          />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: 'DM Sans' }}
            formatter={(val) => [val, 'Sessions']}
          />
          <Bar dataKey="sessions" radius={[0, 4, 4, 0]} name="Sessions">
            {langData.map((l, i) => (
              <Cell key={i} fill={l.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
