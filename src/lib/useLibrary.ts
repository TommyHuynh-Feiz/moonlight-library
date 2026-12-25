import { useCallback, useEffect, useRef, useState } from 'react'
import type { Library } from '../types'
import {
  forgetPhotos, GitHubError, readLibrary, saveEdits, shownIsCurrent, updateShown, type Edit, type Version,
} from './github'

interface WaitingEdit extends Edit {
  finish: (error?: unknown) => void
}

/** Why the library could not be opened. */
export type Failure = 'not allowed' | 'offline'

const apply = (library: Library, edits: Edit[]) =>
  edits.reduce((current, edit) => edit.change(current), library)

/**
 * Loads the library and saves edits to it. Does nothing while there is no key.
 *
 * An edit shows on the page straight away and then waits in line to be saved. If
 * saving fails it is taken off the page again, so the page never shows something
 * that is not really saved.
 */
export function useLibrary(key: string | null, onBadKey: () => void, onNotShown: () => void) {
  const [library, setLibrary] = useState<Library | null>(null)
  const [failed, setFailed] = useState<Failure | null>(null)
  const [saving, setSaving] = useState(false)

  // Refs, because the saving below keeps running between renders.
  const saved = useRef<Version | null>(null)
  const waiting = useRef<WaitingEdit[]>([])
  const busy = useRef(false)
  const loads = useRef(0)

  const show = () => {
    if (saved.current) setLibrary(apply(saved.current.library, waiting.current))
  }

  /** Brings the public Books page up to date. If it fails, the next load or save tries again. */
  async function matchShown() {
    if (!key || !saved.current) return
    try {
      saved.current = await updateShown(key, saved.current)
    } catch {
      onNotShown()
    }
  }

  const load = useCallback(async () => {
    if (!key) return
    const thisLoad = ++loads.current
    setFailed(null)
    try {
      const version = await readLibrary(key)
      // Skip the answer if a newer load or a save has started since.
      if (thisLoad !== loads.current) return
      saved.current = version
      show()
      if (!shownIsCurrent(version)) work()
    } catch (error) {
      if (thisLoad !== loads.current) return
      const status = error instanceof GitHubError ? error.status : 0
      if (status === 401) onBadKey()
      // The key itself is fine, so it is kept. GitHub only ever shows a key once.
      else setFailed(status === 404 ? 'not allowed' : 'offline')
    }
  }, [key])

  // Load at the start, when the key changes, and when coming back to the page.
  useEffect(() => {
    saved.current = null
    setLibrary(null)
    if (!key) forgetPhotos()
    load()
    const refresh = () => {
      if (document.visibilityState === 'visible' && !busy.current) load()
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [load])

  // Ask before closing the page while something is still being saved.
  useEffect(() => {
    if (!saving) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [saving])

  /** Saves everything in line, a batch at a time, then updates the Books page. */
  async function work() {
    if (busy.current || !key) return
    busy.current = true
    setSaving(true)
    do {
      if (waiting.current.length === 0) {
        await matchShown()
        continue
      }
      const batch = waiting.current
      let problem: unknown
      try {
        loads.current++ // Any load still running is now out of date.
        saved.current = await saveEdits(key, saved.current!, batch)
      } catch (error) {
        problem = error
      }
      waiting.current = waiting.current.slice(batch.length)
      show()
      batch.forEach((edit) => edit.finish(problem))
      if (waiting.current.length === 0) await matchShown()
    } while (waiting.current.length > 0)
    busy.current = false
    setSaving(false)
  }

  /** Finishes when the edit is saved, and throws if it could not be. */
  const edit = (next: Edit) =>
    new Promise<void>((resolve, reject) => {
      const finish = (error?: unknown) => (error ? reject(error) : resolve())
      waiting.current = [...waiting.current, { ...next, finish }]
      show()
      work()
    })

  return { library, failed, saving, load, edit }
}

/** What to tell the user when saving did not work. */
export function whyNotSaved(error: unknown) {
  const status = error instanceof GitHubError ? error.status : 0
  if (status === 401) return 'Not saved. Your key has stopped working, so you need a new one.'
  if (status === 403 || status === 404) return 'Not saved. This key is not allowed to change the library.'
  return 'Not saved. Check your internet and try again.'
}
