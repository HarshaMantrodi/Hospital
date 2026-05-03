import { cn } from '@/utils/helpers'

export default function Badge({ text, color, bg, className = '' }) {
  return (
    <span
      className={cn('badge', className)}
      style={{
        background: bg || `${color}18`,
        color: color || '#0ea5b0',
      }}
    >
      {text}
    </span>
  )
}
