import { useEffect, useRef } from 'react'
import { shelfLabel } from '../constants'
import type { Book } from '../types'
import { SmallStars } from './BookCard'
import { Cover } from './Cover'
import { Icon } from './Icon'

/** What a visitor sees after tapping a book: everything about it, nothing to change. */
export function BookDetails({ book, onClose }: { book: Book; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
    return () => dialog.current?.close()
  }, [])

  const finished = book.status === 'completed'
  // Midday, so the date is the same day in every time zone.
  const finishedOn = finished && book.finishedOn
    ? new Date(`${book.finishedOn}T12:00`).toLocaleDateString(undefined, { dateStyle: 'long' })
    : ''
  return (
    <dialog ref={dialog} aria-labelledby="details-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}>
      <div className="top">
        <h2 id="details-title">{book.title}</h2>
        <button type="button" className="x" aria-label="Close" onClick={onClose}><Icon name="x" /></button>
      </div>
      <div className="body">
        <div className="id">
          <Cover book={book} />
          <div className="facts">
            {book.author && <p><b>{book.author}</b></p>}
            <p>{book.genre}</p>
            <p>{shelfLabel(book.status)}</p>
            {finishedOn && <p>Finished {finishedOn}</p>}
            {finished && book.rating > 0 && <SmallStars rating={book.rating} />}
          </div>
        </div>
        {finished && book.review && <p className="rate review">{book.review}</p>}
      </div>
    </dialog>
  )
}
