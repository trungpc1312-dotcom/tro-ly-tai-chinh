export interface Slice { key: string | number; value: number; color: string; label: string }

/** Donut with a 2px surface gap between segments; center shows the total. */
export function Donut({ slices, center, sub, active, onSelect }: {
  slices: Slice[]; center: string; sub: string; active?: string | number; onSelect?: (k: string | number) => void
}) {
  const total = slices.reduce((s, x) => s + x.value, 0)
  const r = 70, sw = 26, c = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="relative w-[13rem] h-[13rem] mx-auto">
      <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
        <circle cx="90" cy="90" r={r} fill="none" stroke="rgb(var(--chip))" strokeWidth={sw} />
        {total > 0 && slices.map((s) => {
          const len = (s.value / total) * c
          const gap = slices.length > 1 ? Math.min(2, len / 2) : 0
          const el = (
            <circle
              key={s.key}
              cx="90" cy="90" r={r} fill="none"
              stroke={s.color}
              strokeWidth={active === s.key ? sw + 6 : sw}
              strokeDasharray={`${Math.max(len - gap, 0)} ${c}`}
              strokeDashoffset={-acc}
              onClick={() => onSelect?.(s.key)}
              className="cursor-pointer transition-[stroke-width]"
            >
              <title>{s.label}</title>
            </circle>
          )
          acc += len
          return el
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center pointer-events-none">
        <div>
          <div className="text-[0.8125rem] text-muted">{sub}</div>
          <div className="num text-xl font-bold">{center}</div>
        </div>
      </div>
    </div>
  )
}
