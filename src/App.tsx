import { useState } from 'react'
import { BookDetails } from './components/BookDetails'
import { BookDialog } from './components/BookDialog'
import { Checklist } from './components/Checklist'
import { GenreChips } from './components/GenreChips'
import { Header } from './components/Header'
import { KeyDialog } from './components/KeyDialog'
import { MoveBooks } from './components/MoveBooks'
import { Shelves } from './components/Shelves'
import { ShelfTabs } from './components/ShelfTabs'
import { Toast } from './components/Toast'
import { Toolbar } from './components/Toolbar'
import { shelfLabel } from './constants'
import { genresOf, newBook, visibleBooks } from './lib/books'
import { newPhoto } from './lib/github'
import { useHashView } from './lib/useHashView'
import { useKey } from './lib/useKey'
import { useLibrary, whyNotSaved } from './lib/useLibrary'
import type { Book, CheckItem, SortBy, ToastMessage } from './types'

/** Adds the book, or replaces the one with the same id. */
const putBook = (books: Book[], book: Book) =>
  books.some((other) => other.id === book.id)
    ? books.map((other) => (other.id === book.id ? book : other))
    : [...books, book]

/**
 * App owns the data (books, checklist) and what is open. The components below
 * only show what they are given and report back what the user did.
 *
 * Everyone can look. The buttons that change things only appear with a key, and
 * GitHub checks the key on every save, so hiding buttons is not what protects it.
 */
export function App() {
  const [key, setKey] = useKey()
  const { library, failed, saving, load, edit } = useLibrary(key, () => {
    setKey(null)
    setToast({ text: 'Your key has stopped working, so you need a new one to edit.' })
  })
  const books = library?.books ?? []
  const checks = library?.checks ?? []
  const canEdit = key !== null && library !== null
  const view = useHashView()

  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('new')

  // The book that is open. `draft` holds unsaved typing after "Keep editing".
  const [open, setOpen] = useState<{ book: Book; draft?: Book } | null>(null)
  const [askingKey, setAskingKey] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  // Worked out from the state on every render, so they can never be out of date.
  const genres = genresOf(books)
  const genre = genres.includes(genreFilter) ? genreFilter : ''
  const shown = visibleBooks(books, { view, search, genre, sortBy })

  function startBook(startGenre = genre || 'Romance') {
    const status = view === 'all' || view === 'checklist' ? 'want' : view
    setToast(null)
    setOpen({ book: newBook(startGenre, status) })
  }

  /** Throws if it could not be saved, so the dialog can stay open and say why. */
  async function saveBook(book: Book) {
    const isNew = !books.some((other) => other.id === book.id)
    const photo = book.photo?.startsWith('data:') ? newPhoto(book.id, book.photo) : undefined
    const ready = photo ? { ...book, photo: photo.path } : book
    await edit({
      label: `${isNew ? 'Add' : 'Update'} ${book.title}`,
      photo,
      change: (current) => ({ ...current, books: putBook(current.books, ready) }),
    })
    setOpen(null)
    setToast({ text: `Saved to ${shelfLabel(book.status)}` })
  }

  function removeBook(book: Book) {
    const showProblem = (error: unknown) => setToast({ text: whyNotSaved(error) })
    edit({
      label: `Remove ${book.title}`,
      change: (current) => ({
        ...current,
        books: current.books.filter((other) => other.id !== book.id),
      }),
    }).catch(showProblem)
    setOpen(null)
    setToast({
      text: 'Book removed',
      action: { label: 'Undo', run: () => {
        edit({
          label: `Bring back ${book.title}`,
          change: (current) => ({ ...current, books: putBook(current.books, book) }),
        }).catch(showProblem)
      } },
    })
  }

  /** Closing with unsaved typing offers a way back instead of losing it. */
  function closeDialog(book: Book, unsaved: Book | null) {
    setOpen(null)
    if (unsaved) {
      setToast({
        text: 'Closed without saving',
        action: { label: 'Keep editing', run: () => setOpen({ book, draft: unsaved }) },
      })
    }
  }

  /**
   * Every checklist change comes through here. `undoText` adds an Undo button.
   * Answers false if it could not be saved.
   */
  async function changeChecks(change: (items: CheckItem[]) => CheckItem[], undoText?: string) {
    const before = checks
    const saved = edit({
      label: 'Update the checklist',
      change: (current) => ({ ...current, checks: change(current.checks) }),
    })
    if (undoText) {
      // Put back what was removed, but keep anything added or ticked since.
      const undo = (current: CheckItem[]) => [
        ...before.map((old) => current.find((item) => item.id === old.id) ?? old),
        ...current.filter((item) => !before.some((old) => old.id === item.id)),
      ]
      setToast({ text: undoText, action: { label: 'Undo', run: () => { changeChecks(undo) } } })
    }
    try {
      await saved
      return true
    } catch (error) {
      setToast({ text: whyNotSaved(error) })
      return false
    }
  }

  return (
    <>
      <Header books={books} onAdd={canEdit ? () => startBook() : undefined} />
      <main className="wrap">
        <ShelfTabs view={view} books={books} checks={checks} />
        {canEdit && <MoveBooks edit={edit} onMessage={(text) => setToast({ text })} />}
        {!library ? (
          <div className="empty" role="status">
            {failed ? (
              <>
                <h2>The library could not be opened</h2>
                <p>Check your internet, then try again.</p>
                <button className="main" onClick={load}>Try again</button>
              </>
            ) : <p>Opening the library…</p>}
          </div>
        ) : view === 'checklist' ? (
          <Checklist items={checks} onChange={canEdit ? changeChecks : undefined} />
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
              onOpen={(book) => { setToast(null); setOpen({ book }) }}
              onAdd={canEdit ? () => startBook() : undefined}
              onReset={() => { setSearch(''); setGenreFilter('') }}
            />
            {canEdit && <GenreChips used={genres} onPick={startBook} />}
          </>
        )}
      </main>
      <footer>
        {canEdit ? (
          <>
            <span role="status">{saving ? 'Saving…' : 'Everything is saved online.'}</span>
            <button disabled={saving} onClick={() => setKey(null)}>Lock editing</button>
          </>
        ) : (
          <button onClick={() => setAskingKey(true)}>Edit my library</button>
        )}
      </footer>

      {open && (canEdit ? (
        <BookDialog
          key={open.book.id}
          book={open.book}
          draft={open.draft}
          isNew={!books.some((book) => book.id === open.book.id)}
          genres={genres}
          onSave={saveBook}
          onRemove={removeBook}
          onClose={closeDialog}
        />
      ) : (
        <BookDetails book={open.book} onClose={() => setOpen(null)} />
      ))}
      {askingKey && (
        <KeyDialog
          onUnlock={(next) => {
            setKey(next)
            setAskingKey(false)
            setToast({ text: 'You can edit your library now' })
          }}
          onClose={() => setAskingKey(false)}
        />
      )}
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  )
}
