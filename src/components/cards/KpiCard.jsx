import { TrendingUp, TrendingDown } from 'lucide-react'
import { motion } from 'framer-motion'

export default function KpiCard({ icon: Icon, label, value, delta, color, bg, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay / 1000 }}
      className="card card-hover p-5"
      style={{ borderTop: `3px solid ${color}` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="flex items-center justify-center rounded-xl p-2.5"
          style={{ background: bg }}
        >
          {Icon && <Icon size={19} style={{ color }} />}
        </div>
        {delta !== undefined && (
          <div
            className="flex items-center gap-1 text-xs font-bold"
            style={{ color: delta >= 0 ? '#10b981' : '#ef4444' }}
          >
            {delta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(delta)}%
          </div>
        )}
      </div>
      <p
        className="text-2xl font-bold tracking-tight"
        style={{ color: '#0f172a' }}
      >
        {value}
      </p>
      <p className="text-xs text-slate-500 mt-1 font-medium">{label}</p>
    </motion.div>
  )
}
