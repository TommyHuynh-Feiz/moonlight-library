import type { Theme } from '../lib/useTheme'
import type { Book } from '../types'
import { Guardian } from './Guardian'
import { Icon } from './Icon'

interface Props {
  books: Book[]
  theme: Theme
  /** Missing while the library is still opening. */
  onAdd?: () => void
}

/** The top of the private library. */
export function Header({ books, theme, onAdd }: Props) {
  const finished = books.filter((book) => book.status === 'completed').length
  return (
    <header>
      <div className="wrap">
        <div>
          <a className="back" href="#home">Back to the main site</a>
          <h1>Moonlight Library</h1>
          {onAdd && <p className="summary">
            {books.length === 0
              ? 'The shelves are ready for their first book.'
              : `${finished} of ${books.length} ${books.length === 1 ? 'book' : 'books'} finished`}
          </p>}
          {onAdd && <button className="main" onClick={onAdd}><Icon name="plus" />Add a book</button>}
        </div>
        <Guardian theme={theme} awake lit={3} />
      </div>
    </header>
  )
}
