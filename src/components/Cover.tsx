import type { CSSProperties } from 'react'
import { COVER_CHARMS, COVER_COLORS } from '../constants'
import { usePhoto } from '../lib/usePhoto'
import type { Book } from '../types'
import { Icon } from './Icon'

type CoverBook = Pick<Book, 'title' | 'color' | 'charm' | 'photo'>

/** A book cover: the user's photo if there is one, otherwise a drawn cover. */
export function Cover({ book }: { book: CoverBook }) {
  const photo = usePhoto(book.photo)
  if (book.photo) {
    return <span className="cover photo">{photo && <img src={photo} alt="" />}</span>
  }
  const color = COVER_COLORS[book.color] ?? COVER_COLORS[0]!
  const title = book.title || 'Your book'

  // Shrink the lettering until the longest word fits. cqw = % of the cover's width.
  const longestWord = Math.max(...title.split(/\s+/).map((word) => word.length))
  const size = Math.max(7, Math.min(12, 105 / longestWord))

  // styles.css reads these three CSS variables.
  const colors = { '--c': color.background, '--t': color.text, '--a': color.accent } as CSSProperties
  return (
    <span className="cover" style={colors}>
      <em style={{ fontSize: `${size}cqw` }}>{title}</em>
      <Icon name={COVER_CHARMS[book.charm] ?? 'moon'} />
    </span>
  )
}
