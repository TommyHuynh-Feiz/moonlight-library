import { useEffect, useRef, type ReactNode } from 'react'
import { PAGES } from '../constants'
import * as content from '../content'
import type { Theme } from '../lib/useTheme'
import type { Book, Page } from '../types'
import { AboutMe, AboutSite, Contact, Home, Now } from './Pages'
import { BooksPage } from './BooksPage'
import { SmallStars } from './BookCard'
import { SiteHeader } from './SiteHeader'

interface Props {
  page: Exclude<Page, 'library'>
  theme: Theme
  /** Only the books that were put on show. null while they are loading. */
  books: Book[] | null
  failed: boolean
  onRetry: () => void
  onOpenBook: (book: Book) => void
  onOpenDoor: () => void
}

/** The main site: name and picture, menu, a small side box and the open page. */
export function Site({ page, theme, books, failed, onRetry, onOpenBook, onOpenDoor }: Props) {
  const main = useRef<HTMLElement>(null)
  const firstPage = useRef(true)

  // After picking a page, start reading at its top: for the eyes and for screen readers.
  useEffect(() => {
    if (firstPage.current) {
      firstPage.current = false
      return
    }
    main.current?.focus({ preventScroll: true })
    if (main.current && main.current.getBoundingClientRect().top < 0) main.current.scrollIntoView()
  }, [page])

  const pages: Record<Props['page'], ReactNode> = {
    home: <Home />,
    books: <BooksPage books={books} failed={failed} onRetry={onRetry} onOpen={onOpenBook} />,
    now: <Now reading={(books ?? []).filter((book) => book.status === 'reading')} />,
    about: <AboutMe />,
    contact: <Contact />,
    site: <AboutSite />,
  }

  return (
    <>
      <SiteHeader theme={theme} onOpenDoor={onOpenDoor} />
      <div className="site">
        <nav className="menu" aria-label="Pages">
          {PAGES.map((item) => (
            <a key={item.page} href={`#${item.page}`} aria-current={item.page === page ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="columns">
          <main ref={main} tabIndex={-1}>{pages[page]}</main>
          <SideBox books={books ?? []} onOpenBook={onOpenBook} />
        </div>
        <p className="credit">{content.site.name}, made with love and star dust</p>
      </div>
    </>
  )
}

function SideBox({ books, onOpenBook }: { books: Book[]; onOpenBook: (book: Book) => void }) {
  const reading = books.filter((book) => book.status === 'reading')
  const newest = books
    .filter((book) => book.status === 'completed' && book.rating > 0)
    .sort((a, b) => b.finishedOn.localeCompare(a.finishedOn) || b.addedAt - a.addedAt)
    .slice(0, 3)
  return (
    <aside>
      <h2>Reading</h2>
      {reading.length > 0
        ? reading.map((book) => <SideBook key={book.id} book={book} onOpen={onOpenBook} />)
        : <p>Between books right now.</p>}
      <h2>Latest stars</h2>
      {newest.length > 0
        ? newest.map((book) => <SideBook key={book.id} book={book} onOpen={onOpenBook} />)
        : <p>No ratings to show yet.</p>}
    </aside>
  )
}

function SideBook({ book, onOpen }: { book: Book; onOpen: (book: Book) => void }) {
  return (
    <button className="side-book" onClick={() => onOpen(book)}>
      <b>{book.title}</b>
      {book.author && <small>{book.author}</small>}
      {book.status === 'completed' && <SmallStars rating={book.rating} />}
    </button>
  )
}
