import { calendarBookings, deptColors } from '@/data/mockData'
import Button from '@/components/ui/Button'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00']

export default function Calendar() {
  return (
    <div className="p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-bold text-slate-800">Week Calendar</p>
          <p className="text-sm text-slate-500 mt-0.5">April 28 – May 4, 2025</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm">← Prev</Button>
          <Button variant="primary" size="sm">Today</Button>
          <Button variant="ghost" size="sm">Next →</Button>
        </div>
      </div>

      {/* Grid */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr className="bg-slate-50">
                <th className="table-header text-left w-16" style={{ borderBottom: '1px solid #f1f5f9' }}>
                  Time
                </th>
                {DAYS.map((d) => (
                  <th
                    key={d}
                    className="text-xs font-bold text-slate-700 py-3 px-2"
                    style={{ borderBottom: '1px solid #f1f5f9', borderLeft: '1px solid #f8fafc' }}
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SLOTS.map((slot) => (
                <tr key={slot}>
                  <td
                    className="px-4 py-2 text-xs font-semibold text-slate-400"
                    style={{
                      fontFamily: "'DM Mono', monospace",
                      borderBottom: '1px solid #f8fafc',
                    }}
                  >
                    {slot}
                  </td>
                  {DAYS.map((day) => {
                    const key = `${day}-${slot}`
                    const appt = calendarBookings[key]
                    const color = appt ? (deptColors[appt.dept] || '#0ea5b0') : null

                    return (
                      <td
                        key={day}
                        className="p-1"
                        style={{
                          borderBottom: '1px solid #f8fafc',
                          borderLeft: '1px solid #f8fafc',
                          verticalAlign: 'top',
                          height: 52,
                        }}
                      >
                        {appt ? (
                          <div
                            className="h-full rounded-lg px-2 py-1 cursor-pointer transition-opacity hover:opacity-80"
                            style={{
                              background: `${color}15`,
                              border: `1px solid ${color}30`,
                              borderLeft: `3px solid ${color}`,
                            }}
                          >
                            <p
                              className="text-xs font-bold truncate"
                              style={{ color }}
                            >
                              {appt.name}
                            </p>
                            <p className="text-[10px] text-slate-400">{appt.dept}</p>
                          </div>
                        ) : (
                          <div
                            className="h-full rounded-lg cursor-pointer transition-colors"
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(14,165,176,0.05)' }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                          />
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(deptColors).slice(0, 6).map(([dept, color]) => (
          <div
            key={dept}
            className="flex items-center gap-1.5 bg-white border border-slate-100 rounded-xl px-3 py-1.5 text-xs"
          >
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
            {dept}
          </div>
        ))}
      </div>
    </div>
  )
}
