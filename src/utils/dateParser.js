/**
 * dateParser.js — Natural language date parsing
 * Handles: "3 May", "May 5th", "tomorrow", "next Friday", "2026-05-03"
 * No heavy libraries needed.
 */

const MONTHS = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
  // Hindi
  जनवरी: 0, फरवरी: 1, मार्च: 2, अप्रैल: 3, मई: 4, जून: 5,
  जुलाई: 6, अगस्त: 7, सितंबर: 8, अक्टूबर: 9, नवंबर: 10, दिसंबर: 11,
}

const DAYS = {
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
}

const TIME_WORDS = {
  morning: '09:00',
  afternoon: '14:00',
  evening: '16:00',
  night: '18:00',
  noon: '12:00',
  midnight: '00:00',
  // Hindi
  सुबह: '09:00',
  दोपहर: '14:00',
  शाम: '16:00',
  रात: '18:00',
}

function padDate(d) {
  return String(d).padStart(2, '0')
}

function formatDate(date) {
  return `${date.getFullYear()}-${padDate(date.getMonth() + 1)}-${padDate(date.getDate())}`
}

function parseTime(input) {
  // "9:30", "10:00 AM", "14:30"
  const t = input.toLowerCase().trim()
  for (const [word, time] of Object.entries(TIME_WORDS)) {
    if (t.includes(word)) return time
  }
  const match = t.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)?/)
  if (match) {
    let h = parseInt(match[1])
    const m = match[2] ? parseInt(match[2]) : 0
    const ampm = match[3]
    if (ampm === 'pm' && h < 12) h += 12
    if (ampm === 'am' && h === 12) h = 0
    return `${padDate(h)}:${padDate(m)}`
  }
  return null
}

/**
 * parseNaturalDate(input)
 * Returns { date: 'YYYY-MM-DD', time: 'HH:MM', ambiguous: bool, suggestion: string }
 * or null if unparseable.
 */
export function parseNaturalDate(input) {
  if (!input) return null
  const raw = input.toLowerCase().trim()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  let date = null
  let time = null

  // Extract time
  const timeMatch = raw.match(/\b(\d{1,2}(:\d{2})?\s*(am|pm)?|morning|afternoon|evening|night|noon|सुबह|दोपहर|शाम|रात)\b/)
  if (timeMatch) time = parseTime(timeMatch[0])

  // ISO: 2025-05-03
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    const d = new Date(raw)
    if (!isNaN(d)) return { date: formatDate(d), time, ambiguous: false, suggestion: null }
  }

  // "today"
  if (/\btoday\b|आज|ಇಂದು/.test(raw)) {
    date = new Date(today)
  }

  // "tomorrow"
  else if (/\btomorrow\b|कल\b|ನಾಳೆ/.test(raw)) {
    date = new Date(today)
    date.setDate(date.getDate() + 1)
  }

  // "day after tomorrow"
  else if (/day after tomorrow/.test(raw)) {
    date = new Date(today)
    date.setDate(date.getDate() + 2)
  }

  // "next [day]"
  else if (/next\s+(\w+)/.test(raw)) {
    const dayMatch = raw.match(/next\s+(\w+)/)
    const dayName = dayMatch[1]
    const targetDay = DAYS[dayName]
    if (targetDay !== undefined) {
      date = new Date(today)
      const currentDay = date.getDay()
      let daysUntil = targetDay - currentDay
      if (daysUntil <= 0) daysUntil += 7
      date.setDate(date.getDate() + daysUntil)
    }
  }

  // "this [day]"
  else if (/this\s+(\w+)/.test(raw)) {
    const dayMatch = raw.match(/this\s+(\w+)/)
    const dayName = dayMatch[1]
    const targetDay = DAYS[dayName]
    if (targetDay !== undefined) {
      date = new Date(today)
      const currentDay = date.getDay()
      let daysUntil = targetDay - currentDay
      if (daysUntil < 0) daysUntil += 7
      date.setDate(date.getDate() + daysUntil)
    }
  }

  // "3 May", "May 3", "May 3rd", "3rd May 2025"
  else {
    // Try "DD Month YYYY" or "Month DD YYYY"
    const monthKeys = Object.keys(MONTHS).join('|')
    const patterns = [
      new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthKeys})(?:\\s+(\\d{4}))?`, 'i'),
      new RegExp(`(${monthKeys})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?`, 'i'),
    ]

    for (const pattern of patterns) {
      const m = raw.match(pattern)
      if (m) {
        let day, month, year
        if (/^\d/.test(m[1])) {
          day = parseInt(m[1])
          month = MONTHS[m[2].toLowerCase()]
          year = m[3] ? parseInt(m[3]) : today.getFullYear()
        } else {
          month = MONTHS[m[1].toLowerCase()]
          day = parseInt(m[2])
          year = m[3] ? parseInt(m[3]) : today.getFullYear()
        }
        if (month !== undefined && day) {
          date = new Date(year, month, day)
          // If date is in past, assume next year
          if (date < today) date.setFullYear(today.getFullYear() + 1)
        }
        break
      }
    }
  }

  if (!date || isNaN(date)) return null

  const dateStr = formatDate(date)
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December']
  const suggestion = `${dayNames[date.getDay()]}, ${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}${time ? ` at ${time}` : ''}`

  return {
    date: dateStr,
    time: time || '09:00',
    ambiguous: !time,
    suggestion,
  }
}

/**
 * isValidFutureDate(dateStr)
 * Returns true if date is today or in the future.
 */
export function isValidFutureDate(dateStr) {
  if (!dateStr) return false
  const d = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return d >= today
}
