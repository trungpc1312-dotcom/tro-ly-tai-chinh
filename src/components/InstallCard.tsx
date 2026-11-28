import { useState } from 'react'
import { isIOS, useInstall } from '../install'

/** Shown in Settings until the app runs from the home screen. */
export function InstallCard() {
  const { installed, canPrompt, prompt } = useInstall()
  const [showHelp, setShowHelp] = useState(false)
  if (installed) return null
  return (
    <div className="bg-primary text-on-primary rounded-2xl p-4 flex items-center gap-3 mb-2">
      <span className="text-3xl" aria-hidden="true">📲</span>
      <div className="flex-1">
        <div className="font-semibold">Cài lên màn hình chính</div>
        {showHelp ? (
          <div className="text-sm opacity-90 mt-0.5">
            {isIOS() ? 'Bấm nút Chia sẻ ⬆️ ở Safari, chọn "Thêm vào MH chính".' : 'Mở menu ⋮ của Chrome, chọn "Thêm vào màn hình chính" hoặc "Cài đặt ứng dụng".'}
          </div>
        ) : <div className="text-sm opacity-90">Mở nhanh như app, dùng được khi mất mạng</div>}
      </div>
      {!showHelp && (
        <button onClick={() => (canPrompt ? prompt() : setShowHelp(true))} className="bg-on-primary text-primary font-semibold rounded-xl px-3 py-2 shrink-0">
          Cài
        </button>
      )}
    </div>
  )
}
