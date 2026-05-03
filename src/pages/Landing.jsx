import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, PhoneCall, Sparkles } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'

const DEMO_PHRASES = {
  en: ['Book Cardiology appointment…', 'Check my appointment status…', 'What are hospital hours?', 'I need emergency help!'],
  hi: ['हृदय रोग विभाग में अपॉइंटमेंट बुक करें…', 'मेरी अपॉइंटमेंट चेक करें…', 'अस्पताल का समय क्या है?', 'मुझे आपातकालीन मदद चाहिए!'],
  kn: ['ಹೃದ್ರೋಗ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್…', 'ನನ್ನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಪರಿಶೀಲಿಸಿ…', 'ಆಸ್ಪತ್ರೆ ಸಮಯ ಏನು?', 'ತುರ್ತು ಸಹಾಯ ಬೇಕು!'],
}

function useTypingEffect(phrases) {
  const [text, setText] = useState('')
  useEffect(() => {
    let cur = 0, i = 0, adding = true
    const tick = setInterval(() => {
      const target = phrases[cur]
      if (adding) { i++; setText(target.slice(0, i)); if (i >= target.length) adding = false }
      else { i--; setText(target.slice(0, i)); if (i === 0) { adding = true; cur = (cur + 1) % phrases.length } }
    }, 68)
    return () => clearInterval(tick)
  }, [phrases])
  return text
}

const LANG_OPTIONS = [
  { code: 'en', label: 'EN' }, { code: 'hi', label: 'HI' }, { code: 'kn', label: 'KN' },
]

