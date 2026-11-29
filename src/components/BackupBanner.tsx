import { useEffect, useState } from 'react'
import { backupDue, exportBackup, snoozeBackup } from '../backup'
import { CategoryIcon } from './CategoryBadge'

/** Gentle monthly reminder on the ledger so data survives a lost or reset phone. */
export function BackupBanner() {
  const [due, setDue] = useState(false)
  useEffect(() => { backupDue().then(setDue) }, [])
  if (!due) return null
  return (
    <div className="mt-3 bg-surface rounded-2xl p-3 flex items-center gap-3 ring-1 ring-line">
      <span aria-hidden="true"><CategoryIcon emoji="💾" size="1.75rem" /></span>
      <div className="flex-1 text-sm">
        <div className="font-semibold">Đã hơn 1 tháng chưa sao lưu</div>
        <div className="text-muted">Lưu file để không mất dữ liệu khi đổi máy</div>
      </div>
      <div className="flex flex-col gap-1 shrink-0">
        <button onClick={async () => { await exportBackup(); setDue(false) }} className="bg-primary text-on-primary text-sm font-semibold rounded-xl px-3 py-1.5">Sao lưu</button>
        <button onClick={async () => { await snoozeBackup(); setDue(false) }} className="text-muted text-sm">Để sau</button>
      </div>
    </div>
  )
}
