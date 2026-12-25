import { shelfLabel } from '../constants'
import { genresOf } from '../lib/books'
import type { Book, Status } from '../types'
import { BookCard } from './BookCard'
import { Cover } from './Cover'
import { Icon } from './Icon'

interface Props {
  books: Book[]
  view: 'all' | Status
  /** True when a search or genre filter is on. */
  filtering: boolean
  onOpen: (book: Book) => void
  /** Missing for visitors, who can only look. */
  onAdd?: () => void
  onReset: () => void
}

/** One panel per genre, or a friendly message when there is nothing to show. */
export function Shelves({ books, view, filtering, onOpen, onAdd, onReset }: Props) {
  if (books.length === 0) {
    return filtering ? (
      <div className="empty">
        <h2>No matching books</h2>
        <p>Try another title, author or genre.</p>
        <button className="ghost" onClick={onReset}>Show everything</button>
      </div>
    ) : (
      <EmptyShelf view={view} onAdd={onAdd} />
    )
  }
  return genresOf(books).map((genre) => {
    const inGenre = books.filter((book) => book.genre === genre)
    return (
      <section className="genre" key={genre}>
        <h2>
          <Icon name="bow" />{genre}
          <span>{inGenre.length} {inGenre.length === 1 ? 'book' : 'books'}</span>
        </h2>
        <div className="books">
          {inGenre.map((book) => (
            <BookCard key={book.id} book={book} showShelf={view === 'all'} showPublished onOpen={onOpen} />
          ))}
        </div>
      </section>
    )
  })
}

const SAMPLE_COVERS = [
  { title: 'Romance', color: 0, charm: 2 },
  { title: 'Magic', color: 4, charm: 0 },
  { title: 'Wonder', color: 2, charm: 1 },
]

function EmptyShelf({ view, onAdd }: { view: 'all' | Status; onAdd?: () => void }) {
  return (
    <div className="empty">
      <div className="trio" aria-hidden="true">
        {SAMPLE_COVERS.map((sample) => <Cover key={sample.title} book={sample} />)}
      </div>
      <h2>
        {view !== 'all'
          ? `Nothing in ${shelfLabel(view)} yet`
          : onAdd ? 'Add your first book' : 'No books here yet'}
      </h2>
      <p>
        {view === 'completed'
          ? 'Finished books land here with their stars and review.'
          : 'Books are grouped by genre, each on its own shelf.'}
      </p>
      {onAdd && <button className="main" onClick={onAdd}>Add a book</button>}
    </div>
  )
}