export default function Landing({ onEnter }) {
  const { navigate, enterApp } = useApp()
  const { t, lang, setLang } = useTranslation()
  const typed = useTypingEffect(DEMO_PHRASES[lang] || DEMO_PHRASES.en)

  const FEATURE_CARDS = [
    {
      icon: '🎤', titleKey: 'landing.features.voice.title', descKey: 'landing.features.voice.desc',
      color: '#0ea5b0',
      onClick: () => { enterApp(); navigate('voice') },
    },
    {
      icon: '🌐', titleKey: 'landing.features.lang.title', descKey: 'landing.features.lang.desc',
      color: '#10d9a0',
      onClick: null, // language switch handled in nav
    },
    {
      icon: '📅', titleKey: 'landing.features.booking.title', descKey: 'landing.features.booking.desc',
      color: '#38bdf8',
      onClick: () => { enterApp(); navigate('appointments') },
    },
    {
      icon: '🧠', titleKey: 'landing.features.summary.title', descKey: 'landing.features.summary.desc',
      color: '#a78bfa',
      onClick: () => { enterApp(); navigate('ai') },
    },
    {
      icon: '📊', titleKey: 'landing.features.analytics.title', descKey: 'landing.features.analytics.desc',
      color: '#f59e0b',
      onClick: () => { enterApp(); navigate('analytics') },
    },
    {
      icon: '🚨', titleKey: 'landing.features.emergency.title', descKey: 'landing.features.emergency.desc',
      color: '#f43f5e',
      onClick: () => window.open('tel:+12527694092'),
    },
  ]

  return (
    <div className="min-h-screen overflow-x-hidden"
      style={{ background: 'linear-gradient(160deg, #0a1628 0%, #0d2545 45%, #081830 100%)', fontFamily: "'DM Sans', system-ui, sans-serif" }}>

      {/* Skip to content for accessibility */}
      <a href="#main-content" className="skip-to-content">Skip to main content</a>

      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-5 md:px-12" role="navigation" aria-label="Main navigation">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{ background: 'linear-gradient(135deg, #0ea5b0, #10d9a0)' }}>🏥</div>
          <span className="text-white font-bold text-base">A-Z Hospital AI</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Language switcher */}
          <div className="hidden md:flex gap-1" role="group" aria-label="Language selector">
            {LANG_OPTIONS.map((l) => (
              <button key={l.code} onClick={() => setLang(l.code)}
                className="text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all"
                aria-pressed={lang === l.code}
                style={{
                  background: lang === l.code ? '#0ea5b0' : 'transparent',
                  color: lang === l.code ? '#fff' : '#14c8d4',
                  border: `1px solid ${lang === l.code ? '#0ea5b0' : 'rgba(14,165,176,0.35)'}`,
                }}>
                {l.label}
              </button>
            ))}
          </div>
          <a href="tel:+12527694092" className="text-slate-400 text-sm no-underline hidden md:flex items-center gap-1.5">
            📞 +1 252 769 4092
          </a>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={onEnter}
            className="text-white text-sm font-bold px-5 py-2 rounded-xl border-none cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #0ea5b0, #14c8d4)', boxShadow: '0 4px 20px rgba(14,165,176,0.45)', fontFamily: 'DM Sans, sans-serif' }}>
            {t('landing.openDashboard')}
          </motion.button>
        </div>
      </nav>

      {/* Hero */}
      <main id="main-content" className="max-w-5xl mx-auto px-8 py-16 text-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-7"
          style={{ background: 'rgba(14,165,176,0.12)', border: '1px solid rgba(14,165,176,0.3)' }}>
          <Sparkles size={12} style={{ color: '#14c8d4' }} />
          <span className="text-xs font-semibold" style={{ color: '#14c8d4' }}>{t('landing.tagline')}</span>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.1 }}
          className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6"
          style={{ fontFamily: "'Playfair Display', serif", letterSpacing: '-1.5px' }}>
          {t('landing.headline')}{' '}
          <span className="teal-gradient-text">{t('landing.headlineAccent')}</span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg text-slate-400 max-w-xl mx-auto mb-10 leading-relaxed">
          {t('landing.subheadline')}
        </motion.p>

        {/* CTA buttons */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3 }}
          className="flex flex-wrap gap-4 justify-center mb-14">
          <motion.button whileHover={{ scale: 1.04, boxShadow: '0 8px 36px rgba(14,165,176,0.55)' }} whileTap={{ scale: 0.97 }}
            onClick={onEnter}
            className="flex items-center gap-2 text-white font-bold text-base px-8 py-3.5 rounded-xl border-none cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #0ea5b0, #10d9a0)', boxShadow: '0 6px 28px rgba(14,165,176,0.45)', fontFamily: 'DM Sans, sans-serif' }}>
            <Zap size={16} /> {t('landing.tryDemo')}
          </motion.button>
          <motion.a whileHover={{ scale: 1.03 }} href="tel:+12527694092"
            className="flex items-center gap-2 text-white font-semibold text-base px-8 py-3.5 rounded-xl no-underline"
            style={{ background: 'transparent', border: '1.5px solid rgba(255,255,255,0.18)' }}>
            <PhoneCall size={16} /> {t('landing.call')}
          </motion.a>
        </motion.div>

        {/* Live demo box */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}
          className="max-w-lg mx-auto rounded-2xl p-6 mb-16"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(10px)' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex gap-1 items-center h-6">
              {[4, 8, 14, 20, 16, 10, 6, 12].map((h, i) => (
                <div key={i} className="rounded-sm voice-wave-bar active"
                  style={{ width: 3, height: h, background: '#0ea5b0', '--wave-dur': `${0.5 + i * 0.1}s`, animationDelay: `${i * 0.07}s` }} />
              ))}
            </div>
            <span className="text-xs font-semibold" style={{ color: '#14c8d4' }}>{t('landing.voiceLive')}</span>
          </div>
          <div className="rounded-xl p-4 text-left text-sm min-h-11"
            style={{ background: 'rgba(255,255,255,0.05)', borderLeft: '2px solid #0ea5b0', color: '#cbd5e1', fontFamily: "'DM Mono', monospace" }}>
            {typed}<span style={{ animation: 'pulseSoft 1s infinite' }}>|</span>
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            {['Book Appointment', 'Check Status', 'Hospital Info', 'Emergency'].map((l) => (
              <span key={l} className="text-[10px] font-semibold px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(14,165,176,0.15)', color: '#14c8d4' }}>{l}</span>
            ))}
          </div>
        </motion.div>

        {/* Feature cards — clickable, navigate */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto" role="list">
          {FEATURE_CARDS.map((f, i) => (
            <motion.div key={f.titleKey}
              role="listitem"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08 }}
              className="text-left p-5 rounded-2xl transition-all duration-200 cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
              onClick={f.onClick || undefined}
              whileHover={{ scale: 1.02, borderColor: `${f.color}50` }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${f.color}50` }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)' }}
              tabIndex={f.onClick ? 0 : -1}
              onKeyDown={(e) => { if (e.key === 'Enter' && f.onClick) f.onClick() }}
              aria-label={t(f.titleKey)}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3"
                style={{ background: `${f.color}18` }}>
                {f.icon}
              </div>
              <p className="text-white font-bold text-sm mb-1.5">{t(f.titleKey)}</p>
              <p className="text-slate-500 text-xs leading-relaxed">{t(f.descKey)}</p>
              {f.onClick && (
                <p className="text-xs mt-2 font-semibold" style={{ color: f.color }}>Open →</p>
              )}
            </motion.div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 px-8 text-xs text-slate-600"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: 48 }}>
        City General Hospital · AI Voice Agent v3.0 · Railway Deployed · +1 252 769 4092
      </footer>
    </div>
  )
}
