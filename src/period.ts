import { addDays, parseISODate, toISODate } from './format'

export type PeriodKind = 'week' | 'month' | 'year'

export interface Period {
  kind: PeriodKind
  start: string
  end: string
  /** Each day (week/month) or each month's first day (year) inside the period. */
  buckets: { key: string; label: string; start: string; end: string }[]
  label: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const WD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

/** Monday of the week containing `iso`. */
export function weekStart(iso: string) {
  const d = parseISODate(iso)
  const dow = (d.getDay() + 6) % 7
  return addDays(iso, -dow)
}

/** Period of `kind` containing `anchor`, shifted by `offset` periods. */
export function getPeriod(kind: PeriodKind, anchor: string, offset = 0): Period {
  const a = parseISODate(anchor)
  if (kind === 'week') {
    const start = addDays(weekStart(anchor), offset * 7)
    const end = addDays(start, 6)
    const buckets = Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i)
      return { key: d, label: WD[i], start: d, end: d }
    })
    const s = parseISODate(start), e = parseISODate(end)
    return { kind, start, end, buckets, label: `${pad(s.getDate())}/${pad(s.getMonth() + 1)} – ${pad(e.getDate())}/${pad(e.getMonth() + 1)}` }
  }
  if (kind === 'month') {
    const first = new Date(a.getFullYear(), a.getMonth() + offset, 1)
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
    const buckets = Array.from({ length: last.getDate() }, (_, i) => {
      const d = toISODate(new Date(first.getFullYear(), first.getMonth(), i + 1))
      return { key: d, label: String(i + 1), start: d, end: d }
    })
    return { kind, start: toISODate(first), end: toISODate(last), buckets, label: `Tháng ${first.getMonth() + 1}/${first.getFullYear()}` }
  }
  const y = a.getFullYear() + offset
  const buckets = Array.from({ length: 12 }, (_, m) => ({
    key: `${y}-${pad(m + 1)}`,
    label: `T${m + 1}`,
    start: toISODate(new Date(y, m, 1)),
    end: toISODate(new Date(y, m + 1, 0)),
  }))
  return { kind, start: `${y}-01-01`, end: `${y}-12-31`, buckets, label: `Năm ${y}` }
}

export const PREV_LABEL: Record<PeriodKind, string> = { week: 'tuần trước', month: 'tháng trước', year: 'năm trước' }
