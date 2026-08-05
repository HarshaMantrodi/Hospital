/**
 * api.js — Backend integration
 *
 * In production:  calls go to same origin (Flask serves everything)
 * In dev (npm run dev): Vite proxies /api → localhost:5000
 */

const TIMEOUT_MS = 5000

async function apiFetch(path, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(path, {          // ← relative URL, works in both dev+prod
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    })
    clearTimeout(timer)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  } catch (err) {
    clearTimeout(timer)
    throw err
  }
}

export async function sendChat({ message, session_id, language = 'en' }) {
  return apiFetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message, session_id, language }),
  })
}

export async function fetchAppointments() {
  return apiFetch('/api/appointments')
}

export async function fetchStats() {
  return apiFetch('/api/stats')
}

export async function fetchPatientSummary(phone) {
  return apiFetch(`/api/patient-summary?phone=${encodeURIComponent(phone)}`)
}

export async function checkHealth() {
  try {
    const data = await apiFetch('/health')
    return { online: true, ...data }
  } catch {
    return { online: false }
  }
}

let _sessionId = null
export function getSessionId() {
  if (!_sessionId) {
    try {
      _sessionId = sessionStorage.getItem('hz_session') || crypto.randomUUID()
      sessionStorage.setItem('hz_session', _sessionId)
    } catch {
      _sessionId = Math.random().toString(36).slice(2) + Date.now().toString(36)
    }
  }
  return _sessionId
}

export function resetSession() {
  _sessionId = null
  try { sessionStorage.removeItem('hz_session') } catch {}
  return getSessionId()
}
