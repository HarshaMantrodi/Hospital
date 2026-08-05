/**
 * VoiceAgentWidget.jsx  —  Production voice assistant v4
 *
 * ROOT BUGS FIXED:
 *  1. Local AI now has a FULL state machine (name→phone→dept→date→time→confirm)
 *     so offline mode works exactly like the backend
 *  2. startSR hoisting bug fixed — passed via ref so it's always available
 *  3. Backend CORS issue handled — graceful fallback with state preserved
 *  4. Conversation context persists across turns in offline mode
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Square, Volume2, AlertTriangle, RotateCcw } from 'lucide-react'
import { useApp }               from '@/context/AppContext'
import { useTranslation }       from '@/hooks/useTranslation'
import { useSpeech }            from '@/hooks/useSpeech'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'
import { sendChat, getSessionId } from '@/services/api'

// ── DEPARTMENTS ───────────────────────────────────────────────────
const DEPTS = [
  'Cardiology','Neurology','Orthopedics','Pediatrics','Oncology',
  'Dermatology','Surgery','Internal Medicine','OB/GYN','ENT','Psychiatry','General',
]

// ── DATE PARSER ───────────────────────────────────────────────────
const MONTHS = {
  jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12,
  january:1,february:2,march:3,april:4,june:6,july:7,august:8,
  september:9,october:10,november:11,december:12,
}
function parseDate(text) {
  const t = text.toLowerCase()
  // tomorrow / today
  const now = new Date()
  if (t.includes('tomorrow') || t.includes('कल') || t.includes('ನಾಳೆ')) {
    const d = new Date(now); d.setDate(d.getDate()+1)
    return d.toISOString().slice(0,10)
  }
  if (t.includes('today') || t.includes('आज') || t.includes('ಇಂದು')) {
    return now.toISOString().slice(0,10)
  }
  // next weekday
  const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday']
  for (let di=0; di<days.length; di++) {
    if (t.includes(days[di])) {
      const d = new Date(now); let diff = (di - d.getDay() + 7) % 7 || 7
      d.setDate(d.getDate()+diff); return d.toISOString().slice(0,10)
    }
  }
  // YYYY-MM-DD
  const iso = text.match(/\d{4}[-/]\d{1,2}[-/]\d{1,2}/)
  if (iso) return iso[0].replace(/\//g,'-')
  // "3 May" / "May 3" / "May 3rd"
  for (const [mn, mv] of Object.entries(MONTHS)) {
    const pat = new RegExp(`(\\d{1,2})\\s*(?:st|nd|rd|th)?\\s+${mn}|${mn}\\s+(\\d{1,2})(?:st|nd|rd|th)?`,'i')
    const m = text.match(pat)
    if (m) {
      const day = parseInt(m[1]||m[2])
      let yr = now.getFullYear()
      try {
        const dt = new Date(yr, mv-1, day)
        if (dt < now) dt.setFullYear(yr+1)
        return dt.toISOString().slice(0,10)
      } catch {}
    }
  }
  return null
}

function parseTime(text) {
  const t = text.toLowerCase()
  // HH:MM
  const hm = text.match(/\b(\d{1,2}):(\d{2})\b/)
  if (hm) return `${hm[1].padStart(2,'0')}:${hm[2]}`
  // 10am / 10 am
  const ampm = text.match(/\b(\d{1,2})\s*(am|pm)\b/i)
  if (ampm) {
    let h = parseInt(ampm[1])
    if (ampm[2].toLowerCase()==='pm' && h<12) h+=12
    if (ampm[2].toLowerCase()==='am' && h===12) h=0
    return `${String(h).padStart(2,'0')}:00`
  }
  // words
  const words = {morning:'09:00',afternoon:'14:00',evening:'16:00',night:'18:00',
    'सुबह':'09:00','दोपहर':'14:00','शाम':'16:00','ಬೆಳಿಗ್ಗೆ':'09:00','ಮಧ್ಯಾಹ್ನ':'14:00'}
  for (const [w,v] of Object.entries(words)) if (t.includes(w)) return v
  return null
}

function parsePhone(text) {
  const cleaned = text.replace(/[^\d+]/g,'')
  return cleaned.length>=7 ? cleaned : null
}

function detectDept(text) {
  const t = text.toLowerCase()
  return DEPTS.find(d => t.includes(d.toLowerCase())) || null
}

function isYes(text) {
  return /\b(yes|ok|confirm|sure|yeah|yep|correct|हाँ|हां|ठीक|ಹೌದು|ಸರಿ)\b/i.test(text)
}

function isNo(text) {
  return /\b(no|nope|cancel|don't|dont|नहीं|ಬೇಡ)\b/i.test(text)
}

// ── LOCAL STRINGS ─────────────────────────────────────────────────
const STR = {
  greet: {
    en: 'Welcome to City General Hospital! I can help you book appointments, check existing ones, or answer questions. How can I help you today?',
    hi: 'सिटी जनरल अस्पताल में आपका स्वागत है! मैं अपॉइंटमेंट बुक करने, चेक करने में मदद करूंगा। आज कैसे मदद करूं?',
    kn: 'ಸಿಟಿ ಜನರಲ್ ಆಸ್ಪತ್ರೆಗೆ ಸ್ವಾಗತ! ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.',
  },
  ask_name: {
    en: 'I can help you book an appointment! What is your full name?',
    hi: 'अपॉइंटमेंट बुक करने में मदद करूंगा! आपका पूरा नाम क्या है?',
    kn: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ! ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು ಏನು?',
  },
  ask_phone: {
    en: (name) => `Nice to meet you, ${name}! What is your phone number?`,
    hi: (name) => `${name}, आपका फोन नंबर क्या है?`,
    kn: (name) => `${name}, ನಿಮ್ಮ ಫೋನ್ ನಂಬರ್ ಏನು?`,
  },
  ask_dept: {
    en: 'Which department do you need? We have Cardiology, Neurology, Orthopedics, Pediatrics, Oncology, Dermatology, Surgery, ENT, and more.',
    hi: 'कौन से विभाग में जाना है? हृदय रोग, तंत्रिका विज्ञान, हड्डी रोग, बाल रोग, कैंसर, त्वचा रोग, शल्य चिकित्सा, ENT उपलब्ध हैं।',
    kn: 'ಯಾವ ವಿಭಾಗ ಬೇಕು? ಹೃದ್ರೋಗ, ನರವಿಜ್ಞಾನ, ಮೂಳೆ ರೋಗ, ಮಕ್ಕಳ ತಜ್ಞ, ಚರ್ಮರೋಗ, ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ, ENT ಲಭ್ಯ.',
  },
  ask_date: {
    en: 'What date would you like? You can say "tomorrow", "next Friday", or a date like "3 May".',
    hi: 'कौन सी तारीख चाहते हैं? "कल", "अगले शुक्रवार" या "3 मई" कह सकते हैं।',
    kn: 'ಯಾವ ದಿನಾಂಕ ಬೇಕು? "ನಾಳೆ", "ಮುಂದಿನ ಶುಕ್ರವಾರ" ಅಥವಾ "3 ಮೇ" ಎಂದು ಹೇಳಿ.',
  },
  ask_time: {
    en: 'What time works for you? Available slots: 9 AM, 9:30, 10 AM, 10:30, 11 AM, 2 PM, 2:30, or 3 PM.',
    hi: 'कौन से समय चाहते हैं? उपलब्ध: 9:00, 9:30, 10:00, 10:30, 11:00, 14:00, 14:30, 15:00।',
    kn: 'ಯಾವ ಸಮಯ ಬೇಕು? ಲಭ್ಯ: 9:00, 9:30, 10:00, 10:30, 11:00, 14:00, 14:30, 15:00.',
  },
  confirm: {
    en: (d) => `Please confirm: ${d.name}, phone ${d.phone}, ${d.dept}, on ${d.date} at ${d.time}. Say YES to confirm or NO to cancel.`,
    hi: (d) => `कृपया पुष्टि करें: ${d.name}, फोन ${d.phone}, ${d.dept}, ${d.date} को ${d.time}। YES कहें।`,
    kn: (d) => `ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ: ${d.name}, ಫೋನ್ ${d.phone}, ${d.dept}, ${d.date} ರಂದು ${d.time}. YES ಹೇಳಿ.`,
  },
  booked: {
    en: (ref,d) => `Your appointment is confirmed! Reference number is ${ref.split('').join(' ')}. ${d.dept} on ${d.date} at ${d.time}. Please save your reference.`,
    hi: (ref,d) => `अपॉइंटमेंट पुष्टि! संदर्भ: ${ref}. ${d.dept}, ${d.date} को ${d.time}।`,
    kn: (ref,d) => `ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದೃಢೀಕರಿಸಿದೆ! ರೆಫರೆನ್ಸ್: ${ref}. ${d.dept}, ${d.date} ರಂದು ${d.time}.`,
  },
  cancelled: {
    en: 'Booking cancelled. How else can I help you?',
    hi: 'बुकिंग रद्द। और क्या मदद करूं?',
    kn: 'ಬುಕಿಂಗ್ ರದ್ದು. ಇನ್ನು ಸಹಾಯ ಮಾಡಲಿ?',
  },
  ask_check_phone: {
    en: 'Please tell me your phone number and I will look up your appointments.',
    hi: 'अपना फोन नंबर बताएं और मैं आपकी अपॉइंटमेंट देखूंगा।',
    kn: 'ನಿಮ್ಮ ಫೋನ್ ನಂಬರ್ ಹೇಳಿ, ನಾನು ನಿಮ್ಮ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ನೋಡುತ್ತೇನೆ.',
  },
  emergency: {
    en: 'This is a medical emergency! Please call 9 1 1 immediately or go to our Emergency Room on the ground floor. Do NOT drive yourself.',
    hi: 'चिकित्सा आपातकाल! तुरंत 911 पर कॉल करें या भूतल के आपातकालीन कक्ष में जाएं।',
    kn: 'ವೈದ್ಯಕೀಯ ತುರ್ತು! ತಕ್ಷಣ 911 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ತುರ್ತು ಕೊಠಡಿಗೆ ಹೋಗಿ.',
  },
  hours: {
    en: 'Outpatient hours are Monday to Friday, 8 AM to 6 PM. Emergency is open 24 hours, 7 days a week.',
    hi: 'बाह्य रोगी: सोमवार से शुक्रवार, सुबह 8 से शाम 6। आपातकाल: 24/7।',
    kn: 'ಹೊರರೋಗಿ: ಸೋಮ–ಶುಕ್ರ ಬೆಳಿಗ್ಗೆ 8 ರಿಂದ ಸಂಜೆ 6. ತುರ್ತು: 24/7.',
  },
  location: {
    en: '123 Health Avenue, Medical District, near Central Metro Station. Free parking in Lots A, B and C.',
    hi: '123 हेल्थ एवेन्यू, मेडिकल डिस्ट्रिक्ट। सेंट्रल मेट्रो के पास। मुफ्त पार्किंग।',
    kn: '123 ಹೆಲ್ತ್ ಅವೆನ್ಯೂ, ಮೆಡಿಕಲ್ ಡಿಸ್ಟ್ರಿಕ್ಟ್. ಸೆಂಟ್ರಲ್ ಮೆಟ್ರೋ ಸಮೀಪ.',
  },
  invalid_date: {
    en: 'I did not catch the date. Please say something like "tomorrow", "3 May", or "next Monday".',
    hi: 'तारीख समझ नहीं आई। "कल", "3 मई" या "अगले सोमवार" कहें।',
    kn: 'ದಿನಾಂಕ ಅರ್ಥವಾಗಲಿಲ್ಲ. "ನಾಳೆ", "3 ಮೇ" ಅಥವಾ "ಮುಂದಿನ ಸೋಮವಾರ" ಹೇಳಿ.',
  },
  invalid_time: {
    en: 'I did not catch the time. Please say something like "10 AM", "2:30 PM", or "morning".',
    hi: 'समय समझ नहीं आया। "10 बजे", "दोपहर 2:30" या "सुबह" कहें।',
    kn: 'ಸಮಯ ಅರ್ಥವಾಗಲಿಲ್ಲ. "10 AM", "ಮಧ್ಯಾಹ್ನ 2:30" ಅಥವಾ "ಬೆಳಿಗ್ಗೆ" ಹೇಳಿ.',
  },
  default: {
    en: 'I can help you book or check appointments, answer hospital questions, or handle emergencies. What would you like?',
    hi: 'मैं अपॉइंटमेंट बुक करने, चेक करने या अस्पताल की जानकारी देने में मदद कर सकता हूं।',
    kn: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು, ಪರಿಶೀಲಿಸಲು ಅಥವಾ ಆಸ್ಪತ್ರೆ ಮಾಹಿತಿಗಾಗಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.',
  },
}

function g(key, lang, ...args) {
  const entry = STR[key]
  if (!entry) return key
  const val = entry[lang] || entry.en
  return typeof val === 'function' ? val(...args) : val
}

// ── LOCAL STATE MACHINE ───────────────────────────────────────────
function makeLocalCtx() {
  return { stage: null, data: {} }
}

function runLocalMachine(text, ctx, lang) {
  /**
   * Returns { reply, ctx, appointment }
   * ctx is mutated in-place (it's a ref value)
   */
  const t = text.toLowerCase().trim()

  // ── STAGE: collecting name ───────────────────────────────────
  if (ctx.stage === 'name') {
    ctx.data.name = text.trim()
    ctx.stage = 'phone'
    return { reply: g('ask_phone', lang, ctx.data.name), appointment: null }
  }

  // ── STAGE: collecting phone ──────────────────────────────────
  if (ctx.stage === 'phone') {
    const ph = parsePhone(text) || text.trim()
    if (ph.replace(/\D/g,'').length < 7) {
      return { reply: g('ask_phone', lang, ctx.data.name || ''), appointment: null }
    }
    ctx.data.phone = ph
    ctx.stage = 'dept'
    return { reply: g('ask_dept', lang), appointment: null }
  }

  // ── STAGE: collecting department ─────────────────────────────
  if (ctx.stage === 'dept') {
    const dept = detectDept(text) || text.trim()
    ctx.data.dept = dept
    ctx.stage = 'date'
    return { reply: g('ask_date', lang), appointment: null }
  }

  // ── STAGE: collecting date ───────────────────────────────────
  if (ctx.stage === 'date') {
    const date = parseDate(text)
    if (!date) return { reply: g('invalid_date', lang), appointment: null }
    ctx.data.date = date
    ctx.stage = 'time'
    return { reply: g('ask_time', lang), appointment: null }
  }

  // ── STAGE: collecting time ───────────────────────────────────
  if (ctx.stage === 'time') {
    const time = parseTime(text)
    if (!time) return { reply: g('invalid_time', lang), appointment: null }
    ctx.data.time = time
    ctx.stage = 'confirm'
    return { reply: g('confirm', lang, ctx.data), appointment: null }
  }

  // ── STAGE: confirmation ──────────────────────────────────────
  if (ctx.stage === 'confirm') {
    if (isYes(text)) {
      const ref = Math.random().toString(36).slice(2,10).toUpperCase()
      const appt = { ...ctx.data, ref, status: 'scheduled' }
      ctx.stage = null; ctx.data = {}
      return { reply: g('booked', lang, ref, appt), appointment: appt }
    }
    if (isNo(text)) {
      ctx.stage = null; ctx.data = {}
      return { reply: g('cancelled', lang), appointment: null }
    }
    // Unclear — repeat confirm
    return { reply: g('confirm', lang, ctx.data), appointment: null }
  }

  // ── STAGE: check phone ───────────────────────────────────────
  if (ctx.stage === 'check_phone') {
    const ph = parsePhone(text) || text.trim()
    ctx.stage = null
    return {
      reply: `I searched for appointments for ${ph}. In offline mode I cannot access the database. Please run the backend server to look up real appointments.`,
      appointment: null
    }
  }

  // ── INTENT DETECTION (no stage) ──────────────────────────────
  // Emergency
  const EMG = ['emergency','chest pain','heart attack','cant breathe','bleeding','unconscious','dying','आपातकाल','ತುರ್ತು']
  if (EMG.some(w => t.includes(w))) {
    ctx.stage = null; ctx.data = {}
    return { reply: g('emergency', lang), appointment: null }
  }

  // Book
  const BOOK = ['book','schedule','appointment','reserve','new appointment','बुक','अपॉइंटमेंट','ಬುಕ್','ಅಪಾಯಿಂಟ್']
  if (BOOK.some(w => t.includes(w))) {
    ctx.stage = 'name'; ctx.data = {}
    return { reply: g('ask_name', lang), appointment: null }
  }

  // Check
  const CHECK = ['check','my appointment','existing','upcoming','status','मेरी','ನನ್ನ']
  if (CHECK.some(w => t.includes(w))) {
    ctx.stage = 'check_phone'
    return { reply: g('ask_check_phone', lang), appointment: null }
  }

  // Hours
  const HOURS = ['hours','timing','open','close','when','समय','ಸಮಯ']
  if (HOURS.some(w => t.includes(w))) {
    return { reply: g('hours', lang), appointment: null }
  }

  // Location
  const LOC = ['location','address','where','directions','पता','ವಿಳಾಸ']
  if (LOC.some(w => t.includes(w))) {
    return { reply: g('location', lang), appointment: null }
  }

  // Greeting
  const HI = ['hello','hi','hey','namaste','नमस्ते','ನಮಸ್ಕಾರ']
  if (HI.some(w => t.includes(w))) {
    return { reply: g('greet', lang), appointment: null }
  }

  return { reply: g('default', lang), appointment: null }
}

