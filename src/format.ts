const nf = new Intl.NumberFormat('vi-VN')

/** 1250000 -> "1.250.000" */
export function money(n: number) {
  return nf.format(Math.round(n))
}

export function signedMoney(n: number, type: 'income' | 'expense') {
  return (type === 'income' ? '+' : '−') + money(n)
}

/** Short form for tight spaces: 8.580.000 -> "8,58 tr" */
export function shortMoney(n: number, tight = false) {
  const a = Math.abs(n)
  const sign = n < 0 ? '−' : ''
  const digits = tight ? 1 : 2
  const sp = tight ? '' : ' '
  if (a >= 1e9) return sign + trim(a / 1e9, digits) + sp + 'tỷ'
  if (a >= 1e6) return sign + trim(a / 1e6, digits) + sp + 'tr'
  if (a >= 1e3) return sign + trim(a / 1e3, 0) + 'k'
  return sign + money(a)
}
function trim(x: number, digits: number) {
  return x.toLocaleString('vi-VN', { maximumFractionDigits: digits })
}

const pad = (n: number) => String(n).padStart(2, '0')

export function toISODate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseISODate(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function today() {
  return toISODate(new Date())
}

export function addDays(iso: string, days: number) {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']

/** "Hôm nay", "Hôm qua", or "Thứ Sáu, 27/11" (adds the year when it differs). */
export function dayLabel(iso: string) {
  const t = today()
  if (iso === t) return 'Hôm nay'
  if (iso === addDays(t, -1)) return 'Hôm qua'
  const d = parseISODate(iso)
  const base = `${WEEKDAYS[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`
  return d.getFullYear() === new Date().getFullYear() ? base : `${base}/${d.getFullYear()}`
}

/** Month key "2026-11" and its first/last ISO dates. */
export function monthRange(year: number, month0: number) {
  const first = new Date(year, month0, 1)
  const last = new Date(year, month0 + 1, 0)
  return { start: toISODate(first), end: toISODate(last) }
}
