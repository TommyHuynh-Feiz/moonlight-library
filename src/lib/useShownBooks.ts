import { useCallback, useEffect, useState } from 'react'
import type { Book } from '../types'
import { readShown } from './github'

/**
 * The books on show, for the main site. Loads when `active` turns on, so the list is
 * fresh again after every visit to the library, and when coming back to the page.
 */
export function useShownBooks(active: boolean) {
  const [books, setBooks] = useState<Book[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setBooks(await readShown())
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    load()
    const refresh = () => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [active, load])

  return { books, failed, load }
}
