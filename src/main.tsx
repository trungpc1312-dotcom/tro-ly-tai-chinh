import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { applyFontScale, applyTheme, DEFAULT_THEME, savedFontScale } from './themes'

let saved = DEFAULT_THEME
try { saved = localStorage.getItem('theme') ?? DEFAULT_THEME } catch { /* storage unavailable */ }
applyTheme(saved)
applyFontScale(savedFontScale())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
