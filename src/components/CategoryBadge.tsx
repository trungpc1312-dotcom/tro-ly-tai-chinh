import type { Category } from '../types'

/** Size is in px at the default text size and scales with the text-size setting. Rounded tile with the category's emoji on a soft tint of its color. */
export function CategoryBadge({ category, size = 40 }: { category: Category; size?: number }) {
  return (
    <span
      className="inline-grid place-items-center rounded-2xl shrink-0"
      style={{ width: `${size / 16}rem`, height: `${size / 16}rem`, background: category.color + '26', fontSize: `${size / 32}rem` }}
      aria-hidden="true"
    >
      {category.icon}
    </span>
  )
}
