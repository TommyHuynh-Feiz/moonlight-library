import { useCallback, useEffect, useRef, useState } from 'react'

function read<T>(key: string): T[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

/**
 * Like useState for a list, but the list is also kept in localStorage, so it is
 * still there after a reload.
 *
 * `update` returns false when the browser refuses to save (storage full or
 * blocked). The list on screen is then left as it was, so the page never shows
 * something that would vanish on reload.
 */
export function useSavedList<T>(key: string) {
  const [list, setList] = useState<T[]>(() => read<T>(key))
  // The ref always holds the newest list, even inside an old "Undo" button.
  const latest = useRef(list)

  const update = useCallback(
    (change: (current: T[]) => T[]): boolean => {
      const next = change(latest.current)
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        return false
      }
      latest.current = next
      setList(next)
      return true
    },
    [key],
  )

  // The browser sends "storage" when another tab saves. Follow it, so two open
  // tabs do not overwrite each other.
  useEffect(() => {
    const follow = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return
      latest.current = read<T>(key)
      setList(latest.current)
    }
    window.addEventListener('storage', follow)
    return () => window.removeEventListener('storage', follow)
  }, [key])

  return [list, update] as const
}
