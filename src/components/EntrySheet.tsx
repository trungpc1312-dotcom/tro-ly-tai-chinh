import { useState } from 'react'
import { db } from '../db'
import { useCategories } from '../hooks'
import { addDays, dayLabel, money, today } from '../format'
import type { Transaction, TxType } from '../types'
import { CategoryBadge, CategoryIcon } from './CategoryBadge'
import { Icon } from './Icon'

const MAX_DIGITS = 12

export function EntrySheet({ editing, defaultDate, onClose }: { editing?: Transaction; defaultDate?: string; onClose: () => void }) {
  const { list } = useCategories()
  const [type, setType] = useState<TxType>(editing?.type ?? 'expense')
  const [digits, setDigits] = useState(editing ? String(editing.amount) : '')
  const [categoryId, setCategoryId] = useState<number | undefined>(editing?.categoryId)
  const [date, setDate] = useState(editing?.date ?? defaultDate ?? today())
  const [note, setNote] = useState(editing?.note ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const amount = Number(digits || 0)
  const cats = list.filter((c) => c.type === type && (!c.hidden || c.id === editing?.categoryId))
  const canSave = amount > 0 && categoryId !== undefined && cats.some((c) => c.id === categoryId)
  const tone = type === 'income' ? 'income' : 'expense'

  const press = (k: string) => {
    if (k === 'back') return setDigits((d) => d.slice(0, -1))
    setDigits((d) => {
      const next = (d === '' || d === '0') && (k === '0' || k === '000') ? '' : d + k
      return next.length > MAX_DIGITS ? d : next
    })
  }

  const switchType = (t: TxType) => {
    setType(t)
    setCategoryId(undefined)
  }

  const save = async () => {
    if (!canSave) return
    const data = { type, amount, categoryId: categoryId!, date, note: note.trim() || undefined }
    if (editing?.id) await db.transactions.update(editing.id, data)
    else await db.transactions.add({ ...data, createdAt: Date.now() })
    onClose()
  }

  const remove = async () => {
    if (editing?.id) await db.transactions.delete(editing.id)
    onClose()
  }

  const t = today()
  const dateChips = [t, addDays(t, -1)]

  return (
    <div className="fixed inset-0 z-30 bg-bg flex flex-col pt-safe pb-safe sheet-up" role="dialog" aria-modal="true" aria-label={editing ? 'Sửa khoản' : 'Thêm khoản'}>
      <div className="flex items-center gap-2 px-3 pt-2">
        <button onClick={onClose} className="p-2 text-muted" aria-label="Đóng"><Icon name="close" /></button>
        <div className="flex-1 flex bg-chip rounded-2xl p-1">
          {(['expense', 'income'] as const).map((k) => (
            <button
              key={k}
              onClick={() => switchType(k)}
              className={`flex-1 py-2 rounded-xl font-semibold transition-colors ${type === k ? (k === 'income' ? 'bg-income text-on-tone' : 'bg-expense text-on-tone') : 'text-muted'}`}
            >
              {k === 'expense' ? 'Chi' : 'Thu'}
            </button>
          ))}
        </div>
        {editing ? (
          <button onClick={() => setConfirmDelete(true)} className="p-2 text-muted" aria-label="Xóa"><Icon name="trash" /></button>
        ) : <span className="w-10" />}
      </div>

      <div className={`num text-center text-4xl font-bold py-3 text-${tone}`}>
        {money(amount)} <span className="text-2xl">₫</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 min-h-0">
        <div className="grid grid-cols-5 gap-x-1 gap-y-2.5">
          {cats.map((c) => {
            const sel = c.id === categoryId
            return (
              <button key={c.id} onClick={() => setCategoryId(c.id)} className="flex flex-col items-center gap-1" aria-pressed={sel}>
                <span className={`rounded-2xl p-0.5 ring-2 ${sel ? `ring-${tone}` : 'ring-transparent'}`}>
                  <CategoryBadge category={c} size={44} />
                </span>
                <span className={`text-[0.8125rem] leading-tight text-center ${sel ? 'font-semibold text-ink' : 'text-muted'}`}>{c.name}</span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {dateChips.map((d) => (
            <button key={d} onClick={() => setDate(d)} className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium ${date === d ? 'bg-primary text-on-primary' : 'bg-chip text-muted'}`}>
              {dayLabel(d)}
            </button>
          ))}
          <label className={`shrink-0 relative px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1 ${!dateChips.includes(date) ? 'bg-primary text-on-primary' : 'bg-chip text-muted'}`}>
            <CategoryIcon emoji="📅" size="1.1rem" /> {dateChips.includes(date) ? 'Ngày khác' : dayLabel(date)}
            <input
              id="entry-date"
              type="date"
              value={date}
              max={t}
              onChange={(e) => e.target.value && setDate(e.target.value)}
              className="absolute inset-0 opacity-0"
              aria-label="Chọn ngày"
            />
          </label>
        </div>

        <label className="flex items-center gap-2 mt-3 mb-3 bg-surface rounded-2xl px-3 py-2.5 text-muted">
          <Icon name="note" className="w-5 h-5 shrink-0" />
          <input
            id="entry-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ghi chú"
            maxLength={80}
            className="flex-1 bg-transparent outline-none text-ink placeholder:text-muted min-w-0"
          />
        </label>
      </div>

      <div className="px-3 pt-2 pb-3 bg-surface rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="grid grid-cols-3 gap-1.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'back'].map((k) => (
            <button key={k} onClick={() => press(k)} className="num h-11 rounded-2xl bg-chip text-xl font-semibold active:scale-95 transition-transform grid place-items-center" aria-label={k === 'back' ? 'Xóa số' : k}>
              {k === 'back' ? <Icon name="backspace" /> : k}
            </button>
          ))}
        </div>
        <button
          onClick={save}
          disabled={!canSave}
          className={`mt-2 w-full h-12 rounded-2xl font-bold text-on-tone text-lg bg-${tone} disabled:opacity-40 flex items-center justify-center gap-2`}
        >
          <Icon name="check" /> Lưu
        </button>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-40 bg-black/40 grid place-items-end" onClick={() => setConfirmDelete(false)}>
          <div className="w-full bg-surface rounded-t-3xl p-5 pb-safe sheet-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-center" aria-hidden="true"><CategoryIcon emoji="🗑️" size="3rem" /></div>
            <div className="text-center font-semibold text-lg mt-2">Xóa khoản này?</div>
            <div className="flex gap-3 mt-5 mb-3">
              <button onClick={() => setConfirmDelete(false)} className="flex-1 h-12 rounded-2xl bg-chip font-semibold">Giữ lại</button>
              <button onClick={remove} className="flex-1 h-12 rounded-2xl bg-expense text-on-tone font-semibold">Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
