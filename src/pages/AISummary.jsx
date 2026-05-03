import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Search, Volume2, VolumeX, AlertCircle, Heart, Calendar, PhoneCall, RefreshCw } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { useTranslation } from '@/hooks/useTranslation'
import { useSpeech } from '@/hooks/useSpeech'
import { useApp } from '@/context/AppContext'

const SAMPLE_RESULT = {
  name: 'Suresh Reddy', age: 62, dept: 'Oncology', visits: 21, status: 'Critical', lang: 'Hindi',
  summary: `PATIENT BRIEFING — Suresh Reddy\n─────────────────────────────────────\nPhone       : +91 54321 09876\nTotal visits: 21  (Active: 4 | Cancelled: 5)\nDepartments : Oncology, Internal Medicine, Cardiology\n\nMost recent : 2025-04-08 — Oncology (scheduled)\n\nUPCOMING (2):\n  • 2025-05-02 10:30 — Oncology\n  • 2025-05-14 14:00 — Internal Medicine\n\nVISIT HISTORY (last 5):\n  • 2025-04-08 — Oncology [scheduled]\n  • 2025-03-22 — Internal Medicine [done]\n  • 2025-03-01 — Cardiology [done]\n  • 2025-02-14 — Oncology [done]\n  • 2025-01-30 — Oncology [cancelled]\n\n⚠️  High-frequency (21 visits). Multi-department patient.\n📋  Coordinates across Oncology, Internal Medicine, Cardiology.`,
  allergies: ['Penicillin', 'Sulfa drugs'],
  conditions: ['Stage II Lung Cancer', 'Hypertension', 'Type 2 Diabetes'],
  doctorNotes: 'Patient requires priority scheduling. Review Oncology notes before appointment. Cardiology clearance pending.',
}

export default function AISummary() {
  const [phone, setPhone] = useState('+91 54321 09876')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const { t, lang } = useTranslation()
  const { speak, stop: stopSpeech, speaking } = useSpeech()
  const { navigate, showToast } = useApp()

  function handleSearch() {
    if (!phone.trim()) return
    setLoading(true)
    setResult(null)
    setTimeout(() => { setLoading(false); setResult(SAMPLE_RESULT) }, 1500)
  }

  function handleReadAloud() {
    if (speaking) { stopSpeech(); return }
    if (!result) return
    const cleanText = result.summary.replace(/[─•]/g, '').replace(/\n+/g, '. ')
    speak(cleanText, lang)
  }

  function handleBook() {
    showToast('Navigating to book appointment for ' + result?.name, 'info')
    navigate('appointments')
  }

  function handleCall() {
    if (result?.phone || phone) window.open(`tel:${phone}`)
  }

  return (
    <div className="p-6 flex flex-col gap-5">
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Brain size={15} style={{ color: '#0ea5b0' }} />
          <p className="text-sm font-bold text-slate-800">{t('ai.title')}</p>
        </div>
        <div className="flex gap-3">
          <input value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder={t('ai.placeholder')} className="input-base flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
          <Button variant="primary" icon={loading ? RefreshCw : Search} onClick={handleSearch}>
            {loading ? t('ai.generating') : t('ai.generate')}
          </Button>
        </div>
      </div>

      {loading && (
        <div className="card p-12 text-center">
          <div className="w-10 h-10 rounded-full border-2 mx-auto mb-4"
            style={{ borderColor: '#e2e8f0', borderTopColor: '#0ea5b0', animation: 'spin 1s linear infinite' }} />
          <p className="text-sm text-slate-400">{t('ai.loading')}</p>
        </div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <div className="xl:col-span-2 flex flex-col gap-4">
              <div className="card p-5">
                <div className="flex items-center gap-4 p-4 rounded-xl mb-5" style={{ background: '#f8fafc' }}>
                  <Avatar name={result.name} size={52} />
                  <div className="flex-1">
                    <p className="font-bold text-slate-800 text-lg">{result.name}</p>
                    <p className="text-sm text-slate-500">{phone} · Age {result.age}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge text={result.dept} color="#0ea5b0" />
                      <Badge text={`${result.visits} visits`} color="#38bdf8" />
                      <Badge text={result.status} color="#ef4444" />
                    </div>
                  </div>
                  <Button variant={speaking ? 'danger' : 'outline'}
                    icon={speaking ? VolumeX : Volume2} size="sm" onClick={handleReadAloud}>
                    {speaking ? t('ai.stopReading') : t('ai.readAloud')}
                  </Button>
                </div>
                <pre className="text-xs leading-relaxed whitespace-pre-wrap rounded-xl p-4"
                  style={{ background: '#f8fafc', fontFamily: "'DM Mono', monospace", color: '#475569', borderLeft: '3px solid #0ea5b0' }}>
                  {result.summary}
                </pre>
              </div>
              <div className="card p-5">
                <p className="section-title mb-3">📝 {t('ai.doctorNotes')}</p>
                <div className="rounded-xl p-4 text-sm leading-relaxed"
                  style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', color: '#64748b' }}>
                  {result.doctorNotes}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="card p-5">
                <p className="section-title mb-3">⚠️ {t('ai.allergies')}</p>
                <div className="flex flex-col gap-2">
                  {result.allergies.map((a) => (
                    <div key={a} className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                      style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
                      <AlertCircle size={13} style={{ color: '#ef4444' }} />
                      <span className="text-sm font-semibold" style={{ color: '#ef4444' }}>{a}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card p-5">
                <p className="section-title mb-3">🩺 {t('ai.conditions')}</p>
                <div className="flex flex-col gap-2">
                  {result.conditions.map((c) => (
                    <div key={c} className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                      style={{ background: 'rgba(245,158,11,0.06)' }}>
                      <Heart size={13} style={{ color: '#f59e0b' }} />
                      <span className="text-xs text-slate-600">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="primary" icon={Calendar} className="flex-1 justify-center" onClick={handleBook}>
                  {t('ai.book')}
                </Button>
                <Button variant="outline" icon={PhoneCall} className="flex-1 justify-center" onClick={handleCall}>
                  {t('ai.call')}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
