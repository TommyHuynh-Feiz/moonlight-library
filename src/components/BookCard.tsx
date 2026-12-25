import { shelfLabel } from '../constants'
import type { Book } from '../types'
import { Cover } from './Cover'
import { Icon } from './Icon'

interface Props {
  book: Book
  /** The "All books" page mixes shelves, so there each card names its own. */
  showShelf: boolean
  /** Marks the books that are also on the public Books page. */
  showPublished?: boolean
  onOpen: (book: Book) => void
}

export function BookCard({ book, showShelf, showPublished, onOpen }: Props) {
  const rated = book.status === 'completed' && book.rating > 0
  return (
    <button className="book" onClick={() => onOpen(book)}>
      <Cover book={book} />
      <span className="plank" />
      <strong>{book.title}</strong>
      {book.author && <small>{book.author}</small>}
      {rated && <SmallStars rating={book.rating} />}
      {!rated && showShelf && <span className="tag">{shelfLabel(book.status)}</span>}
      {showPublished && book.published && <span className="tag shown"><Icon name="sun" />On show</span>}
    </button>
  )
}

export function SmallStars({ rating }: { rating: number }) {
  return (
    <span className="mini" role="img" aria-label={`${rating} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon key={star} name="star" className={star > rating ? 'off' : ''} />
      ))}
    </span>
  )
}
