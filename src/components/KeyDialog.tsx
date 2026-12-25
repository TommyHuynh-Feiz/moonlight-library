import { useEffect, useRef, useState, type FormEvent } from 'react'
import { checkKey, GitHubError } from '../lib/github'
import { Icon } from './Icon'

function whyNot(error: unknown) {
  const status = error instanceof GitHubError ? error.status : 0
  if (status === 401) return 'That key is not right. Copy the whole key and paste it again.'
  if (status === 403 || status === 404) return 'This key can look but not change anything. Ask for a new one.'
  return 'The key could not be checked. Check your internet and try again.'
}

/** Asks for the key and checks it with GitHub before unlocking the edit buttons. */
export function KeyDialog({ onUnlock, onClose }: { onUnlock: (key: string) => void; onClose: () => void }) {
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
    input.current?.focus()
    return () => dialog.current?.close()
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    const key = typed.trim()
    if (!key) return setError('Paste your key first.')
    setError('')
    setChecking(true)
    try {
      await checkKey(key)
      onUnlock(key)
    } catch (problem) {
      setError(whyNot(problem))
      setChecking(false)
    }
  }

  return (
    <dialog ref={dialog} className="small" aria-labelledby="key-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}>
      <form onSubmit={submit} noValidate>
        <div className="top">
          <h2 id="key-title">Edit my library</h2>
          <button type="button" className="x" aria-label="Close" onClick={onClose}><Icon name="x" /></button>
        </div>
        <div className="body">
          <p>Paste your private key. This device remembers it, so you only do this once here.</p>
          {/* A name next to the key lets phones save the two together, like any login. */}
          <input type="text" name="username" autoComplete="username" value="Moonlight Library" readOnly hidden />
          <div className="f">
            <label htmlFor="key">Your key</label>
            <input type="password" id="key" name="password" autoComplete="current-password" ref={input}
              aria-invalid={error !== ''} aria-describedby="key-error" value={typed}
              onChange={(event) => { setTyped(event.target.value); setError('') }} />
            {error && <span id="key-error" className="error" role="alert">{error}</span>}
          </div>
        </div>
        <div className="foot">
          <button className="main" disabled={checking}>{checking ? 'Checking…' : 'Unlock'}</button>
        </div>
      </form>
    </dialog>
  )
}
