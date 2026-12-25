import type { Book } from '../types'
import { Icon } from './Icon'
import { CloudEdge, MoonCat } from './MoonCat'

export function Header({ books, onAdd }: { books: Book[]; onAdd: () => void }) {
  const finished = books.filter((book) => book.status === 'completed').length
  return (
    <header>
      <div className="wrap">
        <div>
          <h1>Moonlight Library</h1>
          <p className="summary">
            {books.length === 0
              ? 'Your shelves are ready for their first book.'
              : `${finished} of ${books.length} ${books.length === 1 ? 'book' : 'books'} finished`}
          </p>
          <button className="main" onClick={onAdd}><Icon name="plus" />Add a book</button>
        </div>
        <MoonCat />
      </div>
      <CloudEdge />
    </header>
  )
}
