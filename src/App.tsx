import { useEffect, useRef, useState } from 'react'
import { BookDetails } from './components/BookDetails'
import { Library } from './components/Library'
import { LockScreen } from './components/LockScreen'
import { MagicCircle } from './components/MagicCircle'
import { Site } from './components/Site'
import { Sunflowers } from './components/Sunflowers'
import { ThemeButton } from './components/ThemeButton'
import { Toast } from './components/Toast'
import { PAGES } from './constants'
import { site } from './content'
import { useKey } from './lib/useKey'
import { useLibrary } from './lib/useLibrary'
import { usePage } from './lib/usePage'
import { PhotoKey } from './lib/usePhoto'
import { useShownBooks } from './lib/useShownBooks'
import { useTheme } from './lib/useTheme'
import type { Book, ToastMessage } from './types'

/**
 * App holds what the whole site shares: the open page, day or night, and the key.
 * It shows the main site, or the private library once the key has been entered.
 */
export function App() {
  const { page, view } = usePage()
  const { theme, toggle } = useTheme()
  const { key, unlock, lock } = useKey()
  const { library, failed, saving, load, edit } = useLibrary(key, () => {
    lock()
    setToast({ text: 'Your key has stopped working, so you need a new one.' })
  }, () => setToast({ text: 'Your Books page could not be updated. It tries again with your next change.' }))

  const [openBook, setOpenBook] = useState<Book | null>(null)
  const [casting, setCasting] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const scroller = useRef<HTMLDivElement>(null)

  const inLibrary = page === 'library'
  // With the key on this device, the main site uses the library's own list. That one is
  // always up to date, while the public list can be a few minutes behind for visitors.
  const owner = key !== null && !failed
  const visitor = useShownBooks(!inLibrary && !owner)
  const shown = owner
    ? { books: library && library.books.filter((book) => book.published), failed: false, load }
    : visitor

  useEffect(() => {
    const label = inLibrary ? 'Library' : PAGES.find((item) => item.page === page)?.label
    document.title = `${label} · ${site.name}`
  }, [page])
  useEffect(() => {
    setOpenBook(null)
    // On phones the scroller scrolls, everywhere else the window does.
    scroller.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [inLibrary])

  return (
    <PhotoKey value={owner ? key : null}>
      <div className="star-fall" aria-hidden="true" />
      <Sunflowers />
      <div className="scroller" ref={scroller}>
        <ThemeButton theme={theme} onToggle={toggle} />
        {page === 'library' ? key ? (
          <Library
            library={library} failed={failed} saving={saving} onRetry={load} edit={edit} onLock={lock}
            view={view} theme={theme} setToast={setToast}
          />
        ) : (
          <LockScreen theme={theme} onUnlock={unlock} />
        ) : (
          <Site
            page={page} theme={theme}
            books={shown.books} failed={shown.failed} onRetry={shown.load}
            onOpenBook={setOpenBook}
            onOpenDoor={() => setCasting(true)}
          />
        )}
      </div>
      {openBook && <BookDetails book={openBook} onClose={() => setOpenBook(null)} />}
      {casting && (
        <MagicCircle onDone={() => {
          setCasting(false)
          window.location.hash = 'library'
        }} />
      )}
      <Toast message={toast} onDone={() => setToast(null)} />
    </PhotoKey>
  )
}
