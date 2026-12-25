import { useEffect, useRef, useState, type FormEvent } from 'react'
import { COVER_CHARMS, COVER_COLORS, SHELVES, STARTER_GENRES } from '../constants'
import { tidyBook, today } from '../lib/books'
import { shrinkPhoto } from '../lib/photo'
import { whyNotSaved } from '../lib/useLibrary'
import type { Book } from '../types'
import { Cover } from './Cover'
import { PhotoButtons, usePhotoPicker } from './CoverPhoto'
import { Icon } from './Icon'
import { RadioGroup } from './RadioGroup'

const NEW_GENRE = '+'

interface Props {
  book: Book
  /** Unsaved changes to start from, after "Keep editing". */
  draft?: Book
  isNew: boolean
  genres: string[]
  /** Throws if it could not be saved. */
  onSave: (book: Book) => Promise<void>
  onRemove: (book: Book) => void
  onClose: (book: Book, unsaved: Book | null) => void
}

/**
 * The window for adding, editing, rating and reviewing a book. It edits its own
 * copy (`draft`), so nothing changes on the shelves until Save is pressed.
 */
export function BookDialog({ book, draft: startDraft, isNew: startsNew, genres, onSave, onRemove, onClose }: Props) {
  const [draft, setDraft] = useState(startDraft ?? book)
  const [titleMissing, setTitleMissing] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  // Remembered from the start: a new book is already on the shelves while it is saving.
  const [isNew] = useState(startsNew)
  const dialog = useRef<HTMLDialogElement>(null)
  const titleInput = useRef<HTMLInputElement>(null)

  const genreChoices = [...new Set([...STARTER_GENRES, ...genres])]
  const [customGenre, setCustomGenre] = useState(!genreChoices.includes(draft.genre))

  /** Changes some fields of the draft and keeps the rest. */
  const change = (fields: Partial<Book>) => setDraft((current) => ({ ...current, ...fields }))

  // showModal() is what gives us the dark backdrop, the Escape key and trapped focus.
  useEffect(() => {
    dialog.current?.showModal()
    if (isNew) titleInput.current?.focus()
    return () => dialog.current?.close()
  }, [])

  async function addPhoto(file: File) {
    setPhotoError('')
    try {
      change({ photo: await shrinkPhoto(file) })
    } catch {
      setPhotoError('That file could not be opened as a photo. Try a JPG or PNG.')
    }
  }
  const picker = usePhotoPicker(addPhoto)

  function close() {
    if (saving) return
    const changed = JSON.stringify(draft) !== JSON.stringify(book)
    onClose(book, changed ? draft : null)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!draft.title.trim()) {
      setTitleMissing(true)
      titleInput.current?.focus()
      return
    }
    setSaveError('')
    setSaving(true)
    try {
      await onSave(tidyBook(draft, genres)) // Closes this window when it works.
    } catch (error) {
      setSaveError(whyNotSaved(error))
      setSaving(false)
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="dialog-title"
      onCancel={(event) => {
        // Escape. The file window sends "cancel" too, so check it came from the dialog.
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        close()
      }}>
      <form onSubmit={submit} noValidate {...picker.dropArea}>
        <div className="top">
          <h2 id="dialog-title">{isNew ? 'Add a book' : 'Your book'}</h2>
          <button type="button" className="x" aria-label="Close" onClick={close}><Icon name="x" /></button>
        </div>

        <div className="body">
          <div className="id">
            <button type="button" className={`cover-button ${picker.dragging ? 'over' : ''}`}
              aria-label="Choose a cover photo" onClick={picker.open}>
              <Cover book={draft} />
            </button>
            <div>
              <div className="f">
                <label htmlFor="title">Title</label>
                <input type="text" id="title" ref={titleInput} maxLength={200} autoComplete="off"
                  aria-invalid={titleMissing} aria-describedby="title-error" value={draft.title}
                  onChange={(event) => { change({ title: event.target.value }); setTitleMissing(false) }} />
                {titleMissing && <span id="title-error" className="error" role="alert">Add a title first.</span>}
              </div>
              <div className="f">
                <label htmlFor="author">Author</label>
                <input type="text" id="author" maxLength={150} autoComplete="off" value={draft.author}
                  onChange={(event) => change({ author: event.target.value })} />
              </div>
            </div>
          </div>
          {picker.input}
          <PhotoButtons hasPhoto={Boolean(draft.photo)} error={photoError} onChoose={picker.open}
            onRemove={() => { change({ photo: undefined }); setPhotoError('') }} />

          <div className="f">
            <label htmlFor="genre">Genre</label>
            <select id="genre" value={customGenre ? NEW_GENRE : draft.genre}
              onChange={(event) => {
                const picked = event.target.value
                setCustomGenre(picked === NEW_GENRE)
                change({ genre: picked === NEW_GENRE ? '' : picked })
              }}>
              {genreChoices.map((genre) => <option key={genre}>{genre}</option>)}
              <option value={NEW_GENRE}>New genre…</option>
            </select>
          </div>
          {customGenre && (
            <div className="f">
              <label htmlFor="new-genre">New genre name</label>
              <input type="text" id="new-genre" maxLength={40} autoComplete="off" value={draft.genre}
                onChange={(event) => change({ genre: event.target.value })} />
            </div>
          )}

          <RadioGroup name="status" legend="Which shelf?" className="pick" value={draft.status}
            options={SHELVES.map((shelf) => ({
              value: shelf.status,
              label: shelf.label,
              content: <span><Icon name={shelf.icon} />{shelf.label}</span>,
            }))}
            onChange={(status) => change({
              status,
              finishedOn: status === 'completed' ? draft.finishedOn || today() : draft.finishedOn,
            })} />

          {draft.status === 'completed'
            ? <Review draft={draft} change={change} />
            : <p className="hint">Move it to Completed when you finish, then rate and review it here.</p>}

          <label className="switch">
            <input type="checkbox" checked={draft.published ?? false}
              onChange={(event) => change({ published: event.target.checked })} />
            <span>
              <b>Show on my Books page</b>
              <small>Everyone sees this book there, with its stars and review. Off keeps it in the hidden library.</small>
            </span>
          </label>

          {!draft.photo && (
            <details>
              <summary>Drawn cover style</summary>
              <div className="more">
                <RadioGroup name="color" legend="Cover color" className="sw" value={draft.color}
                  options={COVER_COLORS.map((color, index) => ({
                    value: index,
                    label: color.name,
                    content: <span style={{ background: color.background }} />,
                  }))}
                  onChange={(color) => change({ color })} />
                <RadioGroup name="charm" legend="Cover charm" className="sw" value={draft.charm}
                  options={COVER_CHARMS.map((charm, index) => ({
                    value: index,
                    label: charm,
                    content: <span><Icon name={charm} /></span>,
                  }))}
                  onChange={(charm) => change({ charm })} />
              </div>
            </details>
          )}
        </div>

        <div className="foot">
          {saveError && <p className="error" role="alert">{saveError}</p>}
          {!isNew && (
            <button type="button" className="delete" disabled={saving} onClick={() => onRemove(book)}>Remove book</button>
          )}
          <button className="main" disabled={saving}>{saving ? 'Saving…' : isNew ? 'Add book' : 'Save changes'}</button>
        </div>
      </form>
    </dialog>
  )
}

/** Stars, review and finish date. Only shown for completed books. */
function Review({ draft, change }: { draft: Book; change: (fields: Partial<Book>) => void }) {
  return (
    <div className="rate">
      <RadioGroup name="rating" legend="Your rating" className="stars" value={draft.rating}
        options={[1, 2, 3, 4, 5].map((star) => ({
          value: star,
          label: star === 1 ? '1 star' : `${star} stars`,
          content: <svg className={star <= draft.rating ? 'on' : ''} aria-hidden="true"><use href="#star" /></svg>,
        }))}
        onChange={(rating) => change({ rating })}>
        {draft.rating > 0 && <button type="button" onClick={() => change({ rating: 0 })}>Clear</button>}
      </RadioGroup>
      <div className="f">
        <label htmlFor="review">Your review</label>
        <textarea id="review" maxLength={5000} placeholder="What did you love? Who was your favorite character?"
          value={draft.review} onChange={(event) => change({ review: event.target.value })} />
      </div>
      <div className="f">
        <label htmlFor="finished-on">Finished on</label>
        <input type="date" id="finished-on" value={draft.finishedOn}
          onChange={(event) => change({ finishedOn: event.target.value })} />
      </div>
    </div>
  )
}
