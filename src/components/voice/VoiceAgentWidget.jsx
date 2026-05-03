import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Square, Volume2, VolumeX, AlertTriangle } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useTranslation } from '@/hooks/useTranslation'
import { useSpeech } from '@/hooks/useSpeech'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'
import { sendChat, getSessionId } from '@/services/api'

// ── LOCAL AI FALLBACK (used when backend unreachable) ─────────────
const AI_RESPONSES = {
  en: {
    greet: "Welcome to City General Hospital. I can help you book appointments, check existing ones, or answer hospital questions. How can I help you?",
    book: "I'd love to help you book an appointment! Which department do you need — Cardiology, Neurology, Pediatrics, or another?",
    check: "Please tell me your phone number and I'll look up your appointments right away.",
    emergency: "This is a medical emergency. Please call 911 immediately or go to our Emergency Room on the ground floor. Do NOT drive yourself.",
    hours: "Outpatient hours are Monday to Friday, 8 AM to 6 PM. Our Emergency Room is open 24 hours a day, 7 days a week.",
    location: "We are at 123 Health Avenue, Medical District, near Central Metro Station. Free parking in Lots A, B and C.",
    default: "I can help you book or check appointments, answer hospital questions, or handle emergencies. What would you like?",
  },
  hi: {
    greet: "सिटी जनरल अस्पताल में आपका स्वागत है। मैं आपकी अपॉइंटमेंट बुक करने, चेक करने, या अस्पताल के सवालों के जवाब देने में मदद कर सकता हूं। आज मैं आपकी कैसे मदद करूं?",
    book: "मैं आपकी अपॉइंटमेंट बुक करने में मदद करूंगा! आपको किस विभाग में जाना है?",
    check: "कृपया अपना फोन नंबर बताएं और मैं आपकी अपॉइंटमेंट देखूंगा।",
    emergency: "यह चिकित्सा आपातकाल है। कृपया तुरंत 911 पर कॉल करें या भूतल पर आपातकालीन कक्ष में जाएं।",
    hours: "बाह्य रोगी: सोमवार से शुक्रवार, सुबह 8 से शाम 6 बजे। आपातकालीन: 24/7।",
    default: "मैं अपॉइंटमेंट बुक करने या अस्पताल के बारे में जानकारी दे सकता हूं।",
  },
  kn: {
    greet: "ಸಿಟಿ ಜನರಲ್ ಆಸ್ಪತ್ರೆಗೆ ಸ್ವಾಗತ. ನಾನು ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು, ಪರಿಶೀಲಿಸಲು ಮತ್ತು ಆಸ್ಪತ್ರೆ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಲು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
    book: "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ನಿಮಗೆ ಯಾವ ವಿಭಾಗ ಬೇಕು?",
    check: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಫೋನ್ ನಂಬರ್ ಹೇಳಿ ಮತ್ತು ನಾನು ನಿಮ್ಮ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ನೋಡುತ್ತೇನೆ.",
    emergency: "ಇದು ವೈದ್ಯಕೀಯ ತುರ್ತು. ತಕ್ಷಣ 911 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ತುರ್ತು ಕೊಠಡಿಗೆ ಹೋಗಿ.",
    hours: "ಹೊರರೋಗಿ: ಸೋಮ–ಶುಕ್ರ, ಬೆಳಿಗ್ಗೆ 8 ರಿಂದ ಸಂಜೆ 6. ತುರ್ತು: 24/7.",
    default: "ನಾನು ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ಅಥವಾ ಆಸ್ಪತ್ರೆ ಬಗ್ಗೆ ಮಾಹಿತಿ ನೀಡಬಲ್ಲೆ.",
  },
}

const EMG_WORDS = ['emergency', 'chest pain', 'heart attack', 'breathing', 'unconscious', 'dying', 'bleeding', 'आपातकाल', 'दर्द', 'ತುರ್ತು']
const BOOK_WORDS = ['book', 'appointment', 'schedule', 'reserve', 'बुक', 'अपॉइंटमेंट', 'ಬುಕ್', 'ಅಪಾಯಿಂಟ್']
const CHECK_WORDS = ['check', 'my appointment', 'existing', 'upcoming', 'मेरी अपॉइंटमेंट', 'ನನ್ನ ಅಪಾಯಿಂಟ್']
const HOURS_WORDS = ['hours', 'timing', 'open', 'close', 'when', 'समय', 'ಸಮಯ']
const LOC_WORDS = ['location', 'address', 'where', 'directions', 'पता', 'ವಿಳಾಸ']

