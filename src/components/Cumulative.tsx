import { useEffect, useRef, useState } from 'react'
import { money, shortMoney } from '../format'
import type { BarDatum } from './Bars'

/**
 * Running totals of income and expense from the start of the period. The shaded
 * gap between the two lines is what is left. Days after `today` are not drawn.
 * Tap anywhere on the chart to read that day's running totals.
 */
export function Cumulative({ data, today }: { data: BarDatum[]; today: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [sel, setSel] = useState<number | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  let inc = 0, exp = 0
  const pts = data.filter((d) => d.key <= today).map((d) => ({ key: d.key, label: d.label, inc: (inc += d.income), exp: (exp += d.expense) }))
  const max = Math.max(300_000, ...pts.map((p) => Math.max(p.inc, p.exp)))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1]
  const n = data.length
  const showEvery = n > 12 ? 5 : 1
  const last = pts[pts.length - 1]
  const lastIdx = pts.length - 1
  const shown = sel !== null && sel <= lastIdx ? sel : lastIdx
  const p = pts[shown]

  const { w, h } = size
  const x = (i: number) => (w * (i + 0.5)) / n
  const y = (v: number) => h - (h * v) / top
  const line = (k: 'inc' | 'exp') => pts.map((q, i) => `${x(i).toFixed(1)},${y(q[k]).toFixed(1)}`).join(' ')
  const area = pts.length ? `${line('inc')} ${[...pts].map((q, i) => `${x(i).toFixed(1)},${y(q.exp).toFixed(1)}`).reverse().join(' ')}` : ''

  const pick = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    const i = Math.min(lastIdx, Math.max(0, Math.floor(((clientX - r.left) / r.width) * n)))
    setSel(sel === i ? null : i)
  }

  return (
    <div>
      <div className="min-h-6 text-sm mb-1">
        {p ? (
          <span>
            <b>{sel === null ? 'Đến nay' : `${p.label}${n > 12 ? `/${p.key.slice(5, 7)}` : ''}`}</b>
            <span className="text-income num"> · Thu {money(p.inc)}</span>
            <span className="text-expense num"> · Chi {money(p.exp)}</span>
          </span>
        ) : <span className="text-muted">Chưa đến kỳ này</span>}
      </div>
      <div className="flex gap-2">
        <div className="flex flex-col justify-between text-[0.6875rem] text-muted num h-36 text-right -mt-1.5">
          {[...ticks].reverse().map((t) => <span key={t} className="leading-none">{shortMoney(t, true)}</span>)}
        </div>
        <div className="flex-1 min-w-0">
          <div ref={box} className="relative h-36 border-b border-line cursor-pointer" onClick={(e) => pts.length && pick(e.clientX)}
            role="img" aria-label={last ? `Đến nay thu ${money(last.inc)}, chi ${money(last.exp)}, còn ${money(last.inc - last.exp)}` : 'Chưa có số liệu'}>
            {ticks.slice(1).map((t) => (
              <div key={t} className="absolute left-0 right-0 border-t border-line/70" style={{ bottom: `${(t / top) * 100}%` }} />
            ))}
            {w > 0 && pts.length > 0 && (
              <svg className="absolute inset-0 overflow-visible" width={w} height={h}>
                <polygon points={area} className="fill-income" fillOpacity={0.12} />
                {sel !== null && <line x1={x(shown)} x2={x(shown)} y1={0} y2={h} className="stroke-muted" strokeOpacity={0.5} strokeDasharray="3 3" />}
                <polyline points={line('inc')} fill="none" className="stroke-income" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                <polyline points={line('exp')} fill="none" className="stroke-expense" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                <circle cx={x(shown)} cy={y(p.inc)} r={4.5} className="fill-income stroke-surface" strokeWidth={2} />
                <circle cx={x(shown)} cy={y(p.exp)} r={4.5} className="fill-expense stroke-surface" strokeWidth={2} />
              </svg>
            )}
          </div>
          <div className="flex mt-1">
            {data.map((d, i) => {
              const isToday = d.key === today
              const near = n > 12 && Math.abs(data.findIndex((q) => q.key === today) - i) <= 2 && data.some((q) => q.key === today)
              return (
                <span key={d.key} className={`flex-1 text-center text-[0.6875rem] num ${isToday ? 'text-ink font-semibold' : 'text-muted'}`}>
                  {isToday || (i % showEvery === 0 && !near) ? d.label : ''}
                </span>
              )
            })}
          </div>
        </div>
      </div>
      {p && (
        <div className="mt-3 flex items-center justify-between bg-chip rounded-xl px-3 py-2 text-sm">
          <span className="text-muted">{p.inc - p.exp >= 0 ? 'Còn lại' : 'Chi vượt thu'}</span>
          <span className={`num font-bold ${p.inc - p.exp >= 0 ? 'text-income' : 'text-expense'}`}>{money(Math.abs(p.inc - p.exp))} ₫</span>
        </div>
      )}
    </div>
  )
}

function niceTicks(max: number) {
  const raw = max / 3
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!
  return [0, step, step * 2, step * 3]
}
