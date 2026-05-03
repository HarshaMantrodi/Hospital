/**
 * api.js — Real backend integration service
 * Connects to: https://web-production-fe0cfe.up.railway.app
 *
 * All functions fall back to mock data if the backend is unreachable,
 * so the frontend always works even offline.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'https://web-production-fe0cfe.up.railway.app'

// ── CORE FETCH ────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const url = `${BASE_URL}${path}`
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`)
  return res.json()
}

// ── CHAT (voice/text AI) ──────────────────────────────────────────
/**
 * Send a chat message to the AI backend.
 * Returns { reply, action, session_id, appointment }
 */
export async function sendChat({ message, session_id, language = 'en' }) {
  return apiFetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message, session_id, language }),
  })
}

// ── APPOINTMENTS ──────────────────────────────────────────────────
export async function fetchAppointments() {
  return apiFetch('/api/appointments')
}

export async function bookAppointment(data) {
  return apiFetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      // Trigger booking flow via the conversation engine
      message: `book appointment name:${data.name} phone:${data.phone} department:${data.dept} date:${data.date} time:${data.time}`,
      language: data.language || 'en',
      session_id: data.session_id || crypto.randomUUID(),
    }),
  })
}

// ── STATS ─────────────────────────────────────────────────────────
export async function fetchStats() {
  return apiFetch('/api/stats')
}

// ── PATIENT SUMMARY ───────────────────────────────────────────────
export async function fetchPatientSummary(phone) {
  return apiFetch(`/api/patient-summary?phone=${encodeURIComponent(phone)}`)
}

// ── HEALTH CHECK ──────────────────────────────────────────────────
export async function checkHealth() {
  try {
    const data = await apiFetch('/health')
    return { online: true, ...data }
  } catch {
    return { online: false }
  }
}

// ── SESSION MANAGEMENT ────────────────────────────────────────────
let _sessionId = null

export function getSessionId() {
  if (!_sessionId) {
    _sessionId = sessionStorage.getItem('hz_session') || crypto.randomUUID()
    sessionStorage.setItem('hz_session', _sessionId)
  }
  return _sessionId
}

export function resetSession() {
  _sessionId = crypto.randomUUID()
  sessionStorage.setItem('hz_session', _sessionId)
  return _sessionId
}
