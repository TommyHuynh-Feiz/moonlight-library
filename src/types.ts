/** The four shelves a book can sit on. */
export type Status = 'want' | 'own' | 'reading' | 'completed'

/** The pages of the site. The library has no button in the menu. */
export type Page = 'home' | 'books' | 'now' | 'about' | 'contact' | 'site' | 'library'

/** What the library is showing: every book, one shelf, or the checklist. */
export type View = 'all' | Status | 'checklist'

export type SortBy = 'new' | 'title' | 'author' | 'rating'

export type IconName =
  | 'moon' | 'sun' | 'star' | 'heart' | 'bow' | 'spark' | 'rabbit'
  | 'book' | 'bag' | 'check' | 'plus' | 'pencil' | 'photo' | 'x'

export interface Book {
  id: string
  title: string
  author: string
  genre: string
  status: Status
  /** 0 means not rated yet, otherwise 1 to 5. */
  rating: number
  review: string
  /** Finish date as YYYY-MM-DD, or '' when not finished. */
  finishedOn: string
  /** True puts the book, its stars and its review on the Books page. */
  published?: boolean
  /** Positions in COVER_COLORS and COVER_CHARMS. */
  color: number
  charm: number
  /** The user's own cover picture: a file name, or a data URL until it is saved. */
  photo?: string
  /** When it was added, in milliseconds. Used for the "Newest" sort. */
  addedAt: number
}

export interface CheckItem {
  id: string
  text: string
  done: boolean
}

/** Everything in library.json. */
export interface Library {
  books: Book[]
  checks: CheckItem[]
}

/** The short message at the bottom of the page, with an optional button. */
export interface ToastMessage {
  text: string
  action?: { label: string; run: () => void }
}
