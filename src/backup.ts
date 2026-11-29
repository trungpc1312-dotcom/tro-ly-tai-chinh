import { db, getSetting, setSetting } from './db'
import { today } from './format'
import type { Category, Transaction } from './types'

const FORMAT = 'tro-ly-tai-chinh-backup'
const VERSION = 1
export const BACKUP_EVERY_DAYS = 30

export interface BackupFile {
  format: typeof FORMAT
  version: number
  exportedAt: string
  categories: Category[]
  transactions: Transaction[]
}

function download(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function exportBackup() {
  const data: BackupFile = {
    format: FORMAT,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    categories: await db.categories.toArray(),
    transactions: await db.transactions.toArray(),
  }
  download(`finance-assistant-${today()}.json`, JSON.stringify(data), 'application/json')
  await setSetting('lastBackup', Date.now())
  return data.transactions.length
}

/** Reads and checks a backup file without touching the database. */
export async function readBackup(file: File): Promise<BackupFile> {
  let data: BackupFile
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('File không đọc được. Hãy chọn file .json do app này tạo ra.')
  }
  if (data?.format !== FORMAT || !Array.isArray(data.categories) || !Array.isArray(data.transactions)) {
    throw new Error('Đây không phải file sao lưu của Finance Assistant.')
  }
  if (data.version > VERSION) throw new Error('File sao lưu được tạo từ bản app mới hơn. Hãy cập nhật app rồi thử lại.')
  const catIds = new Set(data.categories.map((c) => c.id))
  const bad = data.transactions.find((t) => !catIds.has(t.categoryId) || !(t.amount >= 0) || !/^\d{4}-\d{2}-\d{2}$/.test(t.date))
  if (bad) throw new Error('File sao lưu bị hỏng (có khoản thiếu danh mục hoặc ngày).')
  return data
}

/** Replaces everything with the backup's contents, keeping ids so category links stay intact. */
export async function restoreBackup(data: BackupFile) {
  await db.transaction('rw', db.categories, db.transactions, async () => {
    await db.transactions.clear()
    await db.categories.clear()
    await db.categories.bulkAdd(data.categories)
    await db.transactions.bulkAdd(data.transactions)
  })
}

const csvCell = (v: string | number) => {
  const s = String(v)
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export async function exportCsv() {
  const cats = new Map((await db.categories.toArray()).map((c) => [c.id, c.name]))
  const txs = (await db.transactions.orderBy('date').toArray())
  const rows = [['Ngày', 'Loại', 'Danh mục', 'Số tiền', 'Ghi chú']]
  for (const t of txs) {
    const [y, m, d] = t.date.split('-')
    rows.push([`${d}/${m}/${y}`, t.type === 'income' ? 'Thu' : 'Chi', cats.get(t.categoryId) ?? '', String(t.type === 'income' ? t.amount : -t.amount), t.note ?? ''])
  }
  // BOM so Excel opens the Vietnamese text as UTF-8.
  download(`thu-chi-${today()}.csv`, '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8')
  return txs.length
}

/** True when there is data worth saving and no backup (or snooze) within the last 30 days. */
export async function backupDue() {
  const first = await db.transactions.orderBy(':id').first()
  if (!first) return false
  const last = await getSetting<number>('lastBackup', 0)
  const snooze = await getSetting<number>('backupSnoozeUntil', 0)
  const now = Date.now()
  const day = 86400000
  if (now < snooze) return false
  if (last) return now - last > BACKUP_EVERY_DAYS * day
  return now - first.createdAt > BACKUP_EVERY_DAYS * day
}

export function snoozeBackup(days = 7) {
  return setSetting('backupSnoozeUntil', Date.now() + days * 86400000)
}
