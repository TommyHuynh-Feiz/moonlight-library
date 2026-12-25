import { useState } from 'react'

const STORAGE_KEY = 'moonlight-library-key'

/** The editing key, remembered on this device. null means "only looking". */
export function useKey() {
  const [key, setKey] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY)
    } catch {
      return null
    }
  })

  function changeKey(next: string | null) {
    try {
      if (next) localStorage.setItem(STORAGE_KEY, next)
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage is blocked. The key still works until the page is closed.
    }
    setKey(next)
  }

  return [key, changeKey] as const
}
