import { useCallback, useEffect, useRef, useState } from 'react'
import type { Book } from '../types'
import { readShown } from './github'

/** GitHub gives visitors 60 reads an hour, so coming back to the page sooner reads nothing. */
const FRESH_FOR = 60_000

/**
 * The books on show, for visitors. Loads when `active` turns on, and again when somebody
 * comes back to the page later.
 */
export function useShownBooks(active: boolean) {
  const [books, setBooks] = useState<Book[] | null>(null)
  const [failed, setFailed] = useState(false)
  const loadedAt = useRef(0)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setBooks(await readShown())
      loadedAt.current = Date.now()
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    load()
    const refresh = () => {
      if (document.visibilityState === 'visible' && Date.now() - loadedAt.current > FRESH_FOR) load()
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [active, load])

  return { books, failed, load }
}
