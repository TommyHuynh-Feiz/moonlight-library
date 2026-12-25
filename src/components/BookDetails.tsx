import { useEffect, useRef } from 'react'
import { shelfLabel } from '../constants'
import type { Book } from '../types'
import { SmallStars } from './BookCard'
import { Cover } from './Cover'
import { Icon } from './Icon'

interface Props {
  book: Book
  onClose: () => void
  /** Only in the private library. Adds the Edit button, and what only the owner needs to know. */
  onEdit?: () => void
}

/** What you see after tapping a book: everything about it, nothing to change by accident. */
export function BookDetails({ book, onClose, onEdit }: Props) {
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
            {onEdit && <p className="hint">{book.published ? 'On your Books page' : 'Only in your library'}</p>}
          </div>
        </div>
        {finished && book.review && <p className="rate review">{book.review}</p>}
        {onEdit && finished && !book.review && <p className="hint">No review yet. Press Edit to write one.</p>}
      </div>
      {onEdit && (
        <div className="foot">
          <button type="button" className="main" onClick={onEdit}><Icon name="pencil" />Edit</button>
        </div>
      )}
    </dialog>
  )
}
