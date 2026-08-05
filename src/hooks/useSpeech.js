/**
 * useSpeech.js  —  Production-grade browser TTS
 *
 * Fixes:
 *  1. Voice list loaded lazily / after voiceschanged event
 *  2. Long text chunked to avoid Chrome 15s TTS cutoff bug
 *  3. onEnd fires reliably after last chunk
 *  4. Stop cancels all queued utterances
 */
import { useState, useCallback, useRef, useEffect } from 'react'

const LANG_CODES = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' }
const CHUNK_SIZE  = 200   // chars — Chrome cuts off at ~200-250 chars

function getVoice(langCode) {
  const voices = window.speechSynthesis?.getVoices() || []
  return (
    voices.find((v) => v.lang === langCode) ||
    voices.find((v) => v.lang.startsWith(langCode.split('-')[0])) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  )
}

function chunkText(text, size) {
  const chunks = []
  // Split on sentence boundaries first
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text]
  let current = ''
  for (const s of sentences) {
    if ((current + s).length > size && current.length > 0) {
      chunks.push(current.trim())
      current = s
    } else {
      current += s
    }
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks.length ? chunks : [text]
}

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false)
  const chunksRef  = useRef([])
  const indexRef   = useRef(0)
  const onEndRef   = useRef(null)
  const activeRef  = useRef(false)

  // Ensure voices are loaded (Chrome async)
  useEffect(() => {
    if (!window.speechSynthesis) return
    const load = () => window.speechSynthesis.getVoices()
    load()
    window.speechSynthesis.onvoiceschanged = load
    return () => { window.speechSynthesis.onvoiceschanged = null }
  }, [])

  const speakChunk = useCallback((langCode) => {
    if (!activeRef.current || indexRef.current >= chunksRef.current.length) {
      setSpeaking(false)
      if (activeRef.current) onEndRef.current?.()
      activeRef.current = false
      return
    }

    const text  = chunksRef.current[indexRef.current]
    indexRef.current++

    const utter = new SpeechSynthesisUtterance(text)
    utter.lang   = langCode
    utter.rate   = 0.93
    utter.pitch  = 1.0
    utter.volume = 1.0

    const voice = getVoice(langCode)
    if (voice) utter.voice = voice

    utter.onend   = () => speakChunk(langCode)
    utter.onerror = (e) => {
      // Ignore 'interrupted' — it fires when we cancel intentionally
      if (e.error !== 'interrupted') {
        setSpeaking(false)
        activeRef.current = false
      }
    }

    window.speechSynthesis.speak(utter)
  }, [])

  const speak = useCallback((text, lang = 'en', onEnd = null) => {
    if (!window.speechSynthesis || !text?.trim()) return
    window.speechSynthesis.cancel()

    const langCode   = LANG_CODES[lang] || 'en-IN'
    onEndRef.current = onEnd
    activeRef.current = true
    indexRef.current  = 0
    chunksRef.current = chunkText(text.slice(0, 1000), CHUNK_SIZE)  // cap at 1000 chars
    setSpeaking(true)

    // Chrome requires a small delay after cancel()
    setTimeout(() => speakChunk(langCode), 80)
  }, [speakChunk])

  const stop = useCallback(() => {
    activeRef.current = false
    window.speechSynthesis?.cancel()
    setSpeaking(false)
  }, [])

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  return { speak, stop, speaking, supported }
}
