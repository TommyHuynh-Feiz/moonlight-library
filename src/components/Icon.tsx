import type { IconName } from '../types'

/** Draws one of the icons defined at the top of index.html. */
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return (
    <svg className={`i ${className}`} aria-hidden="true">
      <use href={`#${name}`} />
    </svg>
  )
}
