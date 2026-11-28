import Dexie, { type Table } from 'dexie'
import type { Category, Transaction } from './types'

class FinanceDB extends Dexie {
  categories!: Table<Category, number>
  transactions!: Table<Transaction, number>
  settings!: Table<{ key: string; value: unknown }, string>

  constructor() {
    super('tro-ly-tai-chinh')
    this.version(1).stores({
      categories: '++id, type, order',
      transactions: '++id, date, categoryId, type, [type+date]',
      settings: 'key',
    })
    this.on('populate', (tx) => {
      tx.table('categories').bulkAdd(DEFAULT_CATEGORIES)
    })
  }
}

export const DEFAULT_CATEGORIES: Category[] = [
  { name: 'Ăn uống', icon: '🍜', color: '#F2994A', type: 'expense', order: 1 },
  { name: 'Cà phê', icon: '☕', color: '#A47148', type: 'expense', order: 2 },
  { name: 'Đi lại', icon: '⛽', color: '#56A3E6', type: 'expense', order: 3 },
  { name: 'Mua sắm', icon: '🛒', color: '#B07CE6', type: 'expense', order: 4 },
  { name: 'Nhà ở', icon: '🏠', color: '#E05F8A', type: 'expense', order: 5 },
  { name: 'Điện nước', icon: '💡', color: '#E8B931', type: 'expense', order: 6 },
  { name: 'Sức khỏe', icon: '💊', color: '#3FB28A', type: 'expense', order: 7 },
  { name: 'Học tập', icon: '📚', color: '#4F7CDB', type: 'expense', order: 8 },
  { name: 'Con cái', icon: '🧸', color: '#F27BA8', type: 'expense', order: 9 },
  { name: 'Giải trí', icon: '🎬', color: '#8E6CDB', type: 'expense', order: 10 },
  { name: 'Hiếu hỉ', icon: '🎁', color: '#D9534F', type: 'expense', order: 11 },
  { name: 'Trả nợ', icon: '💳', color: '#5B6B7A', type: 'expense', order: 12 },
  { name: 'Khác', icon: '📦', color: '#9AA9A6', type: 'expense', order: 13 },
  { name: 'Lương', icon: '💰', color: '#1A9A5B', type: 'income', order: 1 },
  { name: 'Thưởng', icon: '🏆', color: '#E8A531', type: 'income', order: 2 },
  { name: 'Kinh doanh', icon: '🏪', color: '#2BA8C9', type: 'income', order: 3 },
  { name: 'Được tặng', icon: '🧧', color: '#E05F5F', type: 'income', order: 4 },
  { name: 'Thu khác', icon: '💵', color: '#6FA36F', type: 'income', order: 5 },
]

export const db = new FinanceDB()

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.settings.get(key)
  return (row?.value as T) ?? fallback
}

export function setSetting(key: string, value: unknown) {
  return db.settings.put({ key, value })
}
