import { useEffect, useState } from 'react'
import { useCategories } from '../hooks'
import { FONT_SCALES, THEMES, applyFontScale, applyTheme, savedFontScale } from '../themes'
import type { Category, TxType } from '../types'
import { CategoryBadge } from './CategoryBadge'
import { CategoryEditor } from './CategoryEditor'
import { Icon } from './Icon'
import { DataSection } from './DataSection'
import { FONTS, applyFont, loadAllFonts, savedFont } from '../fontChoice'
import { InstallCard } from './InstallCard'

export function Settings({ themeId, onTheme }: { themeId: string; onTheme: (id: string) => void }) {
  const { list } = useCategories()
  const [tab, setTab] = useState<TxType>('expense')
  const [fontScale, setFontScale] = useState(savedFontScale)
  const [font, setFont] = useState(savedFont)
  useEffect(() => { loadAllFonts() }, [])
  const [editing, setEditing] = useState<{ category?: Category } | null>(null)
  const cats = list.filter((c) => c.type === tab)

  return (
    <div className="px-4 pb-28">
      <h1 className="text-2xl font-bold pt-4 pb-3">Cài đặt</h1>
      <InstallCard />

      <h2 className="text-[0.8125rem] font-semibold text-muted uppercase tracking-wide mb-2 px-1">Màu giao diện</h2>
      <div className="bg-surface rounded-2xl p-3 grid grid-cols-5 gap-2">
        {THEMES.map((t) => (
          <button
            key={t.id}
            onClick={() => { applyTheme(t.id); onTheme(t.id) }}
            className="flex flex-col items-center gap-1.5"
            aria-pressed={themeId === t.id}
          >
            <span className={`w-11 h-11 rounded-full grid place-items-center ring-offset-2 ring-offset-surface ${themeId === t.id ? 'ring-2 ring-ink' : ''}`} style={{ background: t.swatch }}>
              {themeId === t.id && <Icon name="check" className="w-5 h-5 text-white" />}
            </span>
            <span className="text-[0.8125rem] leading-tight text-center text-muted">{t.name}</span>
          </button>
        ))}
      </div>

      <h2 className="text-[0.8125rem] font-semibold text-muted uppercase tracking-wide mt-6 mb-2 px-1">Font chữ</h2>
      <div className="grid grid-cols-3 gap-2">
        {FONTS.map((f) => (
          <button
            key={f.id}
            onClick={() => { applyFont(f.id); setFont(f.id) }}
            className={`bg-surface rounded-2xl px-2 py-3 flex flex-col items-center gap-1 ring-2 ${font === f.id ? 'ring-primary' : 'ring-transparent'}`}
            aria-pressed={font === f.id}
            style={{ fontFamily: f.family }}
          >
            <span className="text-2xl leading-none">Aa</span>
            <span className="num text-sm font-semibold">45.000đ</span>
            <span className="text-[0.75rem] text-muted text-center leading-tight" style={{ fontFamily: 'inherit' }}>{f.name}</span>
          </button>
        ))}
      </div>

      <h2 className="text-[0.8125rem] font-semibold text-muted uppercase tracking-wide mt-6 mb-2 px-1">Cỡ chữ</h2>
      <div className="bg-surface rounded-2xl p-1.5 flex gap-1.5">
        {FONT_SCALES.map((f, i) => (
          <button
            key={f.id}
            onClick={() => { applyFontScale(f.id); setFontScale(f.id) }}
            className={`flex-1 py-2 rounded-xl flex flex-col items-center ${fontScale === f.id ? 'bg-primary text-on-primary' : 'text-muted'}`}
            aria-pressed={fontScale === f.id}
          >
            <span className="font-bold leading-none" style={{ fontSize: `${1 + i * 0.3}rem` }}>A</span>
            <span className="text-[0.8125rem] mt-1">{f.name}</span>
          </button>
        ))}
      </div>

      <h2 className="text-[0.8125rem] font-semibold text-muted uppercase tracking-wide mt-6 mb-2 px-1">Danh mục</h2>
      <div className="flex bg-chip rounded-2xl p-1 mb-3">
        {(['expense', 'income'] as const).map((k) => (
          <button key={k} onClick={() => setTab(k)} className={`flex-1 py-2 rounded-xl font-semibold ${tab === k ? 'bg-surface text-ink shadow-sm' : 'text-muted'}`}>
            {k === 'expense' ? 'Chi' : 'Thu'}
          </button>
        ))}
      </div>
      <div className="bg-surface rounded-2xl divide-y divide-line">
        {cats.map((c) => (
          <button key={c.id} onClick={() => setEditing({ category: c })} className={`w-full flex items-center gap-3 px-3 py-2.5 text-left ${c.hidden ? 'opacity-50' : ''}`}>
            <CategoryBadge category={c} size={36} />
            <span className="flex-1 font-medium">{c.name}</span>
            {c.hidden && <Icon name="eyeOff" className="w-4 h-4 text-muted" />}
            <Icon name="pencil" className="w-4 h-4 text-muted" />
          </button>
        ))}
        <button onClick={() => setEditing({})} className="w-full flex items-center gap-3 px-3 py-3 text-primary font-semibold">
          <span className="w-9 h-9 rounded-2xl border-2 border-dashed border-primary/50 grid place-items-center"><Icon name="plus" className="w-5 h-5" /></span>
          Thêm danh mục
        </button>
      </div>

      <DataSection />
      <div className="text-center text-[0.8125rem] text-muted mt-6">Finance Assistant · dữ liệu chỉ lưu trên máy này</div>

      {editing && <CategoryEditor category={editing.category} newType={tab} onClose={() => setEditing(null)} />}
    </div>
  )
}
