import { useState } from 'react'
import { Ledger } from './components/Ledger'
import { EntrySheet } from './components/EntrySheet'
import { Settings } from './components/Settings'
import { Reports } from './components/Reports'
import { Calendar } from './components/Calendar'
import { Icon } from './components/Icon'
import { DEFAULT_THEME } from './themes'
import { today } from './format'
import type { Transaction } from './types'

type Tab = 'ledger' | 'reports' | 'calendar'
const TABS: { id: Tab; icon: string; label: string; title: string }[] = [
  { id: 'ledger', icon: 'book', label: 'Sổ', title: 'Sổ thu chi' },
  { id: 'reports', icon: 'chart', label: 'Báo cáo', title: 'Báo cáo' },
  { id: 'calendar', icon: 'calendar', label: 'Lịch', title: 'Lịch' },
]

function savedTheme() {
  try { return localStorage.getItem('theme') ?? DEFAULT_THEME } catch { return DEFAULT_THEME }
}

export default function App() {
  const [tab, setTab] = useState<Tab>('ledger')
  const [sheet, setSheet] = useState<{ editing?: Transaction; date?: string } | null>(null)
  const [calDate, setCalDate] = useState(today)
  const [themeId, setThemeId] = useState(savedTheme)
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="h-full flex flex-col max-w-md mx-auto relative">
      <header className="pt-safe">
        <div className="flex items-center pl-5 pr-2 pt-2">
          <div className="flex-1 font-bold text-lg">{TABS.find((t) => t.id === tab)!.title}</div>
          <button onClick={() => setSettingsOpen(true)} className="p-2.5 rounded-full text-muted active:bg-chip" aria-label="Cài đặt">
            <Icon name="settings" className="w-6 h-6" />
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto">
        {tab === 'ledger' && <Ledger onEdit={(t) => setSheet({ editing: t })} />}
        {tab === 'reports' && <Reports />}
        {tab === 'calendar' && <Calendar selected={calDate} onSelect={setCalDate} onEdit={(t) => setSheet({ editing: t })} />}
      </main>

      {(tab === 'ledger' || tab === 'calendar') && (
        <button
          onClick={() => setSheet(tab === 'calendar' ? { date: calDate } : {})}
          className="absolute right-5 bottom-[calc(76px+env(safe-area-inset-bottom,0px))] w-16 h-16 rounded-full bg-primary text-on-primary shadow-xl shadow-primary/50 grid place-items-center active:scale-95 transition-transform"
          aria-label="Thêm khoản"
        >
          <Icon name="plus" className="w-8 h-8" />
        </button>
      )}

      <nav className="bg-surface border-t border-line flex pb-safe">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex-1 flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[0.8125rem] font-medium ${tab === t.id ? 'text-accent' : 'text-muted'}`} aria-current={tab === t.id ? 'page' : undefined}>
            <Icon name={t.icon} className="w-6 h-6" />
            {t.label}
          </button>
        ))}
      </nav>

      {settingsOpen && <Settings themeId={themeId} onTheme={setThemeId} onClose={() => setSettingsOpen(false)} />}
      {sheet && <EntrySheet editing={sheet.editing} defaultDate={sheet.date} onClose={() => setSheet(null)} />}
    </div>
  )
}
