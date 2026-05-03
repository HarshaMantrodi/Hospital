// ── APPOINTMENTS ─────────────────────────────────────────────────
export const appointments = [
  { id: 'A1B2C3D4', name: 'Arjun Sharma', phone: '+91 98765 43210', dept: 'Cardiology', date: '2025-05-02', time: '10:00', status: 'scheduled', doctor: 'Dr. Sarah Johnson' },
  { id: 'E5F6G7H8', name: 'Priya Nair', phone: '+91 87654 32109', dept: 'Pediatrics', date: '2025-05-02', time: '11:30', status: 'scheduled', doctor: 'Dr. Emily Rodriguez' },
  { id: 'I9J0K1L2', name: 'Ravi Kumar', phone: '+91 76543 21098', dept: 'Neurology', date: '2025-05-03', time: '09:00', status: 'scheduled', doctor: 'Dr. Michael Chen' },
  { id: 'M3N4O5P6', name: 'Meera Iyer', phone: '+91 65432 10987', dept: 'Orthopedics', date: '2025-05-03', time: '14:00', status: 'scheduled', doctor: 'Dr. James Patel' },
  { id: 'Q7R8S9T0', name: 'Suresh Reddy', phone: '+91 54321 09876', dept: 'Oncology', date: '2025-04-30', time: '10:30', status: 'cancelled', doctor: 'Dr. Lisa Wong' },
  { id: 'U1V2W3X4', name: 'Anita Desai', phone: '+91 43210 98765', dept: 'Cardiology', date: '2025-05-04', time: '09:30', status: 'scheduled', doctor: 'Dr. Sarah Johnson' },
  { id: 'Y5Z6A7B8', name: 'Vikram Singh', phone: '+91 32109 87654', dept: 'Dermatology', date: '2025-05-04', time: '11:00', status: 'scheduled', doctor: 'Dr. Priya Mehta' },
]

// ── PATIENTS ──────────────────────────────────────────────────────
export const patients = [
  { id: 'P001', name: 'Arjun Sharma', phone: '+91 98765 43210', dept: 'Cardiology', lastVisit: '2025-04-12', status: 'Active', lang: 'Hindi', visits: 8, age: 45, email: 'arjun@email.com' },
  { id: 'P002', name: 'Priya Nair', phone: '+91 87654 32109', dept: 'Pediatrics', lastVisit: '2025-04-10', status: 'Active', lang: 'Kannada', visits: 3, age: 32, email: 'priya@email.com' },
  { id: 'P003', name: 'Ravi Kumar', phone: '+91 76543 21098', dept: 'Neurology', lastVisit: '2025-03-28', status: 'Follow-up', lang: 'English', visits: 12, age: 58, email: 'ravi@email.com' },
  { id: 'P004', name: 'Meera Iyer', phone: '+91 65432 10987', dept: 'Orthopedics', lastVisit: '2025-04-15', status: 'Active', lang: 'Kannada', visits: 5, age: 41, email: 'meera@email.com' },
  { id: 'P005', name: 'Suresh Reddy', phone: '+91 54321 09876', dept: 'Oncology', lastVisit: '2025-04-08', status: 'Critical', lang: 'Hindi', visits: 21, age: 62, email: 'suresh@email.com' },
  { id: 'P006', name: 'Anita Desai', phone: '+91 43210 98765', dept: 'Cardiology', lastVisit: '2025-04-14', status: 'Active', lang: 'English', visits: 6, age: 38, email: 'anita@email.com' },
  { id: 'P007', name: 'Vikram Singh', phone: '+91 32109 87654', dept: 'Dermatology', lastVisit: '2025-04-18', status: 'Active', lang: 'Hindi', visits: 2, age: 29, email: 'vikram@email.com' },
]

// ── CALLS ─────────────────────────────────────────────────────────
export const calls = [
  { id: 'C001', caller: 'Arjun Sharma', phone: '+91 98765 43210', lang: 'Hindi', channel: 'Twilio', duration: '4:32', status: 'Booked', time: 'Today 10:23 AM', messages: 14 },
  { id: 'C002', caller: 'Priya Nair', phone: '+91 87654 32109', lang: 'Kannada', channel: 'Web', duration: '2:18', status: 'Info', time: 'Today 9:45 AM', messages: 8 },
  { id: 'C003', caller: 'Unknown', phone: '+91 76543 21098', lang: 'English', channel: 'Twilio', duration: '1:05', status: 'Emergency', time: 'Today 9:12 AM', messages: 4 },
  { id: 'C004', caller: 'Meera Iyer', phone: '+91 65432 10987', lang: 'Kannada', channel: 'Web', duration: '5:44', status: 'Booked', time: 'Yesterday 4:30 PM', messages: 19 },
  { id: 'C005', caller: 'Suresh Reddy', phone: '+91 54321 09876', lang: 'Hindi', channel: 'Twilio', duration: '3:21', status: 'Cancelled', time: 'Yesterday 2:15 PM', messages: 11 },
  { id: 'C006', caller: 'Anita Desai', phone: '+91 43210 98765', lang: 'English', channel: 'Web', duration: '6:02', status: 'Booked', time: 'Yesterday 11:00 AM', messages: 22 },
]

