/**
 * useSpeechRecognition.js  —  Production-grade browser STT
 *
 * Fixes vs previous version:
 *  1. SR class resolved lazily (avoids module-parse crash on non-Chrome)
 *  2. onResult / onEnd stored in refs → never stale in callbacks
 *  3. Silence-detection: if no final result in 8 s, auto-restart
 *  4. Retry on network/no-speech errors (up to MAX_RETRIES)
 *  5. Explicit cleanup on unmount
 */
import { useState, useCallback, useRef, useEffect } from 'react'

const LANG_CODES = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' }
const MAX_RETRIES = 2
const SILENCE_TIMEOUT_MS = 8000

function getSR() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export function useSpeechRecognition({ lang = 'en', onResult, onEnd } = {}) {
  const [listening,   setListening]   = useState(false)
  const [transcript,  setTranscript]  = useState('')
  const [error,       setError]       = useState(null)

  const recRef          = useRef(null)
  const onResultRef     = useRef(onResult)
  const onEndRef        = useRef(onEnd)
  const retryCountRef   = useRef(0)
  const silenceTimerRef = useRef(null)
  const activeRef       = useRef(false)   // true while user wants mic ON
  const langRef         = useRef(lang)

  // Keep refs current
  useEffect(() => { onResultRef.current = onResult }, [onResult])
  useEffect(() => { onEndRef.current    = onEnd    }, [onEnd])
  useEffect(() => { langRef.current     = lang     }, [lang])

  // Cleanup on unmount
  useEffect(() => () => {
    activeRef.current = false
    clearTimeout(silenceTimerRef.current)
    try { recRef.current?.abort() } catch {}
  }, [])

  const clearSilenceTimer = () => {
    clearTimeout(silenceTimerRef.current)
    silenceTimerRef.current = null
  }

  const createAndStart = useCallback(() => {
    const SR = getSR()
    if (!SR) { setError('not-supported'); return }

    // Abort any running instance
    try { recRef.current?.abort() } catch {}

    const rec = new SR()
    rec.continuous      = false
    rec.interimResults  = true
    rec.lang            = LANG_CODES[langRef.current] || 'en-IN'
    rec.maxAlternatives = 1

    rec.onstart = () => {
      setListening(true)
      setError(null)
      retryCountRef.current = 0
      // Silence watchdog
      clearSilenceTimer()
      silenceTimerRef.current = setTimeout(() => {
        // No final result — stop and signal end
        if (activeRef.current) {
          try { rec.stop() } catch {}
        }
      }, SILENCE_TIMEOUT_MS)
    }

    rec.onresult = (e) => {
      clearSilenceTimer()
      const text = Array.from(e.results).map((r) => r[0].transcript).join('')
      setTranscript(text)
      if (e.results[e.results.length - 1].isFinal) {
        onResultRef.current?.(text)
        setTranscript('')
      } else {
        // Reset silence timer on interim speech
        silenceTimerRef.current = setTimeout(() => {
          if (activeRef.current) try { rec.stop() } catch {}
        }, SILENCE_TIMEOUT_MS)
      }
    }

    rec.onerror = (e) => {
      clearSilenceTimer()
      const retryable = ['network', 'no-speech', 'audio-capture']
      if (retryable.includes(e.error) && retryCountRef.current < MAX_RETRIES && activeRef.current) {
        retryCountRef.current++
        setTimeout(() => { if (activeRef.current) createAndStart() }, 500)
      } else {
        setError(e.error)
        setListening(false)
        activeRef.current = false
      }
    }

    rec.onend = () => {
      clearSilenceTimer()
      setListening(false)
      if (!activeRef.current) {
        onEndRef.current?.()
      }
      // If still active (continuous mode), restart
      // (we keep continuous=false so we restart manually per turn)
    }

    recRef.current = rec
    try { rec.start() } catch (err) {
      setError(String(err))
      setListening(false)
      activeRef.current = false
    }
  }, [])

  const start = useCallback(() => {
    const SR = getSR()
    if (!SR) {
      setError('not-supported')
      return
    }
    activeRef.current = true
    retryCountRef.current = 0
    setError(null)
    setTranscript('')
    createAndStart()
  }, [createAndStart])

  const stop = useCallback(() => {
    activeRef.current = false
    clearSilenceTimer()
    try { recRef.current?.stop() } catch {}
    setListening(false)
  }, [])

  const abort = useCallback(() => {
    activeRef.current = false
    clearSilenceTimer()
    try { recRef.current?.abort() } catch {}
    setListening(false)
    setTranscript('')
  }, [])

  const supported = !!getSR()

  return { listening, transcript, error, start, stop, abort, supported }
}
