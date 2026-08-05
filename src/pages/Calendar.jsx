import { useState, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { deptColors } from '@/data/mockData'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import Button from '@/components/ui/Button'
import BookingModal from '@/components/modals/BookingModal'

const SLOTS   = ['08:00','09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00']
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const DAY_FULL  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']

// Generate a week's worth of sample appointments deterministically
function generateWeekAppts(weekStart) {
  const base = [
    { name: 'Arjun Sharma',  dept: 'Cardiology',    dayOffset: 1, slot: '10:00' },
    { name: 'Priya Nair',    dept: 'Pediatrics',     dayOffset: 1, slot: '14:30' },
    { name: 'Ravi Kumar',    dept: 'Neurology',      dayOffset: 2, slot: '09:00' },
    { name: 'Meera Iyer',    dept: 'Orthopedics',    dayOffset: 2, slot: '11:00' },
    { name: 'Anita Desai',   dept: 'Cardiology',     dayOffset: 3, slot: '10:30' },
    { name: 'Suresh Reddy',  dept: 'Oncology',       dayOffset: 4, slot: '14:00' },
    { name: 'Vikram Singh',  dept: 'Dermatology',    dayOffset: 5, slot: '09:30' },
    { name: 'Fatima Khan',   dept: 'OB/GYN',         dayOffset: 5, slot: '11:00' },
  ]
  const result = {}
  base.forEach(({ name, dept, dayOffset, slot }) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + dayOffset)
    const key = `${d.toDateString()}|${slot}`
    result[key] = { name, dept }
  })
  return result
}

function getMonday(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

export default function Calendar() {
  const [weekStart, setWeekStart]   = useState(() => getMonday(new Date()))
  const [bookingOpen, setBookingOpen] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const { showToast } = useApp()
  const { t } = useTranslation()

  // Week days Mon–Sun
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart])

  // Appointment lookup for this week
  const appts = useMemo(() => generateWeekAppts(weekStart), [weekStart])

  const today = new Date(); today.setHours(0, 0, 0, 0)

  function prevWeek() { setWeekStart((d) => addDays(d, -7)) }
  function nextWeek() { setWeekStart((d) => addDays(d, 7)) }
  function goToday()  { setWeekStart(getMonday(new Date())) }

  const weekLabel = (() => {
    const end = addDays(weekStart, 6)
    if (weekStart.getMonth() === end.getMonth()) {
      return `${MONTH_NAMES[weekStart.getMonth()]} ${weekStart.getDate()}–${end.getDate()}, ${weekStart.getFullYear()}`
    }
    return `${MONTH_NAMES[weekStart.getMonth()]} ${weekStart.getDate()} – ${MONTH_NAMES[end.getMonth()]} ${end.getDate()}, ${weekStart.getFullYear()}`
  })()

  function handleSlotClick(day, slot) {
    const isPast = day < today
    if (isPast) { showToast('Cannot book past dates', 'warning'); return }
    setSelectedSlot({ date: day, slot })
    setBookingOpen(true)
  }

  function isToday(day) {
    return day.toDateString() === today.toDateString()
  }

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-lg font-bold text-slate-800">{t('nav.calendar') || 'Calendar'}</p>
          <p className="text-sm text-slate-500 mt-0.5">{weekLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prevWeek}
            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 transition-all"
            aria-label="Previous week">
            <ChevronLeft size={16} />
          </button>
          <Button variant="primary" size="sm" onClick={goToday}>Today</Button>
          <button onClick={nextWeek}
            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 transition-all"
            aria-label="Next week">
            <ChevronRight size={16} />
          </button>
          <Button variant="outline" size="sm" icon={Plus} onClick={() => setBookingOpen(true)}>
            New Appointment
          </Button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th className="py-3 px-4 text-left" style={{ width: 72, borderBottom: '1px solid #f1f5f9' }}>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Time</span>
                </th>
                {weekDays.map((day) => {
                  const isTod = isToday(day)
                  return (
                    <th key={day.toISOString()}
                      className="py-3 px-2 text-center"
                      style={{ borderBottom: '1px solid #f1f5f9', borderLeft: '1px solid #f8fafc' }}>
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase">
                          {DAY_NAMES[day.getDay()]}
                        </span>
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition-colors"
                          style={{
                            background: isTod ? '#0ea5b0' : 'transparent',
                            color:      isTod ? '#fff'    : '#334155',
                          }}>
                          {day.getDate()}
                        </div>
                      </div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {SLOTS.map((slot) => (
                <tr key={slot} style={{ borderBottom: '1px solid #f8fafc' }}>
                  {/* Time label */}
                  <td className="px-4 py-1.5 text-xs font-semibold text-slate-400"
                    style={{ fontFamily: "'DM Mono', monospace", borderBottom: '1px solid #f8fafc', verticalAlign: 'top', paddingTop: 10 }}>
                    {slot}
                  </td>

                  {weekDays.map((day) => {
                    const key  = `${day.toDateString()}|${slot}`
                    const appt = appts[key]
                    const color = appt ? (deptColors[appt.dept] || '#0ea5b0') : null
                    const isPast = day < today

                    return (
                      <td key={day.toISOString()}
                        style={{
                          borderLeft: '1px solid #f8fafc',
                          verticalAlign: 'top',
                          height: 52,
                          padding: 3,
                          opacity: isPast ? 0.6 : 1,
                        }}>
                        {appt ? (
                          <div
                            className="h-full rounded-lg px-2 py-1.5 cursor-pointer transition-all hover:opacity-80 hover:shadow-sm"
                            style={{
                              background:  `${color}15`,
                              border:      `1px solid ${color}35`,
                              borderLeft:  `3px solid ${color}`,
                            }}
                            onClick={() => showToast(`${appt.name} — ${appt.dept} at ${slot}`, 'info')}
                          >
                            <p className="text-xs font-bold truncate leading-tight" style={{ color }}>
                              {appt.name}
                            </p>
                            <p className="text-[10px] text-slate-400 leading-tight">{appt.dept}</p>
                          </div>
                        ) : (
                          <div
                            className="h-full rounded-lg transition-colors cursor-pointer group"
                            style={{ minHeight: 44 }}
                            onClick={() => handleSlotClick(day, slot)}
                            title={isPast ? 'Past date' : `Book ${DAY_FULL[day.getDay()]} at ${slot}`}
                          >
                            {!isPast && (
                              <div className="w-full h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Plus size={12} style={{ color: '#0ea5b0' }} />
                              </div>
                            )}
                          </div>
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
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs text-slate-500 font-semibold mr-1">Departments:</span>
        {Object.entries(deptColors).slice(0, 7).map(([dept, color]) => (
          <div key={dept}
            className="flex items-center gap-1.5 bg-white border border-slate-100 rounded-xl px-3 py-1 text-xs font-medium text-slate-600">
            <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: color }} />
            {dept}
          </div>
        ))}
      </div>

      {/* Booking modal */}
      <AnimatePresence>
        {bookingOpen && (
          <BookingModal
            onClose={() => { setBookingOpen(false); setSelectedSlot(null) }}
            prefillDate={selectedSlot
              ? `${selectedSlot.date.getFullYear()}-${String(selectedSlot.date.getMonth()+1).padStart(2,'0')}-${String(selectedSlot.date.getDate()).padStart(2,'0')}`
              : null}
            prefillTime={selectedSlot?.slot || null}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
