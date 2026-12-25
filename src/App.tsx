import { useState } from 'react'
import { BookDialog } from './components/BookDialog'
import { Checklist } from './components/Checklist'
import { GenreChips } from './components/GenreChips'
import { Header } from './components/Header'
import { Shelves } from './components/Shelves'
import { ShelfTabs } from './components/ShelfTabs'
import { Toast } from './components/Toast'
import { Toolbar } from './components/Toolbar'
import { shelfLabel } from './constants'
import { genresOf, newBook, visibleBooks } from './lib/books'
import { useHashView } from './lib/useHashView'
import { useSavedList } from './lib/useSavedList'
import type { Book, CheckItem, SortBy, ToastMessage } from './types'

const NOT_SAVED: ToastMessage = {
  text: 'Not saved. This browser’s storage is full or blocked.',
}

/**
 * App owns the data (books, checklist) and what is open. The components below
 * only show what they are given and report back what the user did.
 */
export function App() {
  const [books, updateBooks] = useSavedList<Book>('moonlight-library-books')
  const [checks, updateChecks] = useSavedList<CheckItem>('moonlight-library-checklist')
  const view = useHashView()

  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('new')

  // The book in the dialog. `draft` holds unsaved typing after "Keep editing".
  const [editing, setEditing] = useState<{ book: Book; draft?: Book } | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  // Worked out from the state on every render, so they can never be out of date.
  const genres = genresOf(books)
  const genre = genres.includes(genreFilter) ? genreFilter : ''
  const shown = visibleBooks(books, { view, search, genre, sortBy })

  function startBook(startGenre = genre || 'Romance') {
    const status = view === 'all' || view === 'checklist' ? 'want' : view
    setToast(null)
    setEditing({ book: newBook(startGenre, status) })
  }

  /** Adds the book, or replaces the saved one with the same id. */
  function saveBook(book: Book): boolean {
    const saved = updateBooks((current) =>
      current.some((other) => other.id === book.id)
        ? current.map((other) => (other.id === book.id ? book : other))
        : [...current, book],
    )
    if (!saved) return false
    setEditing(null)
    setToast({ text: `Saved to ${shelfLabel(book.status)}` })
    return true
  }

  function removeBook(book: Book) {
    if (!updateBooks((current) => current.filter((other) => other.id !== book.id))) {
      return setToast(NOT_SAVED)
    }
    setEditing(null)
    setToast({
      text: 'Book removed',
      action: { label: 'Undo', run: () => {
        if (!updateBooks((current) => [...current, book])) setToast(NOT_SAVED)
      } },
    })
  }

  /** Closing with unsaved typing offers a way back instead of losing it. */
  function closeDialog(book: Book, unsaved: Book | null) {
    setEditing(null)
    if (unsaved) {
      setToast({
        text: 'Closed without saving',
        action: { label: 'Keep editing', run: () => setEditing({ book, draft: unsaved }) },
      })
    }
  }

  /** Every checklist change comes through here. `undoText` adds an Undo button. */
  function changeChecks(change: (items: CheckItem[]) => CheckItem[], undoText?: string) {
    const before = checks
    if (!updateChecks(change)) {
      setToast(NOT_SAVED)
      return false
    }
    if (undoText) {
      // Put back what was removed, but keep anything added or ticked since.
      const undo = (current: CheckItem[]) => [
        ...before.map((old) => current.find((item) => item.id === old.id) ?? old),
        ...current.filter((item) => !before.some((old) => old.id === item.id)),
      ]
      setToast({ text: undoText, action: { label: 'Undo', run: () => changeChecks(undo) } })
    }
    return true
  }

  return (
    <>
      <Header books={books} onAdd={() => startBook()} />
      <main className="wrap">
        <ShelfTabs view={view} books={books} checks={checks} />
        {view === 'checklist' ? (
          <Checklist items={checks} onChange={changeChecks} />
        ) : (
          <>
            <Toolbar
              search={search} onSearch={setSearch}
              genre={genre} genres={genres} onGenre={setGenreFilter}
              sortBy={sortBy} onSort={setSortBy}
            />
            <Shelves
              books={shown}
              view={view}
              filtering={search.trim() !== '' || genre !== ''}
              onOpen={(book) => { setToast(null); setEditing({ book }) }}
              onAdd={() => startBook()}
              onReset={() => { setSearch(''); setGenreFilter('') }}
            />
            <GenreChips used={genres} onPick={startBook} />
          </>
        )}
      </main>
      <footer>Your books are saved in this browser.</footer>

      {editing && (
        <BookDialog
          key={editing.book.id}
          book={editing.book}
          draft={editing.draft}
          isNew={!books.some((book) => book.id === editing.book.id)}
          genres={genres}
          onSave={saveBook}
          onRemove={removeBook}
          onClose={closeDialog}
        />
      )}
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  )
}
