import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'
import type { Category } from './types'

/** All categories (hidden included), sorted, plus a lookup by id. Live: edits show up everywhere at once. */
export function useCategories() {
  const list = useLiveQuery(() => db.categories.orderBy('order').toArray(), [], undefined)
  const byId = new Map<number, Category>()
  list?.forEach((c) => byId.set(c.id!, c))
  return { list: list ?? [], byId, loading: list === undefined }
}

export const FALLBACK_CATEGORY: Category = { name: 'Không rõ', icon: '❔', color: '#9AA9A6', type: 'expense', order: 999 }
