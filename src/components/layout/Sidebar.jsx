import { motion } from 'framer-motion'
import { LayoutDashboard, Calendar, Users, Phone, BarChart3, Brain, Settings, Heart, ChevronLeft, ChevronRight, Mic } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/utils/helpers'

const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, key: 'nav.dashboard' },
  { id: 'appointments', icon: Calendar, key: 'nav.appointments' },
  { id: 'patients', icon: Users, key: 'nav.patients' },
  { id: 'calls', icon: Phone, key: 'nav.calls' },
  { id: 'analytics', icon: BarChart3, key: 'nav.analytics' },
  { id: 'ai', icon: Brain, key: 'nav.ai' },
  { id: 'voice', icon: Mic, key: 'nav.voice' },
  { id: 'calendar', icon: Calendar, key: 'nav.calendar' },
]

export default function Sidebar({ active, setActive, collapsed, setCollapsed }) {
  const { t } = useTranslation()
  const width = collapsed ? 68 : 232

  return (
    <motion.div
      className="sidebar-bg flex flex-col h-screen sticky top-0 flex-shrink-0 overflow-hidden"
      animate={{ width }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', minHeight: 64 }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #0ea5b0, #10d9a0)' }}>
          <Heart size={17} color="#fff" />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-white font-bold text-sm leading-tight">A-Z Hospital</p>
            <p className="text-xs font-semibold" style={{ color: '#14c8d4' }}>AI Voice Agent</p>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 px-2.5 py-3 flex flex-col gap-1 overflow-y-auto">
        {NAV_ITEMS.map(({ id, icon: Icon, key }) => {
          const isActive = active === id
          return (
            <button key={id} onClick={() => setActive(id)}
              className={cn('nav-item', isActive && 'nav-item-active')}
              title={collapsed ? t(key) : undefined}
              aria-label={t(key)}
              aria-current={isActive ? 'page' : undefined}>
              <Icon size={17} className="flex-shrink-0" />
              {!collapsed && <span className="whitespace-nowrap text-sm">{t(key)}</span>}
            </button>
          )
        })}
      </nav>

      <div className="px-2.5 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <button onClick={() => setActive('settings')}
          className={cn('nav-item', active === 'settings' && 'nav-item-active')}
          title={collapsed ? t('nav.settings') : undefined}>
          <Settings size={17} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm">{t('nav.settings')}</span>}
        </button>
        <button onClick={() => setCollapsed(!collapsed)} className="nav-item mt-1"
          title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed
            ? <ChevronRight size={16} className="flex-shrink-0" />
            : <><ChevronLeft size={16} className="flex-shrink-0" /><span className="text-sm">Collapse</span></>
          }
        </button>
      </div>
    </motion.div>
  )
}