// ── WAVE BARS ─────────────────────────────────────────────────────
const WAVE_H = [5,9,16,22,28,20,14,26,18,10,6,12,22,16,8]
function WaveBars({ active }) {
  return (
    <div className="flex items-center gap-1 h-10" aria-hidden>
      {WAVE_H.map((h,i) => (
        <div key={i}
          className={`wave-bar rounded-sm${active?' active':''}`}
          style={{
            width:3, height:h,
            background: active?'#0ea5b0':'#334155',
            '--wave-dur':`${0.45+i*0.05}s`,
            animationDelay:`${i*45}ms`,
            transition:'background 0.3s',
          }}
        />
      ))}
    </div>
  )
}

// ── STATUS META ───────────────────────────────────────────────────
const STATUS_META = {
  idle:     { dot:'#475569', label:{en:'Ready',      hi:'तैयार',        kn:'ಸಿದ್ಧ'          }},
  listening:{ dot:'#10b981', label:{en:'Listening…', hi:'सुन रहा है…',  kn:'ಕೇಳುತ್ತಿದ್ದೇನೆ…' }},
  thinking: { dot:'#f59e0b', label:{en:'Thinking…',  hi:'सोच रहा है…',  kn:'ಯೋಚಿಸುತ್ತಿದ್ದೇನೆ…'}},
  speaking: { dot:'#0ea5b0', label:{en:'AI Speaking…',hi:'AI बोल रही है…',kn:'AI ಮಾತಾಡುತ್ತಿದೆ…'}},
}

