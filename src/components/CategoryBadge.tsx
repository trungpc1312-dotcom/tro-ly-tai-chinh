import type { Category } from '../types'

/** Rounded tile with the category's emoji on a soft tint of its color. */
export function CategoryBadge({ category, size = 40 }: { category: Category; size?: number }) {
  return (
    <span
      className="inline-grid place-items-center rounded-2xl shrink-0"
      style={{ width: size, height: size, background: category.color + '26', fontSize: size * 0.5 }}
      aria-hidden="true"
    >
      {category.icon}
    </span>
  )
}
