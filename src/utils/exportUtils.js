/**
 * exportUtils.js — CSV and Excel export utilities
 * Pure JavaScript — no external libraries needed for CSV.
 * Excel uses SheetJS (xlsx) via CDN-free dynamic import fallback.
 */

// ── CSV ────────────────────────────────────────────────────────────
function escapeCSV(val) {
  if (val === null || val === undefined) return ''
  const str = String(val)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportToCSV(data, filename = 'export.csv') {
  if (!data?.length) return

  const headers = Object.keys(data[0])
  const rows = [
    headers.join(','),
    ...data.map((row) => headers.map((h) => escapeCSV(row[h])).join(',')),
  ]

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

// ── XLSX via SheetJS (no bundler dependency — uses CDN) ─────────────
async function loadXLSX() {
  if (window.XLSX) return window.XLSX
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js'
    script.onload = () => resolve(window.XLSX)
    script.onerror = reject
    document.head.appendChild(script)
  })
}

export async function exportToExcel(data, filename = 'export.xlsx', sheetName = 'Sheet1') {
  if (!data?.length) return
  try {
    const XLSX = await loadXLSX()
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
    XLSX.writeFile(wb, filename)
  } catch (err) {
    console.error('Excel export failed, falling back to CSV:', err)
    exportToCSV(data, filename.replace('.xlsx', '.csv'))
  }
}

// ── PATIENT CSV helper ─────────────────────────────────────────────
export function exportPatients(patients) {
  const data = patients.map((p) => ({
    'Patient ID': p.id,
    Name: p.name,
    Phone: p.phone,
    Email: p.email || '',
    Age: p.age,
    Department: p.dept,
    Status: p.status,
    Language: p.lang,
    'Last Visit': p.lastVisit,
    'Total Visits': p.visits,
  }))
  exportToCSV(data, `patients_${new Date().toISOString().slice(0, 10)}.csv`)
}

// ── APPOINTMENT Excel helper ───────────────────────────────────────
export function exportAppointments(appointments) {
  const data = appointments.map((a) => ({
    'Ref ID': a.id,
    'Patient Name': a.name,
    Phone: a.phone || '',
    Department: a.dept,
    Date: a.date,
    Time: a.time,
    Doctor: a.doctor || '',
    Status: a.status,
  }))
  exportToExcel(data, `appointments_${new Date().toISOString().slice(0, 10)}.xlsx`, 'Appointments')
}
