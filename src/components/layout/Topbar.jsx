import { useState } from 'react'
import { Menu, Accessibility } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import NotificationDropdown from '@/components/ui/NotificationDropdown'

const LANG_OPTIONS = [
  { code: 'en', label: 'EN', full: 'English' },
  { code: 'hi', label: 'HI', full: 'Hindi' },
  { code: 'kn', label: 'KN', full: 'Kannada' },
]

const PAGE_TITLE_KEYS = {
  dashboard: 'nav.dashboard',
  appointments: 'nav.appointments',
  patients: 'nav.patients',
  calls: 'nav.calls',
  analytics: 'nav.analytics',
  ai: 'nav.ai',
  voice: 'nav.voice',
  calendar: 'nav.calendar',
  settings: 'nav.settings',
}

export default function Topbar({ active, onMenuToggle }) {
  const { lang, setLang, t } = useTranslation()
  const { accessibility, toggleHighContrast, toggleLargeText } = useApp()
  const [a11yOpen, setA11yOpen] = useState(false)
  const titleKey = PAGE_TITLE_KEYS[active] || 'nav.dashboard'

  return (
    <div
      className="h-14 bg-white flex items-center px-4 gap-2 sticky top-0 z-40"
      style={{ borderBottom: '1px solid #f1f5f9', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}
    >
      <button
        onClick={onMenuToggle}
        className="text-slate-400 hover:text-slate-600 p-1.5 transition-colors rounded-lg hover:bg-slate-100"
        aria-label="Toggle sidebar"
      >
        <Menu size={18} />
      </button>

      <p className="text-sm font-bold text-slate-800 flex-1 truncate">{t(titleKey)}</p>

      <div className="hidden lg:flex items-center gap-2">
        <a href="tel:+12527694092"
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl no-underline hover:opacity-80 transition-opacity"
          style={{ background: 'rgba(14,165,176,0.08)', color: '#0ea5b0' }}>
          📞 +1 252 769 4092
        </a>
        <a href="tel:+12527694092"
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl no-underline hover:opacity-80 transition-opacity"
          style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444' }}>
          🚨 {t('topbar.erLine')}
        </a>
      </div>

      <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: 'rgba(16,185,129,0.1)' }}>
        <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#10b981', animation: 'pulseSoft 2s ease-in-out infinite' }} />
        <span className="text-xs font-bold" style={{ color: '#10b981' }}>{t('topbar.aiLive')}</span>
      </div>

      <div className="flex items-center gap-1">
        {LANG_OPTIONS.map((l) => (
          <button key={l.code} onClick={() => setLang(l.code)} title={l.full}
            className="text-[10px] font-bold rounded-lg px-2 py-1 transition-all duration-150 border"
            style={{
              background: lang === l.code ? '#0ea5b0' : 'transparent',
              color: lang === l.code ? '#ffffff' : '#94a3b8',
              borderColor: lang === l.code ? '#0ea5b0' : '#e2e8f0',
              transform: lang === l.code ? 'scale(1.05)' : 'scale(1)',
            }}>
            {l.label}
          </button>
        ))}
      </div>

      <div className="relative">
        <button onClick={() => setA11yOpen((o) => !o)}
          className="p-2 rounded-xl transition-colors hover:bg-slate-100 relative"
          aria-label="Accessibility"
          style={{ color: (accessibility.highContrast || accessibility.largeText) ? '#0ea5b0' : '#94a3b8' }}>
          <Accessibility size={17} />
          {(accessibility.highContrast || accessibility.largeText) && (
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ background: '#0ea5b0' }} />
          )}
        </button>
        {a11yOpen && (
          <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 p-2"
            onMouseLeave={() => setA11yOpen(false)}>
            <p className="text-xs font-bold text-slate-600 px-2 py-1.5">{t('accessibility.title')}</p>
            {[
              { label: t('accessibility.highContrast'), active: accessibility.highContrast, toggle: toggleHighContrast },
              { label: t('accessibility.largeText'), active: accessibility.largeText, toggle: toggleLargeText },
            ].map((item) => (
              <button key={item.label} onClick={() => { item.toggle(); setA11yOpen(false) }}
                className="w-full flex items-center justify-between px-2 py-2 rounded-xl text-xs font-medium hover:bg-slate-50 transition-colors"
                style={{ color: item.active ? '#0ea5b0' : '#475569' }}>
                <span>{item.label}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ background: item.active ? '#0ea5b010' : '#f1f5f9', color: item.active ? '#0ea5b0' : '#94a3b8' }}>
                  {item.active ? t('accessibility.enabled') : t('accessibility.disabled')}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <NotificationDropdown />

      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
        style={{ background: 'rgba(14,165,176,0.15)', color: '#0ea5b0' }}>
        A
      </div>
    </div>
  )
}
