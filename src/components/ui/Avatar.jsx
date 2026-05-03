import { getInitials, getAvatarColor } from '@/utils/helpers'

export default function Avatar({ name, size = 32, className = '' }) {
  const bg = getAvatarColor(name)
  const initials = getInitials(name)
  const fontSize = Math.floor(size * 0.33)

  return (
    <div
      className={`flex items-center justify-center rounded-full font-bold flex-shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        background: `${bg}28`,
        color: bg,
        fontSize,
      }}
    >
      {initials}
    </div>
  )
}
