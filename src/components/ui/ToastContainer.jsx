import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'

const TYPE_CONFIG = {
  success: { icon: CheckCircle, color: '#10b981', bg: '#ecfdf5', border: '#bbf7d0' },
  error: { icon: AlertCircle, color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
  warning: { icon: AlertCircle, color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
  info: { icon: Info, color: '#0ea5b0', bg: '#f0fdfe', border: '#a5f3fc' },
}

function Toast({ id, message, type = 'info' }) {
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.info
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.95 }}
      transition={{ duration: 0.22 }}
      className="flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium max-w-sm"
      style={{
        background: config.bg,
        border: `1px solid ${config.border}`,
        color: config.color,
      }}
    >
      <Icon size={16} style={{ flexShrink: 0 }} />
      <span className="flex-1 text-slate-700 font-medium text-xs">{message}</span>
    </motion.div>
  )
}

export default function ToastContainer() {
  const { toasts } = useApp()

  return (
    <div className="fixed bottom-5 right-5 z-[200] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <Toast key={t.id} {...t} />
        ))}
      </AnimatePresence>
    </div>
  )
}
