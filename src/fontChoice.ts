export interface FontChoice {
  id: string
  name: string
  /** CSS font-family value. */
  family: string
  /** Multiplies the text size, for faces that look small at the same size. */
  sizeAdjust: number
  /** Draws thin faces one weight step heavier (see index.css). */
  heavier?: boolean
  load: () => Promise<unknown>
}

// Be Vietnam Pro is bundled in index.css; the others load only when chosen or previewed.
export const FONTS: FontChoice[] = [
  { id: 'be-vietnam', name: 'Mặc định', family: '"Be Vietnam Pro"', sizeAdjust: 1, load: () => Promise.resolve() },
  { id: 'nunito', name: 'Tròn, thân thiện', family: 'Nunito', sizeAdjust: 1.03, heavier: true, load: () => import('./fonts/nunito.css') },
  { id: 'montserrat', name: 'Hiện đại', family: 'Montserrat', sizeAdjust: 0.97, load: () => import('./fonts/montserrat.css') },
  { id: 'baloo', name: 'Vui nhộn', family: '"Baloo 2"', sizeAdjust: 1.1, load: () => import('./fonts/baloo-2.css') },
  { id: 'lora', name: 'Thanh lịch', family: 'Lora', sizeAdjust: 1.02, load: () => import('./fonts/lora.css') },
  { id: 'space', name: 'Cá tính', family: '"Space Grotesk"', sizeAdjust: 1, load: () => import('./fonts/space-grotesk.css') },
]
export const DEFAULT_FONT = 'be-vietnam'

export function savedFont() {
  try { return localStorage.getItem('font') ?? DEFAULT_FONT } catch { return DEFAULT_FONT }
}

export async function applyFont(id: string) {
  const f = FONTS.find((x) => x.id === id) ?? FONTS[0]
  await f.load().catch(() => {})
  const root = document.documentElement
  root.style.setProperty('--font-family', f.family)
  root.style.setProperty('--font-adjust', String(f.sizeAdjust))
  root.toggleAttribute('data-heavier', !!f.heavier)
  try { localStorage.setItem('font', f.id) } catch { /* storage unavailable */ }
}

export function loadAllFonts() {
  return Promise.all(FONTS.map((f) => f.load().catch(() => {})))
}