function getLocalReply(text, lang) {
  const tl = text.toLowerCase()
  const res = AI_RESPONSES[lang] || AI_RESPONSES.en
  if (EMG_WORDS.some((w) => tl.includes(w))) return res.emergency
  if (BOOK_WORDS.some((w) => tl.includes(w))) return res.book
  if (CHECK_WORDS.some((w) => tl.includes(w))) return res.check
  if (HOURS_WORDS.some((w) => tl.includes(w))) return res.hours
  if (LOC_WORDS.some((w) => tl.includes(w))) return res.location || res.default
  return res.default
}

function WaveBar({ active, height, delayMs }) {
  return (
    <div
      className={`wave-bar rounded-sm${active ? ' active' : ''}`}
      style={{
        width: 3,
        height,
        background: active ? '#0ea5b0' : '#334155',
        '--wave-dur': `${0.45 + delayMs * 0.006}s`,
        animationDelay: `${delayMs}ms`,
      }}
    />
  )
}

const WAVE_HEIGHTS = [5, 9, 16, 22, 28, 20, 14, 26, 18, 10, 6, 12, 22, 16, 8]

export default function VoiceAgentWidget() {
  const { lang } = useTranslation()
  const { t } = useTranslation()
  const { showToast, addNotification } = useApp()
  const { speak, stop: stopSpeech, speaking } = useSpeech()

  const [transcript, setTranscript] = useState([])
  const [status, setStatus] = useState('ready') // ready | listening | thinking | speaking
  const [permError, setPermError] = useState(null)
  const [backendOnline, setBackendOnline] = useState(null) // null=unknown, true, false
  const scrollRef = useRef(null)
  const thinkingRef = useRef(null)
  const sessionId = useRef(getSessionId())

  // Clear transcript when language changes
  useEffect(() => {
    setTranscript([])
    setStatus('ready')
    stopSpeech()
  }, [lang, stopSpeech])

  // Auto-scroll transcript
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [transcript])

  // Get AI reply — try backend first, fall back to local
  const getAIReply = useCallback(async (text) => {
    try {
      const data = await sendChat({
        message: text,
        session_id: sessionId.current,
        language: lang,
      })
      if (data?.reply) {
        setBackendOnline(true)
        return { reply: data.reply, action: data.action }
      }
    } catch {
      setBackendOnline(false)
    }
    return { reply: getLocalReply(text, lang), action: null }
  }, [lang])

  const handleUserSpeech = useCallback(async (text) => {
    if (!text.trim()) return
    setTranscript((prev) => [...prev, { role: 'user', text }])
    setStatus('thinking')
    clearTimeout(thinkingRef.current)

    thinkingRef.current = setTimeout(async () => {
      const { reply, action } = await getAIReply(text)
      setTranscript((prev) => [...prev, { role: 'ai', text: reply }])
      setStatus('speaking')
      speak(reply, lang, () => setStatus('listening'))

      // Emergency notification
      if (action === 'emergency' || EMG_WORDS.some((w) => text.toLowerCase().includes(w))) {
        addNotification({
          type: 'emergency',
          title: '🚨 Emergency Voice Call',
          body: `Emergency detected: "${text.slice(0, 60)}…"`,
        })
      }
    }, 400)
  }, [lang, speak, addNotification, getAIReply])

  const {
    listening,
    transcript: liveTranscript,
    error: srError,
    start: startListening,
    stop: stopListening,
    abort,
    supported: srSupported,
  } = useSpeechRecognition({
    lang,
    onResult: handleUserSpeech,
    onEnd: () => { if (status === 'listening') setStatus('ready') },
  })

  useEffect(() => {
    if (srError === 'not-allowed' || srError === 'permission-denied') {
      setPermError('Microphone access denied. Please allow microphone access in browser settings.')
    } else if (srError && srError !== 'no-speech') {
      setPermError(`Speech error: ${srError}. Try Chrome or Edge.`)
    }
  }, [srError])

  function handleStartMic() {
    setPermError(null)
    if (!srSupported) {
      showToast('Speech recognition requires Chrome or Edge browser.', 'warning')
      return
    }
    stopSpeech()
    if (transcript.length === 0) {
      const greet = AI_RESPONSES[lang]?.greet || AI_RESPONSES.en.greet
      setTranscript([{ role: 'ai', text: greet }])
      setStatus('speaking')
      speak(greet, lang, () => {
        setStatus('listening')
        startListening()
      })
    } else {
      setStatus('listening')
      startListening()
    }
  }

  function handleStopMic() {
    stopListening()
    stopSpeech()
    clearTimeout(thinkingRef.current)
    setStatus('ready')
  }

  function handleClear() {
    abort()
    stopSpeech()
    clearTimeout(thinkingRef.current)
    setTranscript([])
    setStatus('ready')
    setPermError(null)
  }

  const isActive = listening || status === 'thinking' || status === 'speaking'

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Voice Orb panel */}
        <div className="rounded-2xl p-7 flex flex-col items-center"
          style={{ background: 'linear-gradient(165deg, #0a1628, #0d2545)', border: '1px solid rgba(14,165,176,0.15)', minHeight: 440 }}>

          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-1">{t('voice.title')}</p>
          <p className="text-xs text-slate-600 mb-1">{t('voice.subtitle')}</p>
          {backendOnline !== null && (
            <p className="text-[10px] font-semibold mb-6"
              style={{ color: backendOnline ? '#10b981' : '#f59e0b' }}>
              {backendOnline ? '● Backend Connected' : '○ Local AI Mode'}
            </p>
          )}
          {backendOnline === null && <div className="mb-6" />}

          {/* Orb */}
          <div className="relative w-32 h-32 mb-7"
            style={{ animation: isActive ? 'glow 3s ease-in-out infinite' : 'none' }}>
            <div className="absolute inset-0 rounded-full" style={{
              background: 'radial-gradient(circle at 40% 35%, rgba(20,200,212,0.3) 0%, rgba(14,165,176,0.12) 60%, transparent 100%)',
              border: `2px solid rgba(14,165,176,${isActive ? 0.7 : 0.25})`,
              transition: 'border-color 0.4s',
            }} />
            <div className="absolute inset-5 rounded-full flex items-center justify-center"
              style={{ background: 'radial-gradient(circle, rgba(14,165,176,0.15), transparent)' }}>
              {listening
                ? <Mic size={32} style={{ color: '#14c8d4' }} />
                : status === 'speaking'
                  ? <Volume2 size={32} style={{ color: '#10d9a0' }} />
                  : <MicOff size={32} style={{ color: '#475569' }} />}
            </div>
          </div>

          {/* Waveform */}
          <div className="flex items-center gap-1 h-10 mb-6">
            {WAVE_HEIGHTS.map((h, i) => (
              <WaveBar key={i} active={isActive} height={h} delayMs={i * 50} />
            ))}
          </div>

          {/* Live interim transcript */}
          {listening && liveTranscript && (
            <p className="text-xs mb-3 text-center max-w-48 leading-relaxed italic"
              style={{ color: '#14c8d4' }}>
              "{liveTranscript}"
            </p>
          )}

          {/* Status pill */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ background: 'rgba(255,255,255,0.07)' }}>
            <div className="w-2 h-2 rounded-full" style={{
              background: status === 'listening' ? '#10b981'
                : status === 'speaking' ? '#0ea5b0'
                : status === 'thinking' ? '#f59e0b'
                : '#475569',
              animation: isActive ? 'pulseSoft 1.5s ease-in-out infinite' : 'none',
            }} />
            <span className="text-xs font-bold text-white">
              {status === 'listening' ? t('voice.listening')
                : status === 'speaking' ? t('voice.speaking')
                : status === 'thinking' ? 'AI thinking…'
                : t('voice.ready')}
            </span>
          </div>

          {permError && (
            <div className="flex items-center gap-2 text-xs text-amber-400 mb-4 text-center max-w-52 leading-relaxed">
              <AlertTriangle size={13} className="flex-shrink-0" />
              <span>{permError}</span>
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-3 flex-wrap justify-center">
            {!listening && status !== 'speaking' && status !== 'thinking' && (
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={handleStartMic}
                className="flex items-center gap-2 text-white text-sm font-bold px-6 py-2.5 rounded-xl border-none cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #0ea5b0, #10d9a0)', boxShadow: '0 4px 18px rgba(14,165,176,0.45)', fontFamily: 'DM Sans, sans-serif' }}>
                <Mic size={15} /> {t('voice.startMic')}
              </motion.button>
            )}
            {(listening || status === 'speaking' || status === 'thinking') && (
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={handleStopMic}
                className="flex items-center gap-2 text-white text-sm font-bold px-6 py-2.5 rounded-xl border-none cursor-pointer"
                style={{ background: '#ef4444', boxShadow: '0 4px 18px rgba(239,68,68,0.35)', fontFamily: 'DM Sans, sans-serif' }}>
                <Square size={13} /> {t('voice.stopMic')}
              </motion.button>
            )}
            {transcript.length > 0 && (
              <button onClick={handleClear}
                className="text-slate-400 text-xs font-medium px-4 py-2.5 rounded-xl border cursor-pointer"
                style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.15)', fontFamily: 'DM Sans, sans-serif' }}>
                Clear
              </button>
            )}
          </div>

          {!srSupported && (
            <p className="text-xs text-slate-500 mt-4 text-center">
              ⚠️ Use Chrome or Edge for voice recognition
            </p>
          )}
        </div>

        {/* Transcript */}
        <div className="card p-5 flex flex-col">
          <p className="section-title mb-1">{t('voice.transcript')}</p>
          <p className="section-sub mb-4">{t('voice.transcriptSub')}</p>

          <div ref={scrollRef} className="flex-1 flex flex-col gap-3 overflow-y-auto"
            style={{ minHeight: 300, maxHeight: 380 }}>
            {transcript.length === 0 && (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
                {t('voice.noTranscript')}
              </div>
            )}
            <AnimatePresence>
              {transcript.map((item, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${item.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className="max-w-xs px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed"
                    style={{
                      background: item.role === 'ai' ? 'rgba(14,165,176,0.1)' : '#f1f5f9',
                      border: item.role === 'ai' ? '1px solid rgba(14,165,176,0.2)' : '1px solid #e2e8f0',
                      borderBottomLeftRadius: item.role === 'ai' ? 3 : 16,
                      borderBottomRightRadius: item.role === 'user' ? 3 : 16,
                    }}>
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-1"
                      style={{ color: item.role === 'ai' ? '#0ea5b0' : '#94a3b8' }}>
                      {item.role === 'ai' ? `🤖 ${t('voice.aiAssistant')}` : `👤 ${t('voice.patient')}`}
                    </p>
                    {item.text}
                  </div>
                </motion.div>
              ))}
              {status === 'thinking' && (
                <motion.div key="thinking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start">
                  <div className="px-3.5 py-2.5 rounded-2xl rounded-bl text-xs"
                    style={{ background: 'rgba(14,165,176,0.08)', border: '1px solid rgba(14,165,176,0.15)' }}>
                    <span style={{ color: '#0ea5b0' }}>● ● ●</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* IVR config */}
      <div className="card p-5">
        <p className="section-title mb-4">📞 IVR Configuration</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Phone Number', value: '+1 252 769 4092', color: '#0ea5b0' },
            { label: 'Voice', value: 'Polly.Aditi (IN)', color: '#38bdf8' },
            { label: 'Languages', value: 'EN · HI · KN', color: '#10d9a0' },
            { label: 'Webhook', value: '/twilio/voice', color: '#f59e0b' },
            { label: 'Speech Timeout', value: 'Auto detect', color: '#38bdf8' },
            { label: 'Backend', value: backendOnline === null ? '…' : backendOnline ? '✅ Connected' : '⚠️ Offline', color: backendOnline ? '#10b981' : '#f59e0b' },
          ].map((r) => (
            <div key={r.label} className="bg-slate-50 rounded-xl p-3">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{r.label}</p>
              <p className="text-xs font-bold" style={{ color: r.color }}>{r.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
