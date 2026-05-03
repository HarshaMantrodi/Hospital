import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { deptData } from '@/data/mockData'
import SectionHeader from '@/components/ui/SectionHeader'

export default function DeptPieChart() {
  return (
    <div className="card p-5">
      <SectionHeader title="Department Mix" subtitle="By specialty" />
      <ResponsiveContainer width="100%" height={170}>
        <PieChart>
          <Pie
            data={deptData}
            cx="50%"
            cy="50%"
            innerRadius={48}
            outerRadius={76}
            dataKey="value"
            paddingAngle={2}
          >
            {deptData.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: 'DM Sans' }}
            formatter={(val, name) => [val, name]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-2">
        {deptData.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
            <span className="text-xs text-slate-500">{d.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
