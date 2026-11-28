import { useState } from 'react'
import { money, shortMoney } from '../format'

export interface BarDatum { key: string; label: string; income: number; expense: number }

/**
 * Vertical bars on one shared scale. `series` picks expense only (daily views,
 * where income is lumpy) or income and expense side by side (yearly view).
 * Tap a bar to see its exact values.
 */
export function Bars({ data, series, highlight }: { data: BarDatum[]; series: 'expense' | 'both'; highlight?: string }) {
  const [sel, setSel] = useState<string | null>(null)
  const max = Math.max(1, ...data.map((d) => Math.max(d.expense, series === 'both' ? d.income : 0)))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1]
  const showEvery = data.length > 12 ? 5 : 1
  const picked = data.find((d) => d.key === sel)

  return (
    <div>
      <div className="h-6 text-sm mb-1">
        {picked ? (
          <span>
            <b>{picked.label}{data.length > 12 ? `/${picked.key.slice(5, 7)}` : ''}</b>
            {series === 'both' && <span className="text-income num"> · Thu {money(picked.income)}</span>}
            <span className="text-expense num"> · Chi {money(picked.expense)}</span>
          </span>
        ) : <span className="text-muted">Chạm vào cột để xem số tiền</span>}
      </div>
      <div className="flex gap-2">
        <div className="flex flex-col justify-between text-[0.6875rem] text-muted num h-36 text-right -mt-1.5 pb-0">
          {[...ticks].reverse().map((t) => <span key={t} className="leading-none">{shortMoney(t)}</span>)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="relative h-36 border-b border-line">
            {ticks.slice(1).map((t) => (
              <div key={t} className="absolute left-0 right-0 border-t border-line/70" style={{ bottom: `${(t / top) * 100}%` }} />
            ))}
            <div className="absolute inset-0 flex items-end gap-[2px]">
              {data.map((d) => (
                <button
                  key={d.key}
                  onClick={() => setSel(sel === d.key ? null : d.key)}
                  className={`flex-1 h-full flex items-end justify-center gap-[2px] rounded-t ${sel === d.key ? 'bg-chip' : ''}`}
                  aria-label={`${d.label}: chi ${money(d.expense)}${series === 'both' ? `, thu ${money(d.income)}` : ''}`}
                >
                  {series === 'both' && (
                    <span className="w-full max-w-[0.75rem] rounded-t bg-income" style={{ height: `${(d.income / top) * 100}%` }} />
                  )}
                  <span
                    className={`w-full max-w-[0.75rem] rounded-t bg-expense ${highlight && highlight !== d.key && series === 'expense' ? 'opacity-60' : ''}`}
                    style={{ height: `${(d.expense / top) * 100}%` }}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-[2px] mt-1">
            {data.map((d, i) => (
              <span key={d.key} className={`flex-1 text-center text-[0.6875rem] num ${d.key === highlight ? 'text-ink font-semibold' : 'text-muted'}`}>
                {i % showEvery === 0 || d.key === highlight ? d.label : ''}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function niceTicks(max: number) {
  const raw = max / 3
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!
  return [0, step, step * 2, step * 3]
}
