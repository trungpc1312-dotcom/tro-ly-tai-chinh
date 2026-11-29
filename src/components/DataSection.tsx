import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { exportBackup, exportCsv, readBackup, restoreBackup, type BackupFile } from '../backup'
import { Icon } from './Icon'
import { CategoryIcon } from './CategoryBadge'

function fmtDate(ms: number) {
  const d = new Date(ms)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

export function DataSection() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<BackupFile | null>(null)
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null)
  const lastBackup = useLiveQuery(async () => (await db.settings.get('lastBackup'))?.value as number | undefined)
  const count = useLiveQuery(() => db.transactions.count(), [], 0)

  const flash = (text: string, error = false) => {
    setToast({ text, error })
    setTimeout(() => setToast(null), 3500)
  }

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setPending(await readBackup(file))
    } catch (err) {
      flash((err as Error).message, true)
    }
  }

  const confirmRestore = async () => {
    if (!pending) return
    await restoreBackup(pending)
    flash(`Đã khôi phục ${pending.transactions.length} khoản`)
    setPending(null)
  }

  return (
    <>
      <h2 className="text-[0.8125rem] font-semibold text-muted uppercase tracking-wide mt-6 mb-2 px-1">Dữ liệu</h2>
      <div className="bg-surface rounded-2xl divide-y divide-line">
        <button onClick={async () => flash(`Đã lưu file sao lưu (${await exportBackup()} khoản)`)} className="w-full flex items-center gap-3 px-3 py-3 text-left">
          <span className="w-10 h-10 rounded-2xl bg-primary/15 grid place-items-center" aria-hidden="true"><CategoryIcon emoji="💾" size="1.5rem" /></span>
          <span className="flex-1">
            <span className="block font-medium">Sao lưu ra file</span>
            <span className="block text-sm text-muted">
              {lastBackup ? `Lần gần nhất ${fmtDate(lastBackup)}` : 'Chưa sao lưu lần nào'} · {count} khoản
            </span>
          </span>
          <Icon name="chevronRight" className="w-5 h-5 text-muted" />
        </button>
        <button onClick={() => fileRef.current?.click()} className="w-full flex items-center gap-3 px-3 py-3 text-left">
          <span className="w-10 h-10 rounded-2xl bg-chip grid place-items-center" aria-hidden="true"><CategoryIcon emoji="📂" size="1.5rem" /></span>
          <span className="flex-1">
            <span className="block font-medium">Khôi phục từ file</span>
            <span className="block text-sm text-muted">Dùng khi đổi điện thoại</span>
          </span>
          <Icon name="chevronRight" className="w-5 h-5 text-muted" />
        </button>
        <button onClick={async () => flash(`Đã xuất ${await exportCsv()} khoản ra file Excel`)} className="w-full flex items-center gap-3 px-3 py-3 text-left">
          <span className="w-10 h-10 rounded-2xl bg-chip grid place-items-center" aria-hidden="true"><CategoryIcon emoji="📊" size="1.5rem" /></span>
          <span className="flex-1">
            <span className="block font-medium">Xuất file Excel (CSV)</span>
            <span className="block text-sm text-muted">Mở bằng Excel hoặc Google Sheets</span>
          </span>
          <Icon name="chevronRight" className="w-5 h-5 text-muted" />
        </button>
      </div>
      <input ref={fileRef} id="restore-file" type="file" accept=".json,application/json" className="hidden" onChange={onFile} />

      {pending && (
        <div className="fixed inset-0 z-40 bg-black/40 grid place-items-end" onClick={() => setPending(null)}>
          <div className="w-full max-w-md mx-auto bg-surface rounded-t-3xl p-5 pb-safe sheet-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-center" aria-hidden="true"><CategoryIcon emoji="📂" size="3rem" /></div>
            <div className="text-center font-semibold text-lg mt-2">Khôi phục từ file này?</div>
            <div className="text-center text-muted mt-1">
              File ngày {fmtDate(Date.parse(pending.exportedAt))}, có {pending.transactions.length} khoản.
              <br />Dữ liệu hiện tại ({count} khoản) sẽ được thay thế.
            </div>
            <div className="flex gap-3 mt-5 mb-3">
              <button onClick={() => setPending(null)} className="flex-1 h-12 rounded-2xl bg-chip font-semibold">Hủy</button>
              <button onClick={confirmRestore} className="flex-1 h-12 rounded-2xl bg-primary text-on-primary font-semibold">Khôi phục</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" className={`fixed left-4 right-4 bottom-[calc(80px+env(safe-area-inset-bottom,0px))] z-50 max-w-md mx-auto rounded-2xl px-4 py-3 shadow-lg ${toast.error ? 'bg-expense text-on-tone' : 'bg-ink text-bg'}`}>
          {toast.text}
        </div>
      )}
    </>
  )
}
