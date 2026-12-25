import { useRef, useState, type DragEvent } from 'react'
import { Icon } from './Icon'

/**
 * Lets the user pick a photo. `accept="image/*"` is what makes a phone offer its
 * photo library and a computer open its file window.
 */
export function usePhotoPicker(onPick: (file: File) => void) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  return {
    dragging,
    open: () => input.current?.click(),
    input: (
      <input ref={input} type="file" accept="image/*" hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = '' // So picking the same file again still counts.
          if (file) onPick(file)
        }} />
    ),
    dropArea: {
      onDragOver: (event: DragEvent) => { event.preventDefault(); setDragging(true) },
      onDragLeave: () => setDragging(false),
      onDrop: (event: DragEvent) => {
        event.preventDefault()
        setDragging(false)
        const file = event.dataTransfer.files[0]
        if (file) onPick(file)
      },
    },
  }
}

interface ButtonsProps {
  hasPhoto: boolean
  error: string
  onChoose: () => void
  onRemove: () => void
}

export function PhotoButtons({ hasPhoto, error, onChoose, onRemove }: ButtonsProps) {
  return (
    <div className="photo-row">
      <button type="button" className="ghost" onClick={onChoose}>
        <Icon name="photo" />{hasPhoto ? 'Change photo' : 'Add cover photo'}
      </button>
      {hasPhoto && <button type="button" className="ghost" onClick={onRemove}>Remove photo</button>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  )
}
