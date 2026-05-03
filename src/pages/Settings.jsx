import { useState } from 'react'
import { PhoneCall, BarChart3, CheckCircle, Globe, Eye, Type } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import Button from '@/components/ui/Button'

function Field({ label, value, onChange, type = 'text', hint, readOnly }) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        className="input-base"
        style={readOnly ? { background: '#f8fafc', cursor: 'default' } : {}} />
      {hint && <p className="text-xs text-slate-400 mt-1.5">{hint}</p>}
    </div>
  )
}

function ToggleRow({ label, desc, active, onToggle }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
      <div>
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        {desc && <p className="text-xs text-slate-400 mt-0.5">{desc}</p>}
      </div>
      <button
        onClick={onToggle}
        role="switch"
        aria-checked={active}
        className="relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0"
        style={{ background: active ? '#0ea5b0' : '#e2e8f0' }}
      >
        <span
          className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200"
          style={{ transform: active ? 'translateX(20px)' : 'translateX(0)' }}
        />
      </button>
    </div>
  )
}

const LANG_OPTIONS = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'हिंदी (Hindi)', flag: '🇮🇳' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', flag: '🇮🇳' },
]

export default function Settings() {
  const [sheetsId, setSheetsId] = useState('')
  const [calId, setCalId] = useState('')
  const [antKey, setAntKey] = useState('')
  const [saved, setSaved] = useState(false)

  const { accessibility, toggleHighContrast, toggleLargeText, showToast } = useApp()
  const { t, lang, setLang } = useTranslation()

  function handleSave() {
    setSaved(true)
    showToast(t('settings.saved'), 'success')
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="p-6 max-w-2xl flex flex-col gap-5">
      <p className="text-lg font-bold text-slate-800">{t('settings.title')}</p>

      {/* Language */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Globe size={14} style={{ color: '#0ea5b0' }} />
          <p className="text-sm font-bold text-slate-800">{t('settings.language')}</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {LANG_OPTIONS.map((l) => (
            <button
              key={l.code}
              onClick={() => { setLang(l.code); showToast(`Language changed to ${l.label}`, 'info') }}
              className="flex items-center gap-2 p-3 rounded-xl border transition-all text-sm font-medium"
              style={{
                background: lang === l.code ? 'rgba(14,165,176,0.08)' : '#f8fafc',
                borderColor: lang === l.code ? '#0ea5b0' : '#e2e8f0',
                color: lang === l.code ? '#0ea5b0' : '#475569',
              }}
            >
              <span className="text-lg">{l.flag}</span>
              <span className="text-left leading-tight text-xs">{l.label}</span>
              {lang === l.code && <CheckCircle size={12} className="ml-auto" style={{ color: '#0ea5b0' }} />}
            </button>
          ))}
        </div>
      </div>

      {/* Accessibility */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Eye size={14} style={{ color: '#a78bfa' }} />
          <p className="text-sm font-bold text-slate-800">{t('settings.accessibility')}</p>
        </div>
        <ToggleRow
          label={t('settings.highContrast')}
          desc="Increases contrast for better readability"
          active={accessibility.highContrast}
          onToggle={() => { toggleHighContrast(); showToast(`High contrast ${accessibility.highContrast ? 'disabled' : 'enabled'}`, 'info') }}
        />
        <ToggleRow
          label={t('settings.largeText')}
          desc="Increases font sizes across the app"
          active={accessibility.largeText}
          onToggle={() => { toggleLargeText(); showToast(`Large text ${accessibility.largeText ? 'disabled' : 'enabled'}`, 'info') }}
        />
      </div>

      {/* Twilio */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <PhoneCall size={14} style={{ color: '#0ea5b0' }} />
          <p className="text-sm font-bold text-slate-800">{t('settings.twilio')}</p>
        </div>
        <Field label="Phone Number" value="+1 252 769 4092" onChange={() => {}} readOnly />
        <div className="flex items-center gap-2 text-xs font-medium rounded-xl px-3 py-2.5"
          style={{ background: 'rgba(16,185,129,0.08)', color: '#10b981' }}>
          <CheckCircle size={13} />
          Webhook: POST → /twilio/voice · /twilio/process
        </div>
      </div>

      {/* Google integrations */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={14} style={{ color: '#10b981' }} />
          <p className="text-sm font-bold text-slate-800">{t('settings.google')}</p>
        </div>
        <Field label={t('settings.sheetsId')} value={sheetsId} onChange={setSheetsId}
          hint="From: docs.google.com/spreadsheets/d/[THIS_ID]/edit" />
        <Field label={t('settings.calendarId')} value={calId} onChange={setCalId}
          hint="From Calendar Settings → Integrate calendar" />
        <Field label={t('settings.apiKey')} value={antKey} onChange={setAntKey}
          type="password" hint="For enhanced AI patient summaries (optional)" />
      </div>

      <div className="flex gap-3">
        <Button variant="primary" icon={saved ? CheckCircle : undefined} onClick={handleSave}>
          {saved ? t('settings.saved') : t('settings.save')}
        </Button>
        <Button variant="ghost">{t('settings.reset')}</Button>
      </div>
    </div>
  )
}
