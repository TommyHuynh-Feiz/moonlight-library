import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
const STORAGE_KEY = 'moonlight-theme'
const systemIsDark = window.matchMedia('(prefers-color-scheme: dark)')

function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

/**
 * Day or night. Follows the device until the visitor picks one, then remembers it.
 * styles.css reads the choice from <html data-theme>. A short script in index.html
 * sets it first, so the page never flashes the wrong colors.
 */
export function useTheme() {
  const [picked, setPicked] = useState(savedTheme)
  const [system, setSystem] = useState<Theme>(systemIsDark.matches ? 'dark' : 'light')
  const theme = picked ?? system

  useEffect(() => {
    const follow = () => setSystem(systemIsDark.matches ? 'dark' : 'light')
    systemIsDark.addEventListener('change', follow)
    return () => systemIsDark.removeEventListener('change', follow)
  }, [])

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setPicked(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage is blocked. The choice still lasts until the page is closed.
    }
  }

  return { theme, toggle }
}
