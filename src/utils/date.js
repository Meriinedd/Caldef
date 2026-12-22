export function getTodayKey() {
  const now = new Date()
  return formatDateKey(now)
}

export function formatDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function shiftDateKey(dateKey, offsetDays) {
  const date = parseDateKey(dateKey)
  date.setDate(date.getDate() + offsetDays)
  return formatDateKey(date)
}

export function formatThaiDate(dateKey) {
  const date = parseDateKey(dateKey)
  const todayKey = getTodayKey()
  const yesterdayKey = shiftDateKey(todayKey, -1)
  const tomorrowKey = shiftDateKey(todayKey, 1)

  const formatted = new Intl.DateTimeFormat('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)

  if (dateKey === todayKey) return `วันนี้ • ${formatted}`
  if (dateKey === yesterdayKey) return `เมื่อวาน • ${formatted}`
  if (dateKey === tomorrowKey) return `พรุ่งนี้ • ${formatted}`
  return formatted
}
