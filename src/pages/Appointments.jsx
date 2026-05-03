import { useState } from 'react'
import { Calendar, CheckCircle, X, Plus, Eye, Trash2, Download } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'
import { appointments } from '@/data/mockData'
import { getDeptColor } from '@/utils/helpers'
import { exportAppointments } from '@/utils/exportUtils'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import KpiCard from '@/components/cards/KpiCard'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import Avatar from '@/components/ui/Avatar'
import BookingModal from '@/components/modals/BookingModal'

const COLS = ['Ref', 'Patient', 'Department', 'Date', 'Time', 'Doctor', 'Status', '']

export default function Appointments() {
  const [search, setSearch] = useState('')
  const [bookingOpen, setBookingOpen] = useState(false)
  const { showToast } = useApp()
  const { t } = useTranslation()

  const filtered = appointments.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.dept.toLowerCase().includes(search.toLowerCase())
  )

  function handleExport() {
    exportAppointments(filtered)
    showToast(t('export.appointmentsExcel'), 'success')
  }

  const KPIS = [
    { icon: Calendar, label: t('appointments.today') || "Today's Appointments", value: '12', color: '#0ea5b0', bg: 'rgba(14,165,176,0.1)' },
    { icon: CheckCircle, label: t('appointments.confirmed') || 'Confirmed', value: '9', delta: 2, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    { icon: X, label: t('appointments.cancellations') || 'Cancellations', value: '3', delta: -1, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  ]

  return (
    <div className="p-6 flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-4">
        {KPIS.map((k, i) => <KpiCard key={k.label} {...k} delay={i * 60} />)}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="section-title">{t('appointments.management') || 'Appointment Management'}</p>
            <p className="section-sub">{filtered.length} {t('appointments.appointments') || 'appointments'}</p>
          </div>
          <div className="flex items-center gap-2">
            <SearchBar value={search} onChange={setSearch} placeholder={t('appointments.search') || 'Search…'} />
            <Button variant="ghost" icon={Download} size="sm" onClick={handleExport}>
              {t('appointments.export') || 'Export'}
            </Button>
            <Button variant="primary" icon={Plus} size="sm" onClick={() => setBookingOpen(true)}>
              {t('appointments.new') || 'New'}
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f8fafc' }}>
                {COLS.map((h) => <th key={h} className="table-header text-left">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="table-row">
                  <td className="table-cell">
                    <code className="text-xs font-bold bg-slate-100 rounded-lg px-2 py-0.5" style={{ color: '#0ea5b0' }}>{a.id}</code>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={a.name} size={28} />
                      <span className="font-semibold text-sm text-slate-800">{a.name}</span>
                    </div>
                  </td>
                  <td className="table-cell"><Badge text={a.dept} color={getDeptColor(a.dept)} /></td>
                  <td className="table-cell text-slate-500 text-xs">{a.date}</td>
                  <td className="table-cell font-bold text-slate-700">{a.time}</td>
                  <td className="table-cell text-slate-500 text-xs">{a.doctor}</td>
                  <td className="table-cell"><StatusBadge status={a.status} /></td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" icon={Eye} aria-label="View" />
                      <Button variant="danger" size="sm" icon={Trash2} aria-label="Cancel" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Natural date tip */}
      <div className="card p-4" style={{ background: 'rgba(14,165,176,0.04)', borderColor: 'rgba(14,165,176,0.2)' }}>
        <div className="flex gap-3 items-start">
          <span className="text-lg flex-shrink-0">💡</span>
          <div>
            <p className="text-sm font-bold text-slate-700 mb-1">Natural Date Handling</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              In the booking form, type <strong>"tomorrow"</strong>, <strong>"next Friday"</strong>, or <strong>"3 May"</strong> — the AI confirms:{' '}
              <em>"Did you mean Friday 3rd May at 9:00 AM?"</em> before booking.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {bookingOpen && <BookingModal onClose={() => setBookingOpen(false)} />}
      </AnimatePresence>
    </div>
  )
}
