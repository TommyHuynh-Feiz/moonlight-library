import { useEffect, useState } from 'react'
import { TABS } from '../constants'
import type { View } from '../types'

const readView = (): View =>
  TABS.find((tab) => tab.view === window.location.hash.slice(1))?.view ?? 'all'

/** The open tab lives in the address (#reading), so Back and bookmarks work. */
export function useHashView(): View {
  const [view, setView] = useState(readView)
  useEffect(() => {
    const follow = () => setView(readView())
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])
  return view
}
