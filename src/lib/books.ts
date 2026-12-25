// Plain functions about books. No React in here, so they are easy to read and test.
import { COVER_CHARMS, COVER_COLORS, STARTER_GENRES } from '../constants'
import type { Book, SortBy, Status, View } from '../types'

export const makeId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

/** Today in the user's own time zone. (toISOString would give the UTC day.) */
export function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const randomIndex = (list: unknown[]) => Math.floor(Math.random() * list.length)

export function newBook(genre: string, status: Status): Book {
  return {
    id: makeId(),
    title: '',
    author: '',
    genre,
    status,
    rating: 0,
    review: '',
    finishedOn: status === 'completed' ? today() : '',
    color: randomIndex(COVER_COLORS),
    charm: randomIndex(COVER_CHARMS),
    addedAt: Date.now(),
  }
}

/** The genres in use, A to Z, with no repeats. */
export const genresOf = (books: Book[]) =>
  [...new Set(books.map((book) => book.genre))].sort((a, b) => a.localeCompare(b))

/** Trims a book's text, and reuses an existing genre typed with different capitals. */
export function tidyBook(book: Book, usedGenres: string[]): Book {
  const typed = book.genre.trim() || 'Other'
  const match = [...STARTER_GENRES, ...usedGenres].find(
    (genre) => genre.toLowerCase() === typed.toLowerCase(),
  )
  return {
    ...book,
    title: book.title.trim(),
    author: book.author.trim(),
    genre: match ?? typed,
  }
}

export interface Filters {
  view: View
  search: string
  genre: string
  sortBy: SortBy
}

/** The books to show right now: filter first, then sort. */
export function visibleBooks(books: Book[], { view, search, genre, sortBy }: Filters) {
  const words = search.trim().toLowerCase()
  return books
    .filter((book) => view === 'all' || book.status === view)
    .filter((book) => !genre || book.genre === genre)
    .filter((book) => `${book.title} ${book.author}`.toLowerCase().includes(words))
    .sort((a, b) => {
      const newestFirst = b.addedAt - a.addedAt
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      if (sortBy === 'rating') return b.rating - a.rating || newestFirst
      if (sortBy === 'author') {
        // Books with no author go last.
        if (!a.author || !b.author) return Number(!a.author) - Number(!b.author)
        return a.author.localeCompare(b.author)
      }
      return newestFirst
    })
}
