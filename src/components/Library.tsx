import { useState } from 'react'
import { shelfLabel } from '../constants'
import { genresOf, newBook, visibleBooks } from '../lib/books'
import { newPhoto, type Edit } from '../lib/github'
import type { Theme } from '../lib/useTheme'
import { whyNotSaved } from '../lib/useLibrary'
import type { Book, CheckItem, Library as LibraryData, SortBy, ToastMessage, View } from '../types'
import { BookDetails } from './BookDetails'
import { BookDialog } from './BookDialog'
import { Checklist } from './Checklist'
import { GenreChips } from './GenreChips'
import { Header } from './Header'
import { KeyDialog } from './KeyDialog'
import { MoveBooks } from './MoveBooks'
import { Shelves } from './Shelves'
import { ShelfTabs } from './ShelfTabs'
import { Toolbar } from './Toolbar'

/** Adds the book, or replaces the one with the same id. */
const putBook = (books: Book[], book: Book) =>
  books.some((other) => other.id === book.id)
    ? books.map((other) => (other.id === book.id ? book : other))
    : [...books, book]

interface Props {
  library: LibraryData | null
  failed: boolean
  saving: boolean
  onRetry: () => void
  /** Finishes when the edit is saved, and throws if it could not be. */
  edit: (edit: Edit) => Promise<void>
  hasKey: boolean
  onKey: (key: string | null) => void
  view: View
  theme: Theme
  setToast: (toast: ToastMessage | null) => void
}

/**
 * The hidden library: every book, the checklist, and all the editing.
 *
 * Everyone who finds it can look. The buttons that change things only appear with a
 * key, and GitHub checks the key on every save, so hiding buttons is not what
 * protects it.
 */
export function Library({ library, failed, saving, onRetry, edit, hasKey, onKey, view, theme, setToast }: Props) {
  const books = library?.books ?? []
  const checks = library?.checks ?? []
  const canEdit = hasKey && library !== null

  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('new')

  // The book that is open. `draft` holds unsaved typing after "Keep editing".
  const [open, setOpen] = useState<{ book: Book; draft?: Book } | null>(null)
  const [askingKey, setAskingKey] = useState(false)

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
    setToast({
      text: `Saved to ${shelfLabel(book.status)}${book.published ? ' and your Books page' : ''}`,
    })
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
      <Header books={books} theme={theme} onAdd={canEdit ? () => startBook() : undefined} />
      <main className="wrap">
        <ShelfTabs view={view} books={books} checks={checks} />
        {canEdit && <MoveBooks edit={edit} onMessage={(text) => setToast({ text })} />}
        {!library ? (
          <div className="empty" role="status">
            {failed ? (
              <>
                <h2>The library could not be opened</h2>
                <p>Check your internet, then try again.</p>
                <button className="main" onClick={onRetry}>Try again</button>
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
            <button disabled={saving} onClick={() => onKey(null)}>Lock editing</button>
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
            onKey(next)
            setAskingKey(false)
            setToast({ text: 'You can edit your library now' })
          }}
          onClose={() => setAskingKey(false)}
        />
      )}
    </>
  )
}
