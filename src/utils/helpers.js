import { clsx } from 'clsx'

// ── CLASS MERGER ──────────────────────────────────────────────────
export function cn(...inputs) {
  return clsx(inputs)
}

// ── AVATAR INITIALS ───────────────────────────────────────────────
export function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

// ── AVATAR COLOR (deterministic) ─────────────────────────────────
const AVATAR_COLORS = [
  '#0ea5b0', '#10d9a0', '#38bdf8', '#f59e0b',
  '#a78bfa', '#f43f5e', '#6366f1', '#ec4899',
]

export function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0]
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length
  return AVATAR_COLORS[idx]
}

// ── STATUS COLORS ─────────────────────────────────────────────────
export const STATUS_COLORS = {
  Active: { text: '#10b981', bg: '#10b98118', dot: '#10b981' },
  Critical: { text: '#ef4444', bg: '#ef444418', dot: '#ef4444' },
  'Follow-up': { text: '#f59e0b', bg: '#f59e0b18', dot: '#f59e0b' },
  scheduled: { text: '#10b981', bg: '#10b98118', dot: '#10b981' },
  cancelled: { text: '#ef4444', bg: '#ef444418', dot: '#ef4444' },
  completed: { text: '#0ea5b0', bg: '#0ea5b018', dot: '#0ea5b0' },
  Booked: { text: '#10b981', bg: '#10b98118', dot: '#10b981' },
  Emergency: { text: '#ef4444', bg: '#ef444418', dot: '#ef4444' },
  Info: { text: '#0ea5b0', bg: '#0ea5b018', dot: '#0ea5b0' },
  Cancelled: { text: '#f59e0b', bg: '#f59e0b18', dot: '#f59e0b' },
}

export function getStatus(status) {
  return STATUS_COLORS[status] || { text: '#94a3b8', bg: '#94a3b818', dot: '#94a3b8' }
}

// ── LANG FLAGS ────────────────────────────────────────────────────
export const LANG_FLAGS = {
  English: '🇬🇧',
  Hindi: '🇮🇳',
  Kannada: '🇮🇳',
}

// ── FORMAT DATE ───────────────────────────────────────────────────
export function formatDate(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

// ── DEPT COLOR ────────────────────────────────────────────────────
import { deptColors } from '@/data/mockData'

export function getDeptColor(dept) {
  return deptColors[dept] || '#0ea5b0'
}