// ── CHART DATA ────────────────────────────────────────────────────
export const weeklyTrend = [
  { day: 'Mon', booked: 12, cancelled: 2, completed: 10 },
  { day: 'Tue', booked: 18, cancelled: 3, completed: 15 },
  { day: 'Wed', booked: 15, cancelled: 1, completed: 14 },
  { day: 'Thu', booked: 22, cancelled: 4, completed: 18 },
  { day: 'Fri', booked: 19, cancelled: 2, completed: 17 },
  { day: 'Sat', booked: 8, cancelled: 1, completed: 7 },
  { day: 'Sun', booked: 5, cancelled: 0, completed: 5 },
]

export const monthlyTrend = [
  { month: 'Jan', booked: 142, cancelled: 18 },
  { month: 'Feb', booked: 168, cancelled: 22 },
  { month: 'Mar', booked: 195, cancelled: 19 },
  { month: 'Apr', booked: 223, cancelled: 24 },
  { month: 'May', booked: 187, cancelled: 16 },
]

export const peakHours = [
  { h: '8AM', calls: 4 },
  { h: '9AM', calls: 12 },
  { h: '10AM', calls: 18 },
  { h: '11AM', calls: 22 },
  { h: '12PM', calls: 15 },
  { h: '1PM', calls: 8 },
  { h: '2PM', calls: 19 },
  { h: '3PM', calls: 24 },
  { h: '4PM', calls: 17 },
  { h: '5PM', calls: 9 },
  { h: '6PM', calls: 5 },
]

export const deptData = [
  { name: 'Cardiology', value: 28, color: '#0ea5b0' },
  { name: 'Neurology', value: 18, color: '#38bdf8' },
  { name: 'Pediatrics', value: 22, color: '#10d9a0' },
  { name: 'Orthopedics', value: 16, color: '#f59e0b' },
  { name: 'Oncology', value: 10, color: '#f43f5e' },
  { name: 'Others', value: 6, color: '#94a3b8' },
]

export const langData = [
  { name: 'English', sessions: 142, fill: '#0ea5b0' },
  { name: 'Hindi', sessions: 89, fill: '#f59e0b' },
  { name: 'Kannada', sessions: 47, fill: '#10d9a0' },
]

// ── CALENDAR BOOKINGS ─────────────────────────────────────────────
export const calendarBookings = {
  'Mon-10:00': { name: 'Arjun Sharma', dept: 'Cardiology' },
  'Mon-14:30': { name: 'Priya Nair', dept: 'Pediatrics' },
  'Tue-09:00': { name: 'Ravi Kumar', dept: 'Neurology' },
  'Tue-11:00': { name: 'Meera Iyer', dept: 'Orthopedics' },
  'Wed-10:30': { name: 'Anita Desai', dept: 'Cardiology' },
  'Thu-14:00': { name: 'Suresh Reddy', dept: 'Oncology' },
  'Fri-09:30': { name: 'Arjun Sharma', dept: 'Cardiology' },
  'Fri-11:00': { name: 'Vikram Singh', dept: 'Dermatology' },
}

// ── ACTIVITY FEED ─────────────────────────────────────────────────
export const activityFeed = [
  { msg: 'Arjun Sharma booked Cardiology — May 2', time: '2m ago', type: 'booked' },
  { msg: 'Emergency call detected from +91 765xx', time: '8m ago', type: 'emergency' },
  { msg: 'Meera Iyer checked appointments via Kannada', time: '14m ago', type: 'info' },
  { msg: 'Suresh Reddy cancelled Oncology slot', time: '22m ago', type: 'cancelled' },
  { msg: 'New patient Anita Desai registered', time: '35m ago', type: 'booked' },
  { msg: 'Vikram Singh booked Dermatology', time: '48m ago', type: 'booked' },
]

// ── AI INSIGHTS ───────────────────────────────────────────────────
export const aiInsights = [
  { icon: '📈', text: 'Appointment volume up 12% vs last week. Peak hours: 10–11 AM and 2–3 PM.' },
  { icon: '🌐', text: 'Hindi sessions growing fastest (+22%). Consider Hindi-first IVR prompt.' },
  { icon: '🏥', text: 'Cardiology & Pediatrics are top departments. Consider extended slots.' },
  { icon: '⚠️', text: 'Cancellation rate at 11% — below average. 3 emergency calls this week.' },
]

// ── DEPT COLORS ───────────────────────────────────────────────────
export const deptColors = {
  Cardiology: '#0ea5b0',
  Neurology: '#38bdf8',
  Pediatrics: '#10d9a0',
  Orthopedics: '#f59e0b',
  Oncology: '#f43f5e',
  Dermatology: '#a78bfa',
  'Internal Medicine': '#6366f1',
  'OB/GYN': '#ec4899',
  ENT: '#14b8a6',
  Surgery: '#8b5cf6',
}
