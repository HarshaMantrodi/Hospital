import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Download, MessageSquare, Brain, PhoneCall, Plus } from 'lucide-react'
import { patients } from '@/data/mockData'
import { LANG_FLAGS, getDeptColor } from '@/utils/helpers'
import { exportPatients } from '@/utils/exportUtils'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import SearchBar from '@/components/ui/SearchBar'
import StatusBadge from '@/components/ui/StatusBadge'
import PatientSummaryPanel from '@/components/modals/PatientSummaryPanel'
import FollowUpModal from '@/components/modals/FollowUpModal'
import BookingModal from '@/components/modals/BookingModal'

export default function Patients() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [followUp, setFollowUp] = useState(null)
  const [bookingFor, setBookingFor] = useState(null)
  const { showToast } = useApp()
  const { t } = useTranslation()

  const filtered = patients.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.dept.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  )

  function handleExport() {
    exportPatients(filtered)
    showToast(t('export.patientsCsv'), 'success')
  }

  function handleCall(p, e) {
    e.stopPropagation()
    window.open(`tel:${p.phone.replace(/\s/g, '')}`)
    showToast(`Calling ${p.name}…`, 'info')
  }

  const cols = ['Patient', 'Phone', 'Department', 'Last Visit', 'Visits', 'Language', 'Status', '']

  return (
    <div className="p-6 flex gap-5" style={{ minHeight: 'calc(100vh - 56px)' }}>
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <div className="card p-5 flex flex-col gap-0 flex-1">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="section-title">{t('patients.title')}</p>
              <p className="section-sub">{filtered.length} patients</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <SearchBar value={search} onChange={setSearch} placeholder={t('patients.search')} />
              <Button variant="ghost" icon={Download} size="sm" onClick={handleExport}>
                {t('patients.export')}
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto -mx-1">
            <table className="w-full" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #f8fafc' }}>
                  {cols.map((h) => <th key={h} className="table-header text-left">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={cols.length} className="text-center py-10 text-sm text-slate-400">
                      {t('patients.noResults')}
                    </td>
                  </tr>
                )}
                {filtered.map((p) => (
                  <tr key={p.id}
                    className="table-row table-row-clickable"
                    onClick={() => setSelected(p)}
                    style={{ background: selected?.id === p.id ? 'rgba(14,165,176,0.04)' : undefined }}>
                    <td className="table-cell">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={p.name} size={30} />
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">{p.name}</p>
                          <p className="text-xs text-slate-400">{t('patients.age') || 'Age'} {p.age}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell text-slate-500 text-xs">{p.phone}</td>
                    <td className="table-cell"><Badge text={p.dept} color={getDeptColor(p.dept)} /></td>
                    <td className="table-cell text-slate-500 text-xs">{p.lastVisit}</td>
                    <td className="table-cell text-center"><Badge text={p.visits} color="#38bdf8" /></td>
                    <td className="table-cell">
                      <span className="text-xs text-slate-600 flex items-center gap-1">
                        {LANG_FLAGS[p.lang] || '🌐'} {p.lang}
                      </span>
                    </td>
                    <td className="table-cell"><StatusBadge status={p.status} /></td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1.5">
                        <Button variant="ghost" size="sm" icon={Brain}
                          onClick={(e) => { e.stopPropagation(); setSelected(p) }}
                          aria-label={t('patients.aiSummary')} />
                        <Button variant="ghost" size="sm" icon={MessageSquare}
                          onClick={(e) => { e.stopPropagation(); setFollowUp(p) }}
                          aria-label={t('patients.followUp')} />
                        <Button variant="ghost" size="sm" icon={PhoneCall}
                          onClick={(e) => handleCall(p, e)}
                          aria-label={t('patients.call')} />
                        <Button variant="primary" size="sm" icon={Plus}
                          onClick={(e) => { e.stopPropagation(); setBookingFor(p) }}
                          aria-label="Book appointment">
                          Book
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <PatientSummaryPanel
            patient={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {followUp && <FollowUpModal patient={followUp} onClose={() => setFollowUp(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {bookingFor && (
          <BookingModal
            prefillPatient={bookingFor}
            onClose={() => setBookingFor(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
