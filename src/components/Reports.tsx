import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { FALLBACK_CATEGORY, useCategories } from '../hooks'
import { money, shortMoney, today } from '../format'
import { getPeriod, PREV_LABEL, type PeriodKind } from '../period'
import type { Category, Transaction, TxType } from '../types'
import { Bars } from './Bars'
import { Cumulative } from './Cumulative'
import { CategoryBadge, CategoryIcon } from './CategoryBadge'
import { Donut, type Slice } from './Donut'
import { Icon } from './Icon'

const KINDS: { id: PeriodKind; label: string }[] = [
  { id: 'week', label: 'Tuần' },
  { id: 'month', label: 'Tháng' },
  { id: 'year', label: 'Năm' },
]
const MAX_SLICES = 6
const OTHER_COLOR = '#9AA9A6'

function sum(txs: Transaction[], type: TxType) {
  return txs.reduce((s, t) => s + (t.type === type ? t.amount : 0), 0)
}

export function Reports() {
  const [kind, setKind] = useState<PeriodKind>('month')
  const [offset, setOffset] = useState(0)
  const [breakdown, setBreakdown] = useState<TxType>('expense')
  const [activeCat, setActiveCat] = useState<string | number | undefined>()
  const { byId } = useCategories()

  const t = today()
  const period = getPeriod(kind, t, offset)
  const prev = getPeriod(kind, t, offset - 1)

  const txs = useLiveQuery(() => db.transactions.where('date').between(period.start, period.end, true, true).toArray(), [period.start, period.end])
  const prevTxs = useLiveQuery(() => db.transactions.where('date').between(prev.start, prev.end, true, true).toArray(), [prev.start, prev.end])

  const income = sum(txs ?? [], 'income')
  const expense = sum(txs ?? [], 'expense')
  const prevExpense = sum(prevTxs ?? [], 'expense')
  const prevIncome = sum(prevTxs ?? [], 'income')

  const { slices, rows, total } = useMemo(() => {
    const byCat = new Map<number, number>()
    for (const x of txs ?? []) if (x.type === breakdown) byCat.set(x.categoryId, (byCat.get(x.categoryId) ?? 0) + x.amount)
    const sorted = [...byCat.entries()].sort((a, b) => b[1] - a[1])
    const total = sorted.reduce((s, [, v]) => s + v, 0)
    const rows = sorted.map(([id, value]) => ({ cat: byId.get(id) ?? FALLBACK_CATEGORY, id, value }))
    // Keep the biggest categories as their own slice; the long tail folds into one gray "Khác" slice.
    const head = rows.slice(0, rows.length > MAX_SLICES ? MAX_SLICES - 1 : MAX_SLICES)
    const tail = rows.slice(head.length)
    const slices: Slice[] = head.map((r) => ({ key: r.id, value: r.value, color: r.cat.color, label: r.cat.name }))
    if (tail.length) slices.push({ key: 'other', value: tail.reduce((s, r) => s + r.value, 0), color: OTHER_COLOR, label: 'Các mục khác' })
    return { slices, rows, total }
  }, [txs, breakdown, byId])

  const bars = useMemo(() => period.buckets.map((b) => {
    let inc = 0, exp = 0
    for (const x of txs ?? []) if (x.date >= b.start && x.date <= b.end) { if (x.type === 'income') inc += x.amount; else exp += x.amount }
    return { key: b.key, label: b.label, income: inc, expense: exp }
  }), [txs, period.buckets])

  const tailIds = new Set(rows.slice(slices.length && slices[slices.length - 1].key === 'other' ? slices.length - 1 : rows.length).map((r) => r.id))
  const isActive = (id: number) => activeCat === id || (activeCat === 'other' && tailIds.has(id))
  const highlight = kind === 'year' ? t.slice(0, 7) : t

  return (
    <div className="px-4 pb-28">
      <div className="flex bg-chip rounded-2xl p-1 mt-1">
        {KINDS.map((k) => (
          <button key={k.id} onClick={() => { setKind(k.id); setOffset(0) }} className={`flex-1 py-2 rounded-xl font-semibold ${kind === k.id ? 'bg-surface text-ink shadow-sm' : 'text-muted'}`}>
            {k.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between py-2">
        <button onClick={() => setOffset(offset - 1)} className="p-2 -ml-2 text-muted" aria-label="Kỳ trước"><Icon name="chevronLeft" /></button>
        <div className="font-semibold">{period.label}</div>
        <button onClick={() => setOffset(offset + 1)} disabled={offset >= 0} className="p-2 -mr-2 text-muted disabled:opacity-30" aria-label="Kỳ sau"><Icon name="chevronRight" /></button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <SummaryTile label="Thu" value={income} prev={prevIncome} tone="income" prevLabel={PREV_LABEL[kind]} goodWhenUp />
        <SummaryTile label="Chi" value={expense} prev={prevExpense} tone="expense" prevLabel={PREV_LABEL[kind]} />
      </div>
      <div className="mt-3 bg-surface rounded-2xl px-4 py-3 flex justify-between items-center">
        <span className="text-muted">Còn lại</span>
        <span className={`num text-lg font-bold ${income - expense >= 0 ? 'text-income' : 'text-expense'}`}>
          {income - expense < 0 ? '−' : ''}{money(Math.abs(income - expense))} ₫
        </span>
      </div>

      <section className="mt-5 bg-surface rounded-3xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Tiền {breakdown === 'expense' ? 'đi' : 'đến từ'} đâu</h2>
          <div className="flex bg-chip rounded-xl p-0.5 text-sm">
            {(['expense', 'income'] as const).map((k) => (
              <button key={k} onClick={() => { setBreakdown(k); setActiveCat(undefined) }} className={`px-3 py-1 rounded-lg font-semibold ${breakdown === k ? (k === 'income' ? 'bg-income text-on-tone' : 'bg-expense text-on-tone') : 'text-muted'}`}>
                {k === 'expense' ? 'Chi' : 'Thu'}
              </button>
            ))}
          </div>
        </div>
        {rows.length === 0 ? (
          <div className="text-center text-muted py-8">
            <div className="flex justify-center mb-2" aria-hidden="true"><CategoryIcon emoji={breakdown === 'expense' ? '🧾' : '💰'} size="3rem" /></div>
            Chưa có khoản {breakdown === 'expense' ? 'chi' : 'thu'} nào trong kỳ này
          </div>
        ) : (
          <>
            <Donut slices={slices} center={shortMoney(total)} sub={breakdown === 'expense' ? 'Đã chi' : 'Đã thu'} active={activeCat} onSelect={(k) => setActiveCat(activeCat === k ? undefined : k)} />
            <div className="mt-4 flex flex-col gap-1">
              {rows.map((r) => (
                <CategoryRow key={r.id} cat={r.cat} value={r.value} total={total} active={isActive(r.id)} dim={activeCat !== undefined && !isActive(r.id)}
                  onClick={() => setActiveCat(activeCat === r.id ? undefined : (tailIds.has(r.id) ? 'other' : r.id))} />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="mt-5 bg-surface rounded-3xl p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold">{kind === 'year' ? 'Thu và chi mỗi tháng' : 'Thu và chi cộng dồn'}</h2>
          <div className="flex gap-3 text-sm text-muted">
            <span className="flex items-center gap-1"><i className={`w-2.5 ${kind === 'year' ? 'h-2.5 rounded-sm' : 'h-1 rounded-full'} bg-income inline-block`} />Thu</span>
            <span className="flex items-center gap-1"><i className={`w-2.5 ${kind === 'year' ? 'h-2.5 rounded-sm' : 'h-1 rounded-full'} bg-expense inline-block`} />Chi</span>
          </div>
        </div>
        {kind === 'year'
          ? <Bars key={period.start} data={bars} series="both" highlight={highlight} />
          : <Cumulative key={period.start} data={bars} today={t} />}
      </section>
    </div>
  )
}

function SummaryTile({ label, value, prev, tone, prevLabel, goodWhenUp }: {
  label: string; value: number; prev: number; tone: 'income' | 'expense'; prevLabel: string; goodWhenUp?: boolean
}) {
  const diff = prev > 0 ? Math.round(((value - prev) / prev) * 100) : null
  const up = diff !== null && diff > 0
  const good = diff === null || diff === 0 ? null : goodWhenUp ? up : !up
  return (
    <div className="bg-surface rounded-2xl px-4 py-3 min-w-0">
      <div className={`text-sm font-semibold text-${tone}`}>{tone === 'income' ? '▲' : '▼'} {label}</div>
      <div className="num text-lg font-bold truncate">{money(value)}</div>
      <div className="text-[0.8125rem] text-muted mt-0.5">
        {diff === null ? <>Chưa có số {prevLabel}</> : diff === 0 ? <>Bằng {prevLabel}</> : (
          <><span className={`font-semibold ${good ? 'text-income' : 'text-expense'}`}>{up ? '↑' : '↓'} {Math.abs(diff)}%</span> so với {prevLabel}</>
        )}
      </div>
    </div>
  )
}

function CategoryRow({ cat, value, total, active, dim, onClick }: { cat: Category; value: number; total: number; active: boolean; dim: boolean; onClick: () => void }) {
  const pct = total ? (value / total) * 100 : 0
  return (
    <button onClick={onClick} className={`flex items-center gap-3 py-1.5 px-1 rounded-xl text-left transition-opacity ${active ? 'bg-chip' : ''} ${dim ? 'opacity-40' : ''}`}>
      <CategoryBadge category={cat} size={36} />
      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-2">
          <span className="font-medium truncate">{cat.name}</span>
          <span className="num font-semibold">{money(value)}</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <div className="flex-1 h-1.5 rounded-full bg-chip overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: cat.color }} />
          </div>
          <span className="num text-[0.8125rem] text-muted w-9 text-right">{Math.round(pct)}%</span>
        </div>
      </div>
    </button>
  )
}
