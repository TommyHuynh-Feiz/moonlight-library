import { useEffect } from 'react'
import type { ToastMessage } from '../types'

/** The message at the bottom. It hides itself, and stays longer if it has a button or a lot to read. */
export function Toast({ message, onDone }: { message: ToastMessage | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onDone, message.action || message.text.length > 40 ? 8000 : 3500)
    return () => clearTimeout(timer)
    // Only a new message restarts the timer; onDone is a new function on every render.
  }, [message])

  // The status box is always on the page so screen readers announce what appears in it.
  return (
    <div role="status">
      {message && (
        <div className="toast">
          <span>{message.text}</span>
          {message.action && (
            <button onClick={() => { onDone(); message.action?.run() }}>{message.action.label}</button>
          )}
        </div>
      )}
    </div>
  )
}
