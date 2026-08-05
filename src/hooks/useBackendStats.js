/**
 * useBackendStats — polls the Railway backend for real stats.
 * Falls back to mock data if backend is offline.
 * Usage: const { stats, loading, online } = useBackendStats()
 */
import { useState, useEffect, useCallback } from 'react'
import { fetchStats, checkHealth } from '@/services/api'

// Default mock stats (used when backend offline)
const MOCK_STATS = {
  total: 284,
  scheduled: 198,
  cancelled: 31,
  sessions: 512,
  messages: 3690,
  en: 280,
  hi: 142,
  kn: 90,
  depts: [
    { department: 'Cardiology',       cnt: 28 },
    { department: 'Pediatrics',       cnt: 22 },
    { department: 'Neurology',        cnt: 18 },
    { department: 'Orthopedics',      cnt: 16 },
    { department: 'Oncology',         cnt: 10 },
    { department: 'Dermatology',      cnt: 6  },
  ],
}

export function useBackendStats({ pollInterval = 0 } = {}) {
  const [stats,   setStats]   = useState(MOCK_STATS)
  const [loading, setLoading] = useState(false)
  const [online,  setOnline]  = useState(null)   // null = unknown, true/false

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const health = await checkHealth()
      setOnline(health.online)
      if (health.online) {
        const data = await fetchStats()
        if (data) setStats(data)
      }
    } catch {
      setOnline(false)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch on mount
  useEffect(() => { refresh() }, [refresh])

  // Optional polling
  useEffect(() => {
    if (!pollInterval) return
    const id = setInterval(refresh, pollInterval)
    return () => clearInterval(id)
  }, [pollInterval, refresh])

  return { stats, loading, online, refresh }
}
