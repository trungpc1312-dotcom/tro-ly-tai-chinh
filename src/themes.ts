export interface Theme {
  id: string
  name: string
  swatch: string
  dark?: boolean
  /** Hex values; converted to "r g b" CSS variables. */
  vars: Record<'primary' | 'on-primary' | 'bg' | 'surface' | 'ink' | 'muted' | 'line' | 'chip' | 'income' | 'expense', string>
}

const light = { surface: '#FFFFFF', ink: '#1E2A2E', muted: '#66767B', income: '#1A9A5B', expense: '#E0533D', 'on-primary': '#FFFFFF' }

export const THEMES: Theme[] = [
  {
    id: 'sky', name: 'Xanh biển nhạt', swatch: '#2BA8C9',
    vars: { ...light, primary: '#2BA8C9', bg: '#F2FAFC', line: '#DCEBEF', chip: '#E7F4F8' },
  },
  {
    id: 'coral', name: 'Cam san hô', swatch: '#F2704E',
    vars: { ...light, primary: '#F2704E', bg: '#FFF6F2', line: '#F5E1D9', chip: '#FDEDE6', expense: '#D2402A' },
  },
  {
    id: 'sprout', name: 'Xanh lá mạ', swatch: '#3FA34D',
    vars: { ...light, primary: '#3FA34D', bg: '#F4FAF2', line: '#DDEBD9', chip: '#E8F4E5', income: '#16803F' },
  },
  {
    id: 'blush', name: 'Hồng phấn', swatch: '#E86A9A',
    vars: { ...light, primary: '#E86A9A', bg: '#FFF5F9', line: '#F4DDE6', chip: '#FCEAF1' },
  },
  {
    id: 'graphite', name: 'Than chì', swatch: '#2F3640', dark: true,
    vars: {
      primary: '#5CC6E0', 'on-primary': '#12181D', bg: '#1E232A', surface: '#2F3640', ink: '#EEF1F4',
      muted: '#A3ADB8', line: '#3E4752', chip: '#3A424D', income: '#4CC98A', expense: '#FF7D68',
    },
  },
]

export const DEFAULT_THEME = 'sky'

function hexToTriplet(hex: string) {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ')
}

export function applyTheme(id: string) {
  const theme = THEMES.find((t) => t.id === id) ?? THEMES[0]
  const root = document.documentElement
  for (const [k, v] of Object.entries(theme.vars)) root.style.setProperty(`--${k}`, hexToTriplet(v))
  root.style.colorScheme = theme.dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.vars.bg)
  try { localStorage.setItem('theme', theme.id) } catch { /* storage unavailable */ }
}

export const FONT_SCALES = [
  { id: 'small', name: 'Nhỏ', scale: 1 },
  { id: 'medium', name: 'Vừa', scale: 1.125 },
  { id: 'large', name: 'Lớn', scale: 1.25 },
] as const
export const DEFAULT_FONT_SCALE = 'medium'

export function savedFontScale() {
  try { return localStorage.getItem('fontScale') ?? DEFAULT_FONT_SCALE } catch { return DEFAULT_FONT_SCALE }
}

/** Every size in the app is in rem, so changing the root size scales text, icons and buttons together. */
export function applyFontScale(id: string) {
  const fs = FONT_SCALES.find((f) => f.id === id) ?? FONT_SCALES[1]
  document.documentElement.style.setProperty('--font-scale', String(fs.scale))
  try { localStorage.setItem('fontScale', fs.id) } catch { /* storage unavailable */ }
}
