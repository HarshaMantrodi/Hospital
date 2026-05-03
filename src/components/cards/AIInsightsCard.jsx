import { Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { aiInsights } from '@/data/mockData'

export default function AIInsightsCard() {
  return (
    <div
      className="rounded-2xl p-5 col-span-full"
      style={{
        background: 'linear-gradient(135deg, #0a1628 0%, #162d55 100%)',
        border: '1px solid rgba(14,165,176,0.2)',
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={16} className="text-teal-light" style={{ color: '#14c8d4' }} />
        <span className="text-sm font-bold text-white">AI-Generated Insights</span>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {aiInsights.map((ins, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-xl p-3.5"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="text-lg mb-2">{ins.icon}</div>
            <p className="text-xs text-slate-300 leading-relaxed">{ins.text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
