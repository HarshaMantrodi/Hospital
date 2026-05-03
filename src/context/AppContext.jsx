import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import en from '@/i18n/en.json'
import hi from '@/i18n/hi.json'
import kn from '@/i18n/kn.json'

const TRANSLATIONS = { en, hi, kn }

const INITIAL_NOTIFICATIONS = [
  { id: 1, type: 'appointment', title: 'New Appointment Booked', body: 'Arjun Sharma — Cardiology, May 2 at 10:00', time: '2m ago', read: false },
  { id: 2, type: 'emergency', title: '🚨 Emergency Call Detected', body: 'Incoming call from +91 765xx — chest pain reported', time: '8m ago', read: false },
  { id: 3, type: 'reminder', title: 'Appointment Reminder', body: 'Priya Nair — Pediatrics, today at 11:30 AM', time: '15m ago', read: false },
  { id: 4, type: 'system', title: 'AI Summary Generated', body: 'Patient summary for Suresh Reddy is ready', time: '1h ago', read: true },
  { id: 5, type: 'appointment', title: 'Appointment Cancelled', body: 'Suresh Reddy cancelled Oncology slot', time: '2h ago', read: true },
]

// ── HELPERS ──────────────────────────────────────────────────────
function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj)
}

// ── CONTEXT ───────────────────────────────────────────────────────
const AppContext = createContext(null)

export function AppProvider({ children }) {
  // ── Language ──────────────────────────────────────────────────
  const [lang, setLangState] = useState(() => {
    return localStorage.getItem('hz_lang') || 'en'
  })

  const setLang = useCallback((code) => {
    setLangState(code)
    localStorage.setItem('hz_lang', code)
  }, [])

  // Translate function: t('nav.dashboard')
  const t = useCallback((key) => {
    const translations = TRANSLATIONS[lang] || TRANSLATIONS.en
    const val = getNestedValue(translations, key)
    if (val) return val
    // Fallback to English
    return getNestedValue(TRANSLATIONS.en, key) || key
  }, [lang])

  // ── Navigation ─────────────────────────────────────────────────
  const [activePage, setActivePage] = useState('dashboard')
  const [view, setView] = useState('landing')

  const navigate = useCallback((page) => {
    setActivePage(page)
    setView('app')
  }, [])

  const enterApp = useCallback(() => setView('app'), [])

  // ── Notifications ──────────────────────────────────────────────
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [notifOpen, setNotifOpen] = useState(false)

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const markRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }, [])

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => [
      { id: Date.now(), read: false, time: 'just now', ...notif },
      ...prev,
    ])
  }, [])

  // ── Accessibility ──────────────────────────────────────────────
  const [accessibility, setAccessibility] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hz_a11y')) || {
        highContrast: false,
        largeText: false,
      }
    } catch {
      return { highContrast: false, largeText: false }
    }
  })

  const toggleHighContrast = useCallback(() => {
    setAccessibility((prev) => {
      const next = { ...prev, highContrast: !prev.highContrast }
      localStorage.setItem('hz_a11y', JSON.stringify(next))
      return next
    })
  }, [])

  const toggleLargeText = useCallback(() => {
    setAccessibility((prev) => {
      const next = { ...prev, largeText: !prev.largeText }
      localStorage.setItem('hz_a11y', JSON.stringify(next))
      return next
    })
  }, [])

  // Apply accessibility to document root
  useEffect(() => {
    const root = document.documentElement
    if (accessibility.highContrast) {
      root.setAttribute('data-high-contrast', 'true')
    } else {
      root.removeAttribute('data-high-contrast')
    }
    if (accessibility.largeText) {
      root.setAttribute('data-large-text', 'true')
    } else {
      root.removeAttribute('data-large-text')
    }
  }, [accessibility])

  // ── Voice state ────────────────────────────────────────────────
  const [voiceActive, setVoiceActive] = useState(false)

  // ── Toast system ───────────────────────────────────────────────
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, duration)
  }, [])

  // ── Close notif dropdown on outside click ─────────────────────
  useEffect(() => {
    if (!notifOpen) return
    const handler = (e) => {
      if (!e.target.closest('[data-notif-panel]')) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [notifOpen])

  const value = {
    // language
    lang,
    setLang,
    t,
    // navigation
    activePage,
    setActivePage,
    view,
    navigate,
    enterApp,
    // notifications
    notifications,
    unreadCount,
    notifOpen,
    setNotifOpen,
    markAllRead,
    markRead,
    addNotification,
    // accessibility
    accessibility,
    toggleHighContrast,
    toggleLargeText,
    // voice
    voiceActive,
    setVoiceActive,
    // toast
    toasts,
    showToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
