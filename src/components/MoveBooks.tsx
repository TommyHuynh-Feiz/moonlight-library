import { useState } from 'react'
import { forgetBrowserLibrary, readBrowserLibrary } from '../lib/browserBooks'
import { newPhoto, type Edit } from '../lib/github'
import { whyNotSaved } from '../lib/useLibrary'

interface Props {
  edit: (edit: Edit) => Promise<void>
  onMessage: (text: string) => void
}

/** Offers to move a list saved only in this browser, from before the site was online. */
export function MoveBooks({ edit, onMessage }: Props) {
  const [old, setOld] = useState(readBrowserLibrary)
  const [moving, setMoving] = useState(false)
  if (old.books.length + old.checks.length === 0) return null

  async function move() {
    setMoving(true)
    try {
      await Promise.all([
        ...old.books.map((book) => {
          const photo = book.photo?.startsWith('data:') ? newPhoto(book.id, book.photo) : undefined
          const ready = photo ? { ...book, photo: photo.path } : book
          return edit({
            label: `Add ${book.title}`,
            photo,
            // Skips books that are already there, so trying again never makes doubles.
            change: (current) => current.books.some((other) => other.id === book.id)
              ? current
              : { ...current, books: [...current.books, ready] },
          })
        }),
        edit({
          label: 'Update the checklist',
          change: (current) => ({
            ...current,
            checks: [
              ...current.checks,
              ...old.checks.filter((item) => !current.checks.some((other) => other.id === item.id)),
            ],
          }),
        }),
      ])
      // Only now is it safe to forget the old copy.
      forgetBrowserLibrary()
      setOld({ books: [], checks: [] })
      onMessage('Your older list is online now')
    } catch (error) {
      onMessage(whyNotSaved(error))
      setMoving(false)
    }
  }

  const { length } = old.books
  return (
    <div className="move">
      <p>
        {length > 0
          ? `${length} ${length === 1 ? 'book is' : 'books are'} saved only in this browser.`
          : 'An older checklist is saved only in this browser.'}
      </p>
      <button className="ghost" disabled={moving} onClick={move}>
        {moving ? 'Moving…' : 'Move to my library'}
      </button>
    </div>
  )
}
