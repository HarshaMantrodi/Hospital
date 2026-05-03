import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, Phone, MessageSquare } from 'lucide-react'
import { useState } from 'react'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'

export default function FollowUpModal({ patient, onClose }) {
  const [mode, setMode] = useState('sms')
  const [msg, setMsg] = useState('')
  const [sent, setSent] = useState(false)

  function handleSend() {
    if (!msg.trim()) return
    setSent(true)
    setTimeout(() => { setSent(false); onClose() }, 1800)
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.45)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <p className="font-bold text-slate-800 text-sm">Send Follow-up</p>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          </div>

          <div className="p-5 flex flex-col gap-4">
            {/* Patient info */}
            {patient && (
              <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-3">
                <Avatar name={patient.name} size={38} />
                <div>
                  <p className="font-semibold text-sm text-slate-800">{patient.name}</p>
                  <p className="text-xs text-slate-500">{patient.phone}</p>
                </div>
              </div>
            )}

            {/* Mode tabs */}
            <div className="flex gap-2">
              {['sms', 'call'].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border transition-all ${
                    mode === m
                      ? 'border-teal bg-teal/5 text-teal'
                      : 'border-slate-200 text-slate-500 hover:border-teal/50'
                  }`}
                  style={{ color: mode === m ? '#0ea5b0' : undefined }}
                >
                  {m === 'sms' ? <MessageSquare size={13} /> : <Phone size={13} />}
                  {m === 'sms' ? 'Send SMS' : 'Schedule Call'}
                </button>
              ))}
            </div>

            {/* Message */}
            {mode === 'sms' && (
              <textarea
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Type your follow-up message…"
                rows={4}
                className="input-base resize-none text-sm"
              />
            )}
            {mode === 'call' && (
              <div className="flex flex-col gap-2">
                <input
                  type="date"
                  className="input-base"
                  defaultValue="2025-05-05"
                />
                <input
                  type="time"
                  className="input-base"
                  defaultValue="10:00"
                />
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button
                variant="primary"
                icon={sent ? undefined : Send}
                onClick={handleSend}
              >
                {sent ? '✓ Sent!' : mode === 'sms' ? 'Send Message' : 'Schedule Call'}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
