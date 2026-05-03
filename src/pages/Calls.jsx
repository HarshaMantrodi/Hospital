import { useState } from 'react'
import { Phone, Calendar, AlertCircle, Clock } from 'lucide-react'
import { calls } from '@/data/mockData'
import { LANG_FLAGS } from '@/utils/helpers'
import KpiCard from '@/components/cards/KpiCard'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import StatusBadge from '@/components/ui/StatusBadge'
import Avatar from '@/components/ui/Avatar'

const STATUS_COLORS = {
  Booked: '#10b981',
  Emergency: '#ef4444',
  Info: '#0ea5b0',
  Cancelled: '#f59e0b',
}

const KPIS = [
  { icon: Phone, label: 'Total Calls', value: '278', delta: 14, color: '#0ea5b0', bg: 'rgba(14,165,176,0.1)' },
  { icon: Calendar, label: 'Appointments Booked', value: '142', delta: 9, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  { icon: AlertCircle, label: 'Emergencies', value: '6', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  { icon: Clock, label: 'Avg Duration', value: '3:24', color: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
]

const COLS = ['Ref', 'Caller', 'Phone', 'Language', 'Channel', 'Duration', 'Status', 'Time']

export default function Calls() {
  const [search, setSearch] = useState('')

  const filtered = calls.filter(
    (c) =>
      c.caller.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  )

  return (
    <div className="p-6 flex flex-col gap-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map((k, i) => (
          <KpiCard key={k.label} {...k} delay={i * 60} />
        ))}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="section-title">Call History</p>
            <p className="section-sub">All inbound calls</p>
          </div>
          <SearchBar value={search} onChange={setSearch} placeholder="Search calls…" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f8fafc' }}>
                {COLS.map((h) => (
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="table-row">
                  <td className="table-cell">
                    <code className="text-xs font-bold bg-slate-100 rounded-lg px-2 py-0.5 text-teal" style={{ color: '#0ea5b0' }}>
                      {c.id}
                    </code>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={c.caller} size={28} />
                      <span className="font-semibold text-sm text-slate-800">{c.caller}</span>
                    </div>
                  </td>
                  <td className="table-cell text-slate-500 text-xs">{c.phone}</td>
                  <td className="table-cell">
                    <span className="text-sm">
                      {LANG_FLAGS[c.lang] || '🌐'} {c.lang}
                    </span>
                  </td>
                  <td className="table-cell">
                    <Badge
                      text={c.channel}
                      color={c.channel === 'Twilio' ? '#38bdf8' : '#10d9a0'}
                    />
                  </td>
                  <td
                    className="table-cell font-semibold text-xs"
                    style={{ fontFamily: "'DM Mono', monospace" }}
                  >
                    {c.duration}
                  </td>
                  <td className="table-cell">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="table-cell text-slate-400 text-xs">{c.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
