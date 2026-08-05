import { useState } from 'react'
import { Phone, Calendar, AlertCircle, Clock, Download, PhoneCall, Eye } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'
import { calls } from '@/data/mockData'
import { LANG_FLAGS } from '@/utils/helpers'
import { exportToCSV } from '@/utils/exportUtils'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import KpiCard from '@/components/cards/KpiCard'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import Avatar from '@/components/ui/Avatar'
import FollowUpModal from '@/components/modals/FollowUpModal'

const COLS = ['Ref', 'Caller', 'Phone', 'Language', 'Channel', 'Messages', 'Duration', 'Status', 'Time', '']

export default function Calls() {
  const [search,    setSearch]    = useState('')
  const [filter,    setFilter]    = useState('all')  // all | Booked | Emergency | Info | Cancelled
  const [callBack,  setCallBack]  = useState(null)
  const { showToast } = useApp()
  const { t } = useTranslation()

  const filtered = calls.filter((c) => {
    const matchSearch = c.caller.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
    const matchFilter = filter === 'all' || c.status === filter
    return matchSearch && matchFilter
  })

  function handleExport() {
    exportToCSV(
      filtered.map((c) => ({
        ID: c.id, Caller: c.caller, Phone: c.phone,
        Language: c.lang, Channel: c.channel,
        Duration: c.duration, Status: c.status, Time: c.time,
      })),
      `calls_${new Date().toISOString().slice(0,10)}.csv`
    )
    showToast('Call history exported to CSV', 'success')
  }

  function handleCall(c, e) {
    e?.stopPropagation()
    window.open(`tel:${c.phone.replace(/\s/g,'')}`)
    showToast(`Calling ${c.caller}…`, 'info')
  }

  const KPIS = [
    { icon: Phone,        label: t('calls.total')     || 'Total Calls',         value: String(calls.length),                                            delta: 14, color: '#0ea5b0', bg: 'rgba(14,165,176,0.1)',  delay: 0   },
    { icon: Calendar,     label: t('calls.booked')    || 'Appointments Booked', value: String(calls.filter(c=>c.status==='Booked').length),             delta: 9,  color: '#10b981', bg: 'rgba(16,185,129,0.1)',  delay: 60  },
    { icon: AlertCircle,  label: t('calls.emergency') || 'Emergencies',         value: String(calls.filter(c=>c.status==='Emergency').length),           color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   delay: 120 },
    { icon: Clock,        label: t('calls.avgDuration')|| 'Avg Duration',       value: '3:24',                                                           color: '#38bdf8', bg: 'rgba(56,189,248,0.1)',  delay: 180 },
  ]

  const STATUS_FILTERS = ['all', 'Booked', 'Emergency', 'Info', 'Cancelled']
  const STATUS_COLORS  = { Booked:'#10b981', Emergency:'#ef4444', Info:'#0ea5b0', Cancelled:'#f59e0b' }

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      <div className="card p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <p className="section-title">{t('calls.history') || 'Call History'}</p>
            <p className="section-sub">{filtered.length} calls</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <SearchBar value={search} onChange={setSearch} placeholder="Search calls…" />
            <Button variant="ghost" icon={Download} size="sm" onClick={handleExport}>Export</Button>
          </div>
        </div>

        {/* Status filter pills */}
        <div className="flex gap-2 flex-wrap mb-4">
          {STATUS_FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all"
              style={{
                background:  filter === f ? (f === 'all' ? '#0ea5b0' : STATUS_COLORS[f] || '#0ea5b0') : 'transparent',
                color:       filter === f ? '#fff' : '#64748b',
                borderColor: filter === f ? (STATUS_COLORS[f] || '#0ea5b0') : '#e2e8f0',
              }}>
              {f === 'all' ? 'All' : f}
              {f !== 'all' && (
                <span className="ml-1.5 opacity-70">
                  {calls.filter(c => c.status === f).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f8fafc' }}>
                {COLS.map((h) => <th key={h} className="table-header text-left">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={COLS.length} className="text-center py-10 text-sm text-slate-400">No calls found.</td></tr>
              )}
              {filtered.map((c) => (
                <tr key={c.id} className="table-row"
                  style={{ background: c.status === 'Emergency' ? 'rgba(239,68,68,0.02)' : undefined }}>
                  <td className="table-cell">
                    <code className="text-xs font-bold bg-slate-100 rounded-lg px-2 py-0.5" style={{ color: '#0ea5b0' }}>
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
                    <span className="text-sm">{LANG_FLAGS[c.lang] || '🌐'} {c.lang}</span>
                  </td>
                  <td className="table-cell">
                    <Badge text={c.channel} color={c.channel === 'Twilio' ? '#38bdf8' : '#10d9a0'} />
                  </td>
                  <td className="table-cell text-center">
                    <Badge text={c.messages || '—'} color="#a78bfa" />
                  </td>
                  <td className="table-cell font-semibold text-xs" style={{ fontFamily: "'DM Mono', monospace" }}>
                    {c.duration}
                  </td>
                  <td className="table-cell">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="table-cell text-slate-400 text-xs whitespace-nowrap">{c.time}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" icon={PhoneCall}
                        onClick={(e) => handleCall(c, e)}
                        aria-label={`Call ${c.caller}`} />
                      <Button variant="ghost" size="sm" icon={Eye}
                        onClick={(e) => { e.stopPropagation(); showToast(`Viewing call ${c.id}`, 'info') }}
                        aria-label="View transcript" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {callBack && <FollowUpModal patient={callBack} onClose={() => setCallBack(null)} />}
      </AnimatePresence>
    </div>
  )
}
