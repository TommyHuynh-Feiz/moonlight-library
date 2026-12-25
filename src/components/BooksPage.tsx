import type { Book, Status } from '../types'
import { BookCard } from './BookCard'

// Finished books come first here, because this page is about the ratings.
const ORDER: Status[] = ['completed', 'reading', 'own', 'want']
const TITLES: Record<Status, string> = {
  completed: 'Finished',
  reading: 'Reading now',
  own: 'On my shelf',
  want: 'On my wish list',
}

interface Props {
  books: Book[] | null
  failed: boolean
  onRetry: () => void
  onOpen: (book: Book) => void
}

/** The public Books page. It only gets the books with "Show on my Books page" on. */
export function BooksPage({ books, failed, onRetry, onOpen }: Props) {
  return (
    <>
      <h1>Books</h1>
      <p className="lead">Books I want to show you. Tap a cover for my review.</p>
      {books === null && !failed && <p role="status">Opening the books…</p>}
      {books === null && failed && (
        <div role="status">
          <p>The books could not be opened. Check your internet, then try again.</p>
          <button className="main" onClick={onRetry}>Try again</button>
        </div>
      )}
      {books?.length === 0 && <p>Nothing is on show yet. Come back soon!</p>}
      {books && ORDER.map((status) => {
        const shelf = books
          .filter((book) => book.status === status)
          .sort((a, b) => b.finishedOn.localeCompare(a.finishedOn) || b.addedAt - a.addedAt)
        if (shelf.length === 0) return null
        return (
          <section className="show-shelf" key={status}>
            <h2>{TITLES[status]}</h2>
            <div className="books">
              {shelf.map((book) => <BookCard key={book.id} book={book} showShelf={false} onOpen={onOpen} />)}
            </div>
          </section>
        )
      })}
    </>
  )
}
