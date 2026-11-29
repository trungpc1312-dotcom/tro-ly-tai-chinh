import type { Category } from '../types'
import ICONS from '../iconMap.json'

const iconMap = ICONS as Record<string, string>

/** URL of the illustrated (Fluent 3D) icon for an emoji key, or undefined if there is none. */
export function iconUrl(emoji: string) {
  const name = iconMap[emoji]
  return name ? `${import.meta.env.BASE_URL}icons/${name}.svg` : undefined
}

/** Shows the illustrated icon when one exists, else the emoji itself. */
export function CategoryIcon({ emoji, size }: { emoji: string; size: string }) {
  const url = iconUrl(emoji)
  return url
    ? <img src={url} alt="" draggable={false} style={{ width: size, height: size }} />
    : <span style={{ fontSize: size, lineHeight: 1 }}>{emoji}</span>
}

/** Size is in px at the default text size and scales with the text-size setting. Rounded tile with the category's icon on a soft tint of its color. */
export function CategoryBadge({ category, size = 40 }: { category: Category; size?: number }) {
  return (
    <span
      className="inline-grid place-items-center rounded-2xl shrink-0"
      style={{ width: `${size / 16}rem`, height: `${size / 16}rem`, background: category.color + '26' }}
      aria-hidden="true"
    >
      <CategoryIcon emoji={category.icon} size={`${(size * 0.6) / 16}rem`} />
    </span>
  )
}
