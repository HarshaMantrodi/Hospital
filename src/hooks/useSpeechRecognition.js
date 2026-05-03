import { useState, useCallback, useRef, useEffect } from 'react'

const LANG_CODES = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
}

const SR = window.SpeechRecognition || window.webkitSpeechRecognition

/**
 * useSpeechRecognition — real browser microphone speech-to-text
 * Works in Chrome, Edge, Safari (partial).
 * No paid API required.
 */
export function useSpeechRecognition({ lang = 'en', onResult, onEnd } = {}) {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState(null)
  const recRef = useRef(null)
  const supported = !!SR

  // Update language on existing instance
  useEffect(() => {
    if (recRef.current) {
      recRef.current.lang = LANG_CODES[lang] || 'en-IN'
    }
  }, [lang])

  const start = useCallback(() => {
    if (!SR) {
      setError('Speech recognition not supported in this browser.')
      return
    }
    if (recRef.current) {
      try { recRef.current.abort() } catch {}
    }

    const rec = new SR()
    rec.continuous = false
    rec.interimResults = true
    rec.lang = LANG_CODES[lang] || 'en-IN'
    rec.maxAlternatives = 1

    rec.onstart = () => { setListening(true); setError(null) }
    rec.onresult = (e) => {
      const result = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join('')
      setTranscript(result)
      if (e.results[e.results.length - 1].isFinal) {
        onResult?.(result)
      }
    }
    rec.onerror = (e) => {
      setError(e.error)
      setListening(false)
    }
    rec.onend = () => {
      setListening(false)
      onEnd?.()
    }

    recRef.current = rec
    rec.start()
  }, [lang, onResult, onEnd])

  const stop = useCallback(() => {
    try { recRef.current?.stop() } catch {}
    setListening(false)
  }, [])

  const abort = useCallback(() => {
    try { recRef.current?.abort() } catch {}
    setListening(false)
    setTranscript('')
  }, [])

  return { listening, transcript, error, start, stop, abort, supported }
}
