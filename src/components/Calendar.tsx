import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { FALLBACK_CATEGORY, useCategories } from '../hooks'
import { dayLabel, money, monthRange, parseISODate, shortMoney, signedMoney, today } from '../format'
import type { Transaction } from '../types'
import { CategoryBadge } from './CategoryBadge'
import { Icon } from './Icon'

const WD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

export function Calendar({ selected, onSelect, onEdit }: { selected: string; onSelect: (d: string) => void; onEdit: (t: Transaction) => void }) {
  const sel = parseISODate(selected)
  const [ym, setYm] = useState({ y: sel.getFullYear(), m: sel.getMonth() })
  const { start, end } = monthRange(ym.y, ym.m)
  const { byId } = useCategories()
  const t = today()

  const txs = useLiveQuery(() => db.transactions.where('date').between(start, end, true, true).toArray(), [start, end])

  const byDay = useMemo(() => {
    const m = new Map<string, { income: number; expense: number; items: Transaction[] }>()
    for (const x of txs ?? []) {
      const d = m.get(x.date) ?? { income: 0, expense: 0, items: [] }
      if (x.type === 'income') d.income += x.amount; else d.expense += x.amount
      d.items.push(x)
      m.set(x.date, d)
    }
    return m
  }, [txs])

  const first = new Date(ym.y, ym.m, 1)
  const lead = (first.getDay() + 6) % 7
  const days = new Date(ym.y, ym.m + 1, 0).getDate()
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => start.slice(0, 8) + String(i + 1).padStart(2, '0'))]

  const shift = (d: number) => {
    const date = new Date(ym.y, ym.m + d, 1)
    setYm({ y: date.getFullYear(), m: date.getMonth() })
  }
  const isCurrent = ym.y === new Date().getFullYear() && ym.m === new Date().getMonth()
  const day = byDay.get(selected)
  const monthExpense = [...byDay.values()].reduce((s, d) => s + d.expense, 0)

  return (
    <div className="px-4 pb-32">
      <div className="flex items-center justify-between pt-0 pb-1">
        <button onClick={() => shift(-1)} className="p-2 -ml-2 text-muted" aria-label="Tháng trước"><Icon name="chevronLeft" /></button>
        <div className="text-center">
          <div className="font-semibold">Tháng {ym.m + 1}/{ym.y}</div>
          <div className="text-[0.8125rem] text-muted num">Đã chi {money(monthExpense)}</div>
        </div>
        <button onClick={() => shift(1)} disabled={isCurrent} className="p-2 -mr-2 text-muted disabled:opacity-30" aria-label="Tháng sau"><Icon name="chevronRight" /></button>
      </div>

      <div className="bg-surface rounded-3xl p-2 mt-2">
        <div className="grid grid-cols-7 text-center text-[0.75rem] font-semibold text-muted py-1">
          {WD.map((w) => <span key={w}>{w}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (!d) return <span key={'e' + i} />
            const info = byDay.get(d)
            const isSel = d === selected
            const isToday = d === t
            const future = d > t
            return (
              <button
                key={d}
                onClick={() => onSelect(d)}
                disabled={future}
                className={`rounded-xl pt-1 pb-1 flex flex-col items-center min-h-[3.25rem] ${isSel ? 'bg-primary text-on-primary' : isToday ? 'ring-2 ring-primary' : ''} ${future ? 'opacity-35' : ''}`}
                aria-label={`${dayLabel(d)}${info ? `, chi ${money(info.expense)}, thu ${money(info.income)}` : ''}`}
                aria-pressed={isSel}
              >
                <span className="num font-semibold leading-tight">{Number(d.slice(8))}</span>
                {info && info.expense > 0 && (
                  <span className={`num text-[0.6875rem] leading-tight ${isSel ? '' : 'text-expense'}`}>{shortMoney(info.expense, true)}</span>
                )}
                {info && info.income > 0 && <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isSel ? 'bg-on-primary' : 'bg-income'}`} />}
              </button>
            )
          })}
        </div>
        <div className="flex justify-center gap-4 text-[0.75rem] text-muted pt-2 pb-1">
          <span><span className="text-expense font-semibold">45k</span> số đã chi</span>
          <span className="flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-income inline-block" /> có khoản thu</span>
        </div>
      </div>

      <div className="flex justify-between items-baseline text-[0.8125rem] font-semibold text-muted uppercase tracking-wide mt-5 mb-2 px-1">
        <span>{dayLabel(selected)}</span>
        {day && (
          <span className={`num normal-case ${day.income - day.expense >= 0 ? 'text-income' : 'text-expense'}`}>
            {day.income - day.expense >= 0 ? '+' : '−'}{money(Math.abs(day.income - day.expense))}
          </span>
        )}
      </div>
      {day ? (
        <div className="bg-surface rounded-2xl divide-y divide-line">
          {day.items.sort((a, b) => b.createdAt - a.createdAt).map((x) => {
            const cat = byId.get(x.categoryId) ?? FALLBACK_CATEGORY
            return (
              <button key={x.id} onClick={() => onEdit(x)} className="w-full flex items-center gap-3 px-3 py-2.5 text-left">
                <CategoryBadge category={cat} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{cat.name}</div>
                  {x.note && <div className="text-sm text-muted truncate">{x.note}</div>}
                </div>
                <div className={`num font-semibold ${x.type === 'income' ? 'text-income' : 'text-expense'}`}>{signedMoney(x.amount, x.type)}</div>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="text-center text-muted py-6 bg-surface rounded-2xl">Không có khoản nào. Bấm + để thêm cho ngày này.</div>
      )}
    </div>
  )
}
