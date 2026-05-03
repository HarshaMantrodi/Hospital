import { useState, useCallback, useRef } from 'react'

const LANG_CODES = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
}

/**
 * useSpeech — browser-native Text-to-Speech
 * Works without any paid API.
 */
export function useSpeech() {
  const [speaking, setSpeaking] = useState(false)
  const utteranceRef = useRef(null)

  const speak = useCallback((text, lang = 'en', onEnd = null) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()

    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = LANG_CODES[lang] || 'en-IN'
    utter.rate = 0.92
    utter.pitch = 1.0
    utter.volume = 1.0

    // Pick best voice for language
    const voices = window.speechSynthesis.getVoices()
    const langCode = LANG_CODES[lang] || 'en-IN'
    const voice =
      voices.find((v) => v.lang === langCode) ||
      voices.find((v) => v.lang.startsWith(langCode.split('-')[0])) ||
      voices.find((v) => v.lang.startsWith('en'))
    if (voice) utter.voice = voice

    utter.onstart = () => setSpeaking(true)
    utter.onend = () => {
      setSpeaking(false)
      onEnd?.()
    }
    utter.onerror = () => setSpeaking(false)

    utteranceRef.current = utter
    window.speechSynthesis.speak(utter)
  }, [])

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel()
    setSpeaking(false)
  }, [])

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  return { speak, stop, speaking, supported }
}
