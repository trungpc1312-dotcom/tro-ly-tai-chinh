import { useState } from 'react'
import { Ledger } from './components/Ledger'
import { EntrySheet } from './components/EntrySheet'
import { Settings } from './components/Settings'
import { ComingSoon } from './components/ComingSoon'
import { Icon } from './components/Icon'
import { DEFAULT_THEME } from './themes'
import type { Transaction } from './types'

type Tab = 'ledger' | 'reports' | 'calendar' | 'settings'
const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'ledger', icon: 'book', label: 'Sổ' },
  { id: 'reports', icon: 'chart', label: 'Báo cáo' },
  { id: 'calendar', icon: 'calendar', label: 'Lịch' },
  { id: 'settings', icon: 'settings', label: 'Cài đặt' },
]

function savedTheme() {
  try { return localStorage.getItem('theme') ?? DEFAULT_THEME } catch { return DEFAULT_THEME }
}

export default function App() {
  const [tab, setTab] = useState<Tab>('ledger')
  const [sheet, setSheet] = useState<{ editing?: Transaction } | null>(null)
  const [themeId, setThemeId] = useState(savedTheme)

  return (
    <div className="h-full flex flex-col max-w-md mx-auto relative">
      <main className="flex-1 overflow-y-auto pt-safe">
        {tab === 'ledger' && <Ledger onEdit={(t) => setSheet({ editing: t })} />}
        {tab === 'reports' && <ComingSoon icon="📊" title="Báo cáo tuần, tháng, năm" />}
        {tab === 'calendar' && <ComingSoon icon="📅" title="Lịch thu chi" />}
        {tab === 'settings' && <Settings themeId={themeId} onTheme={setThemeId} />}
      </main>

      {tab === 'ledger' && (
        <button
          onClick={() => setSheet({})}
          className="absolute right-5 bottom-[calc(76px+env(safe-area-inset-bottom,0px))] w-16 h-16 rounded-full bg-primary text-on-primary shadow-xl shadow-primary/40 grid place-items-center active:scale-95 transition-transform"
          aria-label="Thêm khoản"
        >
          <Icon name="plus" className="w-8 h-8" />
        </button>
      )}

      <nav className="bg-surface border-t border-line flex pb-safe">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex-1 flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[0.8125rem] font-medium ${tab === t.id ? 'text-primary' : 'text-muted'}`} aria-current={tab === t.id ? 'page' : undefined}>
            <Icon name={t.icon} className="w-6 h-6" />
            {t.label}
          </button>
        ))}
      </nav>

      {sheet && <EntrySheet editing={sheet.editing} onClose={() => setSheet(null)} />}
    </div>
  )
}
