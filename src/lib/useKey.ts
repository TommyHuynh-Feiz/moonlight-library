import { useState } from 'react'

const STORAGE_KEY = 'moonlight-library-key'

/**
 * The key to the library. Kept on this device ("stay unlocked"), or only until this
 * tab is closed. null means the library is locked.
 */
export function useKey() {
  const [key, setKey] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY)
    } catch {
      return null
    }
  })

  function unlock(next: string, stay: boolean) {
    try {
      const place = stay ? localStorage : sessionStorage
      place.setItem(STORAGE_KEY, next)
    } catch {
      // Storage is blocked. The key still works until the page is closed.
    }
    setKey(next)
  }

  function lock() {
    try {
      localStorage.removeItem(STORAGE_KEY)
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing was stored.
    }
    setKey(null)
  }

  return { key, unlock, lock }
}
