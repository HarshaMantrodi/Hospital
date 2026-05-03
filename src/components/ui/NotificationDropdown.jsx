import { useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Calendar, AlertCircle, Clock, Cpu, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'

const TYPE_ICONS = {
  appointment: Calendar,
  emergency: AlertCircle,
  reminder: Clock,
  system: Cpu,
}

const TYPE_COLORS = {
  appointment: '#0ea5b0',
  emergency: '#ef4444',
  reminder: '#f59e0b',
  system: '#a78bfa',
}

export default function NotificationDropdown() {
  const { notifications, unreadCount, notifOpen, setNotifOpen, markAllRead, markRead } = useApp()
  const { t } = useTranslation()

  return (
    <div className="relative" data-notif-panel>
      {/* Bell button */}
      <button
        onClick={() => setNotifOpen((o) => !o)}
        className="relative p-2 rounded-xl transition-colors hover:bg-slate-100"
        aria-label="Notifications"
      >
        <Bell size={18} className="text-slate-500" />
        {unreadCount > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
            style={{ background: '#ef4444' }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-slate-800">{t('notifications.title')}</p>
                {unreadCount > 0 && (
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
                    style={{ background: '#ef4444' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </div>
              <button
                onClick={markAllRead}
                className="text-xs font-semibold transition-colors hover:text-teal"
                style={{ color: '#0ea5b0' }}
              >
                {t('notifications.markAllRead')}
              </button>
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-8">
                  {t('notifications.noNotifications')}
                </p>
              ) : (
                notifications.map((n) => {
                  const Icon = TYPE_ICONS[n.type] || Bell
                  const color = TYPE_COLORS[n.type] || '#94a3b8'
                  return (
                    <div
                      key={n.id}
                      onClick={() => markRead(n.id)}
                      className="flex items-start gap-3 px-4 py-3 border-b border-slate-50 cursor-pointer transition-colors"
                      style={{
                        background: n.read ? 'transparent' : `${color}06`,
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc' }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = n.read ? 'transparent' : `${color}06` }}
                    >
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: `${color}15` }}
                      >
                        <Icon size={14} style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 leading-tight">{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.body}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                      </div>
                      {!n.read && (
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
                          style={{ background: color }}
                        />
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