// ─────────────────────────────────────────────────────────────────
export default function VoiceAgentWidget() {
  const { lang }                        = useTranslation()
  const { t }                           = useTranslation()
  const { showToast, addNotification }  = useApp()
  const { speak, stop: stopSpeech }     = useSpeech()

  const [status,    setStatus]    = useState('idle')
  const [messages,  setMessages]  = useState([])
  const [interim,   setInterim]   = useState('')
  const [permError, setPermError] = useState(null)
  const [backendOK, setBackendOK] = useState(null)

  const sessionId  = useRef(getSessionId())
  const localCtx   = useRef(makeLocalCtx())   // persistent local state machine context
  const thinkTimer = useRef(null)
  const scrollRef  = useRef(null)
  const langRef    = useRef(lang)
  const startSRRef = useRef(null)             // holds startSR fn to avoid hoisting issues

  useEffect(() => { langRef.current = lang }, [lang])

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, interim])

  // Reset when language changes
  useEffect(() => {
    stopSpeech()
    clearTimeout(thinkTimer.current)
    setMessages([])
    setStatus('idle')
    setInterim('')
    localCtx.current = makeLocalCtx()
  }, [lang, stopSpeech])

  // ── Process what user said ─────────────────────────────────────
  const processUserSpeech = useCallback(async (text) => {
    if (!text?.trim()) return
    const userText = text.trim()

    setMessages(prev => [...prev, { role:'user', text:userText }])
    setInterim('')
    setStatus('thinking')
    clearTimeout(thinkTimer.current)

    // Emergency notification
    if (/emergency|chest pain|heart attack|cant breathe|unconscious|dying/i.test(userText)) {
      addNotification({ type:'emergency', title:'🚨 Emergency Voice Call', body:userText.slice(0,80) })
    }

    thinkTimer.current = setTimeout(async () => {
      let reply = ''
      let appt  = null

      // Try backend first
      try {
        const data = await sendChat({
          message: userText,
          session_id: sessionId.current,
          language: langRef.current,
        })
        if (data?.reply) {
          reply = data.reply
          appt  = data.appointment || null
          setBackendOK(true)
        }
      } catch {
        setBackendOK(false)
      }

      // If backend failed → run local state machine (maintains context)
      if (!reply) {
        const result = runLocalMachine(userText, localCtx.current, langRef.current)
        reply = result.reply
        appt  = result.appointment
      }

      setMessages(prev => [...prev, { role:'ai', text:reply, appt }])
      setStatus('speaking')

      speak(reply, langRef.current, () => {
        setStatus('listening')
        // Re-open mic for next turn
        if (startSRRef.current) startSRRef.current()
      })
    }, 300)
  }, [speak, addNotification])

  // ── Speech recognition ─────────────────────────────────────────
  const {
    listening, transcript: liveText,
    error: srError, start: startSR, stop: stopSR, abort: abortSR, supported,
  } = useSpeechRecognition({
    lang,
    onResult: processUserSpeech,
    onEnd: () => { if (status === 'listening') setStatus('idle') },
  })

  // Keep startSRRef current
  useEffect(() => { startSRRef.current = startSR }, [startSR])

  // Show live interim
  useEffect(() => { setInterim(liveText) }, [liveText])

  // Handle mic errors
  useEffect(() => {
    if (!srError) return
    if (srError === 'not-allowed' || srError === 'permission-denied') {
      setPermError('Microphone access denied. Allow microphone in browser settings and refresh.')
    } else if (srError === 'not-supported') {
      setPermError('Speech recognition requires Chrome or Edge browser.')
    } else if (!['no-speech','network','aborted'].includes(srError)) {
      setPermError(`Voice error: ${srError}`)
    }
  }, [srError])

  // ── Controls ───────────────────────────────────────────────────
  function handleStart() {
    if (!supported) { showToast('Voice requires Chrome or Edge browser.','warning'); return }
    setPermError(null)
    stopSpeech()

    if (messages.length === 0) {
      const greet = g('greet', lang)
      setMessages([{ role:'ai', text:greet }])
      setStatus('speaking')
      speak(greet, lang, () => {
        setStatus('listening')
        startSR()
      })
    } else {
      setStatus('listening')
      startSR()
    }
  }

  function handleStop() {
    clearTimeout(thinkTimer.current)
    abortSR()
    stopSpeech()
    setStatus('idle')
    setInterim('')
  }

  function handleReset() {
    handleStop()
    setMessages([])
    setPermError(null)
    setBackendOK(null)
    localCtx.current  = makeLocalCtx()
    sessionId.current = getSessionId()
  }

  const isActive   = status !== 'idle'
  const statusMeta = STATUS_META[status] || STATUS_META.idle
  const statusLabel = statusMeta.label[lang] || statusMeta.label.en

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

        {/* ── Orb panel ──────────────────────────────────────────── */}
        <div className="rounded-2xl p-7 flex flex-col items-center"
          style={{ background:'linear-gradient(165deg,#0a1628,#0d2545)',
                   border:'1px solid rgba(14,165,176,0.15)', minHeight:460 }}>

          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-0.5">
            {t('voice.title')}
          </p>
          <p className="text-xs text-slate-600 mb-1">{t('voice.subtitle')}</p>

          {backendOK !== null && (
            <p className="text-[10px] font-semibold mb-4"
              style={{ color: backendOK ? '#10b981':'#f59e0b' }}>
              {backendOK ? '● Backend Connected' : '○ Local AI Mode — backend offline'}
            </p>
          )}
          {backendOK === null && <div className="mb-4"/>}

          {/* Stage indicator — shows what we're collecting */}
          {localCtx.current.stage && (
            <div className="text-[10px] font-bold mb-3 px-3 py-1 rounded-full"
              style={{ background:'rgba(14,165,176,0.15)', color:'#14c8d4' }}>
              Collecting: {localCtx.current.stage.replace('_',' ')}
            </div>
          )}

          {/* Orb */}
          <div className="relative w-32 h-32 mb-6"
            style={{ animation: isActive ? 'glow 3s ease-in-out infinite':'none' }}>
            <div className="absolute inset-0 rounded-full" style={{
              background:'radial-gradient(circle at 40% 35%,rgba(20,200,212,0.3),rgba(14,165,176,0.12) 60%,transparent)',
              border:`2px solid rgba(14,165,176,${isActive?0.7:0.25})`,
              transition:'border-color 0.4s',
            }}/>
            <div className="absolute inset-5 rounded-full flex items-center justify-center"
              style={{ background:'radial-gradient(circle,rgba(14,165,176,0.15),transparent)' }}>
              {listening
                ? <Mic    size={32} style={{ color:'#14c8d4' }}/>
                : status==='speaking'
                  ? <Volume2 size={32} style={{ color:'#10d9a0' }}/>
                  : <MicOff  size={32} style={{ color:'#475569' }}/>}
            </div>
          </div>

          <WaveBars active={isActive}/>

          {interim && (
            <p className="text-xs mt-3 mb-1 text-center max-w-48 italic leading-relaxed"
              style={{ color:'#14c8d4' }}>"{interim}"</p>
          )}

          <div className="flex items-center gap-2 px-4 py-2 rounded-full mt-4 mb-5"
            style={{ background:'rgba(255,255,255,0.07)' }}>
            <div className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background:statusMeta.dot,
                animation:isActive?'pulseSoft 1.5s ease-in-out infinite':'none' }}/>
            <span className="text-xs font-bold text-white">{statusLabel}</span>
          </div>

          {permError && (
            <div className="flex items-start gap-2 text-xs text-amber-400 mb-4 text-center max-w-56 leading-relaxed px-2">
              <AlertTriangle size={13} className="flex-shrink-0 mt-0.5"/>
              <span>{permError}</span>
            </div>
          )}

          <div className="flex gap-3 flex-wrap justify-center">
            {status === 'idle' && (
              <motion.button whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}
                onClick={handleStart}
                className="flex items-center gap-2 text-white text-sm font-bold px-6 py-2.5 rounded-xl border-none cursor-pointer"
                style={{ background:'linear-gradient(135deg,#0ea5b0,#10d9a0)',
                         boxShadow:'0 4px 18px rgba(14,165,176,0.45)', fontFamily:'inherit' }}>
                <Mic size={15}/> {t('voice.startMic')}
              </motion.button>
            )}
            {isActive && (
              <motion.button whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}
                onClick={handleStop}
                className="flex items-center gap-2 text-white text-sm font-bold px-6 py-2.5 rounded-xl border-none cursor-pointer"
                style={{ background:'#ef4444', boxShadow:'0 4px 18px rgba(239,68,68,0.35)', fontFamily:'inherit' }}>
                <Square size={13}/> {t('voice.stopMic')}
              </motion.button>
            )}
            {messages.length > 0 && (
              <button onClick={handleReset}
                className="flex items-center gap-1.5 text-slate-400 text-xs font-medium px-4 py-2.5 rounded-xl border cursor-pointer"
                style={{ background:'transparent', borderColor:'rgba(255,255,255,0.15)', fontFamily:'inherit' }}>
                <RotateCcw size={12}/> Reset
              </button>
            )}
          </div>

          {!supported && (
            <p className="text-xs text-slate-500 mt-4 text-center">
              ⚠️ Use Chrome or Edge for voice recognition
            </p>
          )}
        </div>

        {/* ── Transcript ─────────────────────────────────────────── */}
        <div className="card p-5 flex flex-col">
          <p className="section-title mb-1">{t('voice.transcript')}</p>
          <p className="section-sub mb-4">{t('voice.transcriptSub')}</p>

          <div ref={scrollRef}
            className="flex-1 flex flex-col gap-3 overflow-y-auto"
            style={{ minHeight:300, maxHeight:380 }}
            aria-live="polite">

            {messages.length===0 && !interim && (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400 text-center px-4">
                {t('voice.noTranscript')}
              </div>
            )}

            <AnimatePresence initial={false}>
              {messages.map((msg,i) => (
                <motion.div key={i}
                  initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.2 }}
                  className={`flex flex-col ${msg.role==='user'?'items-end':'items-start'}`}>
                  <div className="max-w-xs px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed"
                    style={{
                      background: msg.role==='ai'?'rgba(14,165,176,0.1)':'#f1f5f9',
                      border:     msg.role==='ai'?'1px solid rgba(14,165,176,0.2)':'1px solid #e2e8f0',
                      borderBottomLeftRadius:  msg.role==='ai'?3:16,
                      borderBottomRightRadius: msg.role==='user'?3:16,
                    }}>
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-1"
                      style={{ color:msg.role==='ai'?'#0ea5b0':'#94a3b8' }}>
                      {msg.role==='ai'?`🤖 ${t('voice.aiAssistant')}`:`👤 ${t('voice.patient')}`}
                    </p>
                    {msg.text}
                    {/* Show appointment confirmation card */}
                    {msg.appt && (
                      <div className="mt-2 p-2 rounded-lg text-[10px]"
                        style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)' }}>
                        <p className="font-bold text-emerald-600 mb-1">✅ Appointment Booked</p>
                        <p style={{ color:'#065f46' }}>Ref: <strong>{msg.appt.ref}</strong></p>
                        <p style={{ color:'#065f46' }}>{msg.appt.dept} · {msg.appt.date} · {msg.appt.time}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {status==='thinking' && (
                <motion.div key="thinking" initial={{ opacity:0 }} animate={{ opacity:1 }} className="flex items-start">
                  <div className="px-3.5 py-2.5 rounded-2xl rounded-bl text-xs"
                    style={{ background:'rgba(14,165,176,0.08)', border:'1px solid rgba(14,165,176,0.15)' }}>
                    <span style={{ color:'#0ea5b0' }}>● ● ●</span>
                  </div>
                </motion.div>
              )}

              {interim && (
                <motion.div key="interim" initial={{ opacity:0 }} animate={{ opacity:1 }} className="flex flex-col items-end">
                  <div className="max-w-xs px-3.5 py-2 rounded-2xl rounded-br text-xs italic"
                    style={{ background:'#f1f5f9', border:'1px dashed #cbd5e1', color:'#94a3b8' }}>
                    {interim}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ── IVR Config ──────────────────────────────────────────────── */}
      <div className="card p-5">
        <p className="section-title mb-4">📞 Twilio IVR Configuration</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label:'Phone Number',    value:'+1 252 769 4092',         color:'#0ea5b0' },
            { label:'Voice Engine',    value:'Polly.Aditi (Indian EN)', color:'#38bdf8' },
            { label:'Languages',       value:'EN · HI · KN',            color:'#10d9a0' },
            { label:'Voice Webhook',   value:'/twilio/voice',           color:'#f59e0b' },
            { label:'Process Webhook', value:'/twilio/process',         color:'#f59e0b' },
            { label:'Backend Status',
              value: backendOK===null?'Checking…':backendOK?'✅ Online':'⚠️ Offline — local AI active',
              color: backendOK===null?'#94a3b8':backendOK?'#10b981':'#f59e0b' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-slate-50 rounded-xl p-3">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{label}</p>
              <p className="text-xs font-bold" style={{ color }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
