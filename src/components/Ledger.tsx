import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { FALLBACK_CATEGORY, useCategories } from '../hooks'
import { dayLabel, money, monthRange, signedMoney } from '../format'
import type { Transaction } from '../types'
import { CategoryBadge, CategoryIcon } from './CategoryBadge'
import { Icon } from './Icon'
import { BackupBanner } from './BackupBanner'

export function Ledger({ onEdit }: { onEdit: (tx: Transaction) => void }) {
  const now = new Date()
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const { start, end } = monthRange(ym.y, ym.m)
  const { byId } = useCategories()

  const txs = useLiveQuery(
    () => db.transactions.where('date').between(start, end, true, true).toArray(),
    [start, end],
  )

  const { income, expense, days } = useMemo(() => {
    let income = 0, expense = 0
    const groups = new Map<string, Transaction[]>()
    for (const t of txs ?? []) {
      if (t.type === 'income') income += t.amount
      else expense += t.amount
      const g = groups.get(t.date) ?? []
      g.push(t)
      groups.set(t.date, g)
    }
    const days = [...groups.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, items]) => ({
        date,
        items: items.sort((a, b) => b.createdAt - a.createdAt),
        net: items.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0),
      }))
    return { income, expense, days }
  }, [txs])

  const shift = (d: number) => {
    const date = new Date(ym.y, ym.m + d, 1)
    setYm({ y: date.getFullYear(), m: date.getMonth() })
  }
  const isCurrent = ym.y === now.getFullYear() && ym.m === now.getMonth()
  const balance = income - expense

  return (
    <div className="px-4 pb-32">
      <div className="flex items-center justify-between pt-0 pb-2">
        <button onClick={() => shift(-1)} className="p-2 -ml-2 text-muted" aria-label="Tháng trước"><Icon name="chevronLeft" /></button>
        <div className="font-semibold">Tháng {ym.m + 1}/{ym.y}</div>
        <button onClick={() => shift(1)} disabled={isCurrent} className="p-2 -mr-2 text-muted disabled:opacity-30" aria-label="Tháng sau"><Icon name="chevronRight" /></button>
      </div>

      <div className="rounded-3xl hero text-ink p-5">
        <div className="text-sm opacity-90">Còn lại</div>
        <div className="num text-3xl font-bold mt-0.5">{balance < 0 ? '−' : ''}{money(Math.abs(balance))} ₫</div>
        <div className="flex gap-3 mt-4">
          <div className="flex-1 rounded-2xl bg-[var(--hero-chip)] px-3 py-2">
            <div className="text-sm opacity-90">▲ Thu</div>
            <div className="num font-semibold">{money(income)}</div>
          </div>
          <div className="flex-1 rounded-2xl bg-[var(--hero-chip)] px-3 py-2">
            <div className="text-sm opacity-90">▼ Chi</div>
            <div className="num font-semibold">{money(expense)}</div>
          </div>
        </div>
      </div>

      {isCurrent && <BackupBanner />}

      {txs && days.length === 0 && (
        <div className="text-center text-muted py-16">
          <div className="flex justify-center mb-3" aria-hidden="true"><CategoryIcon emoji="🪙" size="4rem" /></div>
          <div className="font-medium text-ink">Chưa có khoản nào</div>
          <div className="text-sm mt-1">Bấm nút + để ghi khoản đầu tiên</div>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-5">
        {days.map((day) => (
          <section key={day.date}>
            <div className="flex justify-between items-baseline text-[0.8125rem] font-semibold text-muted uppercase tracking-wide mb-2 px-1">
              <span>{dayLabel(day.date)}</span>
              <span className={`num normal-case ${day.net >= 0 ? 'text-income' : 'text-expense'}`}>
                {day.net >= 0 ? '+' : '−'}{money(Math.abs(day.net))}
              </span>
            </div>
            <div className="bg-surface rounded-2xl divide-y divide-line">
              {day.items.map((t) => {
                const cat = byId.get(t.categoryId) ?? FALLBACK_CATEGORY
                return (
                  <button key={t.id} onClick={() => onEdit(t)} className="w-full flex items-center gap-3 px-3 py-2.5 text-left active:bg-chip first:rounded-t-2xl last:rounded-b-2xl">
                    <CategoryBadge category={cat} />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{cat.name}</div>
                      {t.note && <div className="text-sm text-muted truncate">{t.note}</div>}
                    </div>
                    <div className={`num font-semibold ${t.type === 'income' ? 'text-income' : 'text-expense'}`}>{signedMoney(t.amount, t.type)}</div>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
