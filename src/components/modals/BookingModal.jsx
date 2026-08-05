import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, User, Phone, Building, Clock, AlertCircle, CheckCircle } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import { parseNaturalDate, isValidFutureDate } from '@/utils/dateParser'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'

const DEPARTMENTS = [
  'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics',
  'Oncology', 'Dermatology', 'Internal Medicine', 'OB/GYN', 'ENT', 'Surgery',
]

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30']

function InputField({ label, icon: Icon, error, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        )}
        <div className={Icon ? 'pl-8' : ''}>{children}</div>
      </div>
      {error && (
        <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
          <AlertCircle size={11} /> {error}
        </p>
      )}
    </div>
  )
}

export default function BookingModal({ onClose, prefillPatient = null, prefillDate = null, prefillTime = null }) {
  const { showToast, addNotification } = useApp()
  const { t } = useTranslation()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const [form, setForm] = useState({
    name:    prefillPatient?.name  || '',
    phone:   prefillPatient?.phone || '',
    dept:    '',
    dateRaw: prefillDate || '',
    time:    prefillTime || '',
    reason:  '',
  })

  // Natural date parsing state
  const [dateSuggestion, setDateSuggestion] = useState(null)
  const [dateConfirmed, setDateConfirmed] = useState(false)

  function handleChange(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: null }))
  }

  // Real-time natural date parsing
  useEffect(() => {
    if (!form.dateRaw) { setDateSuggestion(null); setDateConfirmed(false); return }
    const parsed = parseNaturalDate(form.dateRaw)
    if (parsed) {
      setDateSuggestion(parsed)
      if (!parsed.ambiguous) {
        setDateConfirmed(true)
        if (!form.time && parsed.time) {
          setForm((f) => ({ ...f, time: parsed.time }))
        }
      } else {
        setDateConfirmed(false)
      }
    } else {
      setDateSuggestion(null)
      setDateConfirmed(false)
    }
  }, [form.dateRaw])

  function validateStep1() {
    const e = {}
    if (!form.name.trim()) e.name = 'Patient name is required'
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) e.phone = 'Valid phone required'
    if (!form.dept) e.dept = 'Select a department'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function validateStep2() {
    const e = {}
    const dateToUse = dateSuggestion?.date || form.dateRaw
    if (!dateToUse) { e.dateRaw = 'Date is required'; setErrors(e); return false }
    if (!isValidFutureDate(dateToUse)) { e.dateRaw = 'Date must be today or in the future'; setErrors(e); return false }
    if (!form.time) { e.time = 'Select a time slot'; setErrors(e); return false }
    setErrors({})
    return true
  }

  function handleNext() {
    if (step === 1 && validateStep1()) setStep(2)
    else if (step === 2 && validateStep2()) setStep(3)
  }

  async function handleConfirm() {
    setLoading(true)
    // Simulate API call to backend /api/appointments
    await new Promise((r) => setTimeout(r, 1200))
    setLoading(false)
    setStep(4)

    const ref = Math.random().toString(36).slice(2, 10).toUpperCase()
    showToast(`✅ Appointment booked! Ref: ${ref}`, 'success', 5000)
    addNotification({
      type: 'appointment',
      title: 'New Appointment Booked',
      body: `${form.name} — ${form.dept}, ${dateSuggestion?.date || form.dateRaw} at ${form.time}`,
    })

    setTimeout(() => onClose(), 3000)
  }

  const finalDate = dateSuggestion?.date || form.dateRaw

  return (
    <AnimatePresence>
      <motion.div
        className="booking-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
          initial={{ opacity: 0, scale: 0.93, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 20 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <p className="font-bold text-slate-800">
                {step === 4 ? '✅ Appointment Confirmed!' : 'Book Appointment'}
              </p>
              {step < 4 && (
                <p className="text-xs text-slate-400 mt-0.5">Step {step} of 3</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-100 transition-colors text-slate-400"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Progress bar */}
          {step < 4 && (
            <div className="h-1 bg-slate-100">
              <div
                className="h-full transition-all duration-500"
                style={{
                  width: `${(step / 3) * 100}%`,
                  background: 'linear-gradient(90deg, #0ea5b0, #10d9a0)',
                }}
              />
            </div>
          )}

          <div className="p-6">
            <AnimatePresence mode="wait">
              {/* STEP 1: Patient details */}
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                  className="flex flex-col gap-4">
                  <InputField label="Patient Name" icon={User} error={errors.name}>
                    <input
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Full name"
                      className="input-base pl-8"
                    />
                  </InputField>

                  <InputField label="Phone Number" icon={Phone} error={errors.phone}>
                    <input
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="input-base pl-8"
                    />
                  </InputField>

                  <InputField label="Department" icon={Building} error={errors.dept}>
                    <select
                      value={form.dept}
                      onChange={(e) => handleChange('dept', e.target.value)}
                      className="input-base pl-8 appearance-none"
                    >
                      <option value="">Select department…</option>
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </InputField>

                  <InputField label="Reason (optional)">
                    <textarea
                      value={form.reason}
                      onChange={(e) => handleChange('reason', e.target.value)}
                      placeholder="Brief reason for visit…"
                      rows={2}
                      className="input-base resize-none"
                    />
                  </InputField>
                </motion.div>
              )}

              {/* STEP 2: Date & Time */}
              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                  className="flex flex-col gap-4">

                  <InputField label="Date — type naturally or use YYYY-MM-DD" icon={Calendar} error={errors.dateRaw}>
                    <input
                      value={form.dateRaw}
                      onChange={(e) => handleChange('dateRaw', e.target.value)}
                      placeholder="e.g. tomorrow, next Friday, 3 May, 2025-05-15"
                      className="input-base pl-8"
                      autoFocus
                    />
                  </InputField>

                  {/* Natural date suggestion */}
                  <AnimatePresence>
                    {dateSuggestion && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="rounded-xl p-3.5 flex items-center gap-3"
                        style={{
                          background: dateConfirmed ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)',
                          border: `1px solid ${dateConfirmed ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)'}`,
                        }}
                      >
                        {dateConfirmed
                          ? <CheckCircle size={15} style={{ color: '#10b981', flexShrink: 0 }} />
                          : <AlertCircle size={15} style={{ color: '#f59e0b', flexShrink: 0 }} />}
                        <div className="flex-1">
                          <p className="text-xs font-semibold" style={{ color: dateConfirmed ? '#10b981' : '#f59e0b' }}>
                            {dateConfirmed ? 'Date confirmed:' : 'Did you mean:'}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">{dateSuggestion.suggestion}</p>
                        </div>
                        {!dateConfirmed && (
                          <button
                            onClick={() => { setDateConfirmed(true); setForm((f) => ({ ...f, time: dateSuggestion.time || f.time })) }}
                            className="text-xs font-bold px-2.5 py-1 rounded-lg"
                            style={{ background: '#f59e0b', color: '#fff' }}
                          >
                            Confirm
                          </button>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <InputField label="Time Slot" icon={Clock} error={errors.time}>
                    <div className="grid grid-cols-3 gap-2 mt-1">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => handleChange('time', slot)}
                          className="py-2 rounded-xl text-sm font-medium border transition-all"
                          style={{
                            background: form.time === slot ? '#0ea5b0' : '#f8fafc',
                            color: form.time === slot ? '#fff' : '#475569',
                            borderColor: form.time === slot ? '#0ea5b0' : '#e2e8f0',
                          }}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </InputField>
                </motion.div>
              )}

              {/* STEP 3: Confirm */}
              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                  className="flex flex-col gap-4">
                  <div className="bg-slate-50 rounded-2xl p-4">
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
                      <Avatar name={form.name} size={44} />
                      <div>
                        <p className="font-bold text-slate-800">{form.name}</p>
                        <p className="text-sm text-slate-500">{form.phone}</p>
                      </div>
                    </div>
                    {[
                      { label: 'Department', value: form.dept, color: '#0ea5b0' },
                      { label: 'Date', value: dateSuggestion?.suggestion?.split(' at')[0] || finalDate, color: '#10b981' },
                      { label: 'Time', value: form.time, color: '#38bdf8' },
                      form.reason && { label: 'Reason', value: form.reason, color: '#94a3b8' },
                    ].filter(Boolean).map((row) => (
                      <div key={row.label} className="flex justify-between py-2 text-sm border-b border-slate-100 last:border-0">
                        <span className="text-slate-500 font-medium">{row.label}</span>
                        <span className="font-semibold" style={{ color: row.color }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* STEP 4: Success */}
              {step === 4 && (
                <motion.div key="step4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-6">
                  <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                    style={{ background: 'rgba(16,185,129,0.1)' }}>
                    <CheckCircle size={32} style={{ color: '#10b981' }} />
                  </div>
                  <p className="font-bold text-slate-800 text-lg mb-2">Appointment Booked!</p>
                  <p className="text-sm text-slate-500">
                    {form.name} — {form.dept}<br />
                    {dateSuggestion?.suggestion?.split(' at')[0] || finalDate} at {form.time}
                  </p>
                  <p className="text-xs text-slate-400 mt-3">A confirmation notification has been sent.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          {step < 4 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
              {step > 1
                ? <Button variant="ghost" onClick={() => setStep(step - 1)}>← Back</Button>
                : <Button variant="ghost" onClick={onClose}>Cancel</Button>}
              {step < 3
                ? <Button variant="primary" onClick={handleNext}>Continue →</Button>
                : <Button variant="primary" onClick={handleConfirm} disabled={loading}>
                    {loading ? <span className="spinner w-4 h-4 mr-1 inline-block" /> : null}
                    {loading ? 'Booking…' : 'Confirm Booking'}
                  </Button>}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
