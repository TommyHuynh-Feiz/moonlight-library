import { useEffect, useRef, useState, type FormEvent } from 'react'
import { checkKey, GitHubError } from '../lib/github'
import type { Theme } from '../lib/useTheme'
import { Guardian } from './Guardian'

function whyNot(error: unknown) {
  const status = error instanceof GitHubError ? error.status : 0
  if (status === 401) return 'That key is not right. Copy the whole key and paste it again.'
  if (status === 404) return 'This key does not open the private library. It needs permission for it on GitHub.'
  if (status === 403) return 'This key can look but not save. It needs permission to write on GitHub.'
  return 'The key could not be checked. Check your internet and try again.'
}

interface Props {
  theme: Theme
  /** `stay` is true to keep this device unlocked after the tab is closed. */
  onUnlock: (key: string, stay: boolean) => void
}

/**
 * Stands in front of the library. The key typed here is what GitHub needs to hand over
 * the private list, so getting past this screen some other way shows nothing.
 */
export function LockScreen({ theme, onUnlock }: Props) {
  const [typed, setTyped] = useState('')
  const [stay, setStay] = useState(false)
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => input.current?.focus({ preventScroll: true }), [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    const key = typed.trim()
    if (!key) {
      setError('Enter your key first.')
      input.current?.focus()
      return
    }
    setError('')
    setChecking(true)
    try {
      await checkKey(key)
      onUnlock(key, stay)
    } catch (problem) {
      setError(whyNot(problem))
      setChecking(false)
    }
  }

  return (
    <main className="lock">
      <Guardian theme={theme} awake lit={3} />
      <form onSubmit={submit} noValidate>
        <h1>The library is locked</h1>
        <p>Enter your key to open it.</p>
        {/* A name next to the key lets phones save the two together, like any login. */}
        <input type="text" name="username" autoComplete="username" value="Moonlight Library" readOnly hidden />
        <div className="f">
          <label htmlFor="key">Your key</label>
          <input type="password" id="key" name="password" autoComplete="current-password" ref={input}
            aria-invalid={error !== ''} aria-describedby={error ? 'key-error' : undefined} value={typed}
            onChange={(event) => { setTyped(event.target.value); setError('') }} />
          {error && <span id="key-error" className="error" role="alert">{error}</span>}
        </div>
        <label className="stay">
          <input type="checkbox" checked={stay} onChange={(event) => setStay(event.target.checked)} />
          <span>Stay unlocked on this device</span>
        </label>
        <button className="main" disabled={checking}>{checking ? 'Checking…' : 'Unlock'}</button>
        <a className="back" href="#home">Back to the main site</a>
      </form>
    </main>
  )
}
