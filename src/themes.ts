type Vars = Record<'primary' | 'on-primary' | 'on-tone' | 'accent' | 'bg' | 'surface' | 'ink' | 'muted' | 'line' | 'chip' | 'income' | 'expense', string>

export interface Theme {
  id: string
  name: string
  dark?: boolean
  /** Two pastel tones the page background fades between. */
  bg: [string, string]
  /** Two tones for the balance card gradient. */
  card: [string, string]
  /** Small SVG tile drawn faintly over the background. */
  pattern: string
  /** Hex values; converted to "r g b" CSS variables. `accent` is a deeper primary for text and icons. */
  vars: Vars
}

/** Wraps SVG shapes in a tile, faded so the pattern stays in the background. */
const tile = (w: number, h: number, body: string, opacity = 0.14) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><g opacity='${opacity}'>${body}</g></svg>`)}")`

// Income/expense are dark enough for 4.5:1 on both white cards and the pastel page background.
const light = { ink: '#2B2F3A', muted: '#585C6B', 'on-primary': '#2B2F3A', 'on-tone': '#FFFFFF', surface: '#FFFFFF', income: '#21754C', expense: '#B13F2D' }

export const THEMES: Theme[] = [
  {
    id: 'candy', name: 'Kẹo bông', bg: ['#FCE4F1', '#E1EEFC'], card: ['#F9B8D8', '#B9D8F8'],
    pattern: tile(90, 60, `<g fill='#B07AA8'><circle cx='20' cy='22' r='7'/><circle cx='29' cy='18' r='9'/><circle cx='39' cy='23' r='6'/><rect x='18' y='22' width='24' height='7' rx='3.5'/><circle cx='70' cy='48' r='3'/></g>`),
    vars: { ...light, primary: '#F4A8CC', accent: '#B4497F', bg: '#FCE4F1', line: '#F0DDE8', chip: '#FBEAF3' },
  },
  {
    id: 'mint', name: 'Vườn bạc hà', bg: ['#E3F6EA', '#FFF8D6'], card: ['#A8E3BE', '#FFE98F'],
    pattern: tile(64, 64, `<g fill='#5E9C6E'><path d='M14 30c6-12 18-14 22-14-2 10-10 20-22 14z'/><path d='M44 56c4-8 12-9 15-9-1 7-7 13-15 9z'/></g>`),
    vars: { ...light, primary: '#93D9AE', accent: '#2F7D4E', bg: '#E3F6EA', line: '#DCEDDF', chip: '#E9F7EE' },
  },
  {
    id: 'peach', name: 'Hoàng hôn đào', bg: ['#FFE6DA', '#EEE4FA'], card: ['#FFC2A6', '#D3BFF2'],
    pattern: tile(80, 80, `<g fill='none' stroke='#C08772' stroke-width='2'><circle cx='40' cy='40' r='10'/><circle cx='40' cy='40' r='22'/></g>`),
    vars: { ...light, primary: '#FFB497', accent: '#B4573A', bg: '#FFE6DA', line: '#F2E0DA', chip: '#FFEEE6' },
  },
  {
    id: 'sky', name: 'Bầu trời sớm', bg: ['#E2EFFF', '#E3F8F1'], card: ['#B4D4FB', '#AEE8D4'],
    pattern: tile(70, 70, `<g fill='#6C8FC4'><path d='M18 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z'/><circle cx='52' cy='46' r='1.8'/><circle cx='40' cy='18' r='1.2'/><path d='M50 54l1 3 3 1-3 1-1 3-1-3-3-1 3-1z'/></g>`),
    vars: { ...light, primary: '#9EC7F7', accent: '#3567A8', bg: '#E2EFFF', line: '#DCE7F3', chip: '#EAF2FD' },
  },
  {
    id: 'passion', name: 'Kem chanh dây', bg: ['#FFF7D6', '#FFE6DC'], card: ['#FFE68A', '#FFB8A0'],
    pattern: tile(24, 24, `<path d='M-6 30L30 -6M-6 6L6 -6M18 30L30 18' stroke='#C9A24A' stroke-width='3'/>`),
    vars: { ...light, primary: '#FFD36E', accent: '#9A6A0A', bg: '#FFF7D6', line: '#F3E8D2', chip: '#FFF5DE' },
  },
  {
    id: 'night', name: 'Đêm pastel', dark: true, bg: ['#24243A', '#1E2A36'], card: ['#8E7CC3', '#5FB7A6'],
    pattern: tile(90, 90, `<g fill='#C9C2F5'><path d='M20 10l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z'/><circle cx='65' cy='30' r='1.5'/><circle cx='45' cy='70' r='2'/><circle cx='80' cy='78' r='1'/></g>`, 0.2),
    vars: {
      ink: '#ECEAF6', muted: '#A9A7C0', 'on-primary': '#1E1E2E', 'on-tone': '#1E1E2E', primary: '#B9A8F0', accent: '#C9BCF7', bg: '#24243A',
      surface: '#2E2E48', line: '#3B3B58', chip: '#38385A', income: '#7FDDB0', expense: '#FF9A8A',
    },
  },
]

export const DEFAULT_THEME = 'candy'

function hexToTriplet(hex: string) {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ')
}

export function themeById(id: string) {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}

/** Older saved choices (the five plain colors) fall back to the default pastel theme. */
export function applyTheme(id: string) {
  const theme = themeById(id)
  const root = document.documentElement
  for (const [k, v] of Object.entries(theme.vars)) root.style.setProperty(`--${k}`, hexToTriplet(v))
  root.style.setProperty('--bg-image', `${theme.pattern}, linear-gradient(160deg, ${theme.bg[0]}, ${theme.bg[1]})`)
  root.style.setProperty('--card-image', `linear-gradient(135deg, ${theme.card[0]}, ${theme.card[1]})`)
  root.style.setProperty('--card-shadow', theme.card[0] + '66')
  root.style.setProperty('--hero-chip', theme.dark ? 'rgb(255 255 255 / 0.14)' : 'rgb(255 255 255 / 0.42)')
  root.style.colorScheme = theme.dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg[0])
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
