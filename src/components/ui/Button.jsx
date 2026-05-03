import { cn } from '@/utils/helpers'

const variants = {
  primary: 'btn-primary',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  danger: 'inline-flex items-center gap-2 bg-red-50 text-red-500 font-medium rounded-xl px-3 py-2 text-sm border border-red-100 transition-all duration-200 hover:bg-red-100 cursor-pointer',
  success: 'inline-flex items-center gap-2 bg-emerald-50 text-emerald-600 font-medium rounded-xl px-3 py-2 text-sm border border-emerald-100 transition-all duration-200 hover:bg-emerald-100 cursor-pointer',
}

const sizes = {
  sm: 'text-xs px-3 py-1.5',
  md: '',
  lg: 'text-base px-5 py-3',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  onClick,
  className = '',
  disabled = false,
  type = 'button',
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        variants[variant] || variants.primary,
        sizes[size],
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {Icon && <Icon size={size === 'sm' ? 13 : size === 'lg' ? 18 : 15} />}
      {children}
    </button>
  )
}
