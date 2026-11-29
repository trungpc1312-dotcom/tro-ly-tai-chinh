import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// BASE_PATH lets the app be served from a sub-path such as GitHub Pages (/tro-ly-tai-chinh/).
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,svg}'],
        // Only the alphabets Vietnamese text needs are stored for offline use.
        globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,greek-ext,math,symbols,devanagari}-*'],
      },
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Finance Assistant',
        short_name: 'Finance Assistant',
        description: 'Ghi thu chi hằng ngày, xem báo cáo tuần, tháng, năm.',
        lang: 'vi',
        theme_color: '#2BA8C9',
        background_color: '#F2FAFC',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
