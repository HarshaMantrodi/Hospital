import { getStatus } from '@/utils/helpers'

export default function StatusBadge({ status }) {
  const s = getStatus(status)
  return (
    <div className="inline-flex items-center">
      <span
        className="status-dot"
        style={{ background: s.dot }}
      />
      <span
        className="text-xs font-semibold capitalize"
        style={{ color: s.text }}
      >
        {status}
      </span>
    </div>
  )
}
