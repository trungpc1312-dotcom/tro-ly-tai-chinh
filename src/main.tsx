import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import './install'
import { applyFont, savedFont } from './fontChoice'
import { applyFontScale, applyTheme, DEFAULT_THEME, savedFontScale } from './themes'

let saved = DEFAULT_THEME
try { saved = localStorage.getItem('theme') ?? DEFAULT_THEME } catch { /* storage unavailable */ }
applyTheme(saved)
applyFontScale(savedFontScale())
applyFont(savedFont())

// Ask the browser not to clear our data when the phone runs low on space.
navigator.storage?.persist?.().catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
