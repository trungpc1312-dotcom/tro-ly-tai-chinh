import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import type { Category, TxType } from '../types'
import { CategoryBadge, CategoryIcon } from './CategoryBadge'
import { Icon } from './Icon'

const ICONS = [
  '🍜', '🍚', '🍔', '☕', '🧋', '🍺', '🛒', '👕', '👟', '💄', '🏠', '💡', '💧', '📶', '📱', '⛽',
  '🚕', '🏍️', '✈️', '🅿️', '💊', '🏥', '🦷', '📚', '🎓', '🧸', '🍼', '🐶', '🎬', '🎮', '🎵', '⚽',
  '🎁', '💐', '🧧', '💳', '🏦', '📈', '🛡️', '🔧', '💰', '🏆', '🏪', '💵', '💼', '🪙', '📦', '❤️',
]
const COLORS = ['#F2994A', '#E8B931', '#A47148', '#E0533D', '#D9534F', '#E05F8A', '#F27BA8', '#B07CE6', '#8E6CDB', '#4F7CDB', '#56A3E6', '#2BA8C9', '#3FB28A', '#1A9A5B', '#6FA36F', '#5B6B7A', '#9AA9A6']

export function CategoryEditor({ category, newType, onClose }: { category?: Category; newType: TxType; onClose: () => void }) {
  const [name, setName] = useState(category?.name ?? '')
  const [icon, setIcon] = useState(category?.icon ?? ICONS[0])
  const [color, setColor] = useState(category?.color ?? COLORS[0])
  const [confirm, setConfirm] = useState(false)
  const type = category?.type ?? newType

  const used = useLiveQuery(
    () => (category?.id ? db.transactions.where('categoryId').equals(category.id).count() : Promise.resolve(0)),
    [category?.id],
    0,
  )

  const preview: Category = { name: name || 'Tên', icon, color, type, order: 0 }
  const canSave = name.trim().length > 0

  const save = async () => {
    if (!canSave) return
    const data = { name: name.trim(), icon, color }
    if (category?.id) {
      // Transactions reference this id, so the new name, icon and color appear everywhere immediately.
      await db.categories.update(category.id, data)
    } else {
      const last = await db.categories.where('type').equals(type).toArray()
      const order = Math.max(0, ...last.map((c) => c.order)) + 1
      await db.categories.add({ ...data, type, order })
    }
    onClose()
  }

  const toggleHidden = async () => {
    if (category?.id) await db.categories.update(category.id, { hidden: !category.hidden })
    onClose()
  }

  const remove = async () => {
    if (category?.id && used === 0) await db.categories.delete(category.id)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-30 bg-bg flex flex-col pt-safe pb-safe sheet-up" role="dialog" aria-modal="true" aria-label="Sửa danh mục">
      <div className="flex items-center px-3 pt-2">
        <button onClick={onClose} className="p-2 text-muted" aria-label="Đóng"><Icon name="close" /></button>
        <div className="flex-1 text-center font-semibold">{category ? 'Sửa danh mục' : type === 'income' ? 'Danh mục thu mới' : 'Danh mục chi mới'}</div>
        <span className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 min-h-0">
        <div className="flex flex-col items-center gap-3 py-5">
          <CategoryBadge category={preview} size={76} />
          <input
            id="category-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên danh mục"
            maxLength={24}
            className="w-full max-w-xs text-center text-xl font-semibold bg-surface rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
          />
          {category && used > 0 && (
            <div className="text-sm text-muted text-center">Đang dùng cho {used} khoản. Đổi tên, icon, màu sẽ cập nhật ở tất cả.</div>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 mb-6">
          {COLORS.map((c) => (
            <button key={c} onClick={() => setColor(c)} className={`w-8 h-8 rounded-full ring-offset-2 ring-offset-bg ${color === c ? 'ring-2 ring-ink' : ''}`} style={{ background: c }} aria-label={`Màu ${c}`} aria-pressed={color === c} />
          ))}
        </div>

        <div className="grid grid-cols-8 gap-1.5">
          {ICONS.map((i) => (
            <button key={i} onClick={() => setIcon(i)} className={`aspect-square rounded-xl grid place-items-center ${icon === i ? 'bg-primary/30 ring-2 ring-accent' : 'bg-surface'}`} aria-pressed={icon === i}>
              <CategoryIcon emoji={i} size="1.75rem" />
            </button>
          ))}
        </div>

        {category && (
          <div className="flex gap-2 mt-6">
            <button onClick={toggleHidden} className="flex-1 h-11 rounded-2xl bg-chip text-muted font-medium flex items-center justify-center gap-2">
              <Icon name={category.hidden ? 'eye' : 'eyeOff'} className="w-5 h-5" /> {category.hidden ? 'Hiện lại' : 'Ẩn'}
            </button>
            <button onClick={() => setConfirm(true)} disabled={used > 0} className="flex-1 h-11 rounded-2xl bg-chip text-expense font-medium flex items-center justify-center gap-2 disabled:opacity-40">
              <Icon name="trash" className="w-5 h-5" /> Xóa
            </button>
          </div>
        )}
        {category && used > 0 && <div className="text-sm text-muted text-center mt-2">Danh mục đã có khoản nên chỉ ẩn được, không xóa.</div>}
      </div>

      <div className="px-4 pb-3 pt-2">
        <button onClick={save} disabled={!canSave} className="w-full h-12 rounded-2xl bg-primary text-on-primary font-bold text-lg disabled:opacity-40 flex items-center justify-center gap-2">
          <Icon name="check" /> Lưu
        </button>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-40 bg-black/40 grid place-items-end" onClick={() => setConfirm(false)}>
          <div className="w-full bg-surface rounded-t-3xl p-5 pb-safe sheet-up" onClick={(e) => e.stopPropagation()}>
            <div className="text-center font-semibold text-lg">Xóa danh mục “{category?.name}”?</div>
            <div className="flex gap-3 mt-5 mb-3">
              <button onClick={() => setConfirm(false)} className="flex-1 h-12 rounded-2xl bg-chip font-semibold">Giữ lại</button>
              <button onClick={remove} className="flex-1 h-12 rounded-2xl bg-expense text-on-tone font-semibold">Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
