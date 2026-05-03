import { motion } from 'framer-motion'
import { activityFeed } from '@/data/mockData'

const TYPE_COLORS = {
  booked: '#10b981',
  emergency: '#ef4444',
  info: '#0ea5b0',
  cancelled: '#f59e0b',
}

export default function ActivityFeed() {
  return (
    <div className="card p-5 h-full">
      <p className="section-title mb-4">Live Activity Feed</p>
      <p className="section-sub -mt-3 mb-4">Real-time</p>
      <div className="flex flex-col gap-2.5">
        {activityFeed.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="flex items-start gap-2.5 rounded-xl p-2.5"
            style={{ background: `${TYPE_COLORS[item.type]}08` }}
          >
            <div
              className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
              style={{ background: TYPE_COLORS[item.type] }}
            />
            <div>
              <p className="text-xs font-medium text-slate-700">{item.msg}</p>
              <p className="text-xs text-slate-400 mt-0.5">{item.time}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
