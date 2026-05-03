import { motion } from 'framer-motion'
import { X, Brain, PhoneCall, Calendar, Volume2 } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import { getStatus, getDeptColor } from '@/utils/helpers'

export default function PatientSummaryPanel({ patient, onClose }) {
  if (!patient) return null

  const sc = getStatus(patient.status)

  const rows = [
    { label: 'Primary Dept', value: patient.dept, color: getDeptColor(patient.dept) },
    { label: 'Total Visits', value: patient.visits, color: '#38bdf8' },
    { label: 'Last Visit', value: patient.lastVisit, color: '#64748b' },
    { label: 'Language', value: patient.lang, color: '#a78bfa' },
  ]

  return (
    <motion.div
      key={patient.id}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.25 }}
      className="w-72 flex-shrink-0 flex flex-col gap-3"
    >
      <div className="card p-5 flex flex-col gap-0">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Brain size={14} className="text-teal" style={{ color: '#0ea5b0' }} />
            <span className="text-sm font-bold text-slate-800">AI Patient Summary</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Patient profile */}
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl mb-4">
          <Avatar name={patient.name} size={44} />
          <div>
            <p className="font-bold text-slate-800 text-sm">{patient.name}</p>
            <p className="text-xs text-slate-500">{patient.phone}</p>
            <p className="text-xs text-slate-400 mt-0.5">Age {patient.age}</p>
          </div>
        </div>

        {/* Detail rows */}
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex justify-between items-center py-2 border-b border-slate-50"
          >
            <span className="text-xs text-slate-500">{r.label}</span>
            <span className="text-xs font-bold" style={{ color: r.color }}>
              {r.value}
            </span>
          </div>
        ))}

        <div className="flex justify-between items-center py-2 border-b border-slate-50">
          <span className="text-xs text-slate-500">Status</span>
          <StatusBadge status={patient.status} />
        </div>

        {/* AI notes */}
        <div
          className="mt-3 rounded-xl p-3"
          style={{
            background: 'rgba(14,165,176,0.06)',
            border: '1px solid rgba(14,165,176,0.15)',
          }}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <Brain size={12} style={{ color: '#0ea5b0' }} />
            <span className="text-xs font-bold" style={{ color: '#0ea5b0' }}>AI Notes</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Patient visits {patient.dept} regularly.{' '}
            {patient.visits > 10
              ? 'High-frequency — consider follow-up protocol.'
              : 'Routine patient — no unusual patterns detected.'}
            {patient.status === 'Critical' &&
              ' ⚠️ Critical — priority scheduling recommended.'}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-3">
          <Button variant="primary" icon={PhoneCall} size="sm" className="flex-1 justify-center">
            Call
          </Button>
          <Button variant="outline" icon={Calendar} size="sm" className="flex-1 justify-center">
            Book
          </Button>
        </div>
        <button
          className="mt-2 w-full flex items-center justify-center gap-2 text-xs text-slate-500
                     border border-slate-200 rounded-xl py-2 hover:bg-slate-50 transition-colors"
        >
          <Volume2 size={12} /> Read Summary Aloud
        </button>
      </div>
    </motion.div>
  )
}
