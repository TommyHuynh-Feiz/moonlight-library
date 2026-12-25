import { useEffect, useState } from 'react'
import { BookDetails } from './components/BookDetails'
import { Library } from './components/Library'
import { MagicCircle } from './components/MagicCircle'
import { Site } from './components/Site'
import { ThemeButton } from './components/ThemeButton'
import { Toast } from './components/Toast'
import { PAGES } from './constants'
import { site } from './content'
import { useKey } from './lib/useKey'
import { useLibrary } from './lib/useLibrary'
import { usePage } from './lib/usePage'
import { useTheme } from './lib/useTheme'
import type { Book, ToastMessage } from './types'

/**
 * App holds what the whole site shares: the open page, day or night, and the books.
 * It shows either the main site or the hidden library.
 */
export function App() {
  const { page, view } = usePage()
  const { theme, toggle } = useTheme()
  const [key, setKey] = useKey()
  const { library, failed, saving, load, edit } = useLibrary(key, () => {
    setKey(null)
    setToast({ text: 'Your key has stopped working, so you need a new one to edit.' })
  })

  const [openBook, setOpenBook] = useState<Book | null>(null)
  const [casting, setCasting] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const inLibrary = page === 'library'
  useEffect(() => {
    const label = inLibrary ? 'Library' : PAGES.find((item) => item.page === page)?.label
    document.title = `${label} · ${site.name}`
  }, [page])
  useEffect(() => {
    setOpenBook(null)
    window.scrollTo(0, 0)
  }, [inLibrary])

  return (
    <>
      <div className="star-fall" aria-hidden="true" />
      <ThemeButton theme={theme} onToggle={toggle} />
      {page === 'library' ? (
        <Library
          library={library} failed={failed} saving={saving} onRetry={load} edit={edit}
          hasKey={key !== null} onKey={setKey}
          view={view} theme={theme} setToast={setToast}
        />
      ) : (
        <Site
          page={page} theme={theme}
          books={library && library.books.filter((book) => book.published)}
          failed={failed} onRetry={load}
          onOpenBook={setOpenBook}
          onOpenDoor={() => setCasting(true)}
        />
      )}
      {openBook && <BookDetails book={openBook} onClose={() => setOpenBook(null)} />}
      {casting && (
        <MagicCircle onDone={() => {
          setCasting(false)
          window.location.hash = 'library'
        }} />
      )}
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  )
}
