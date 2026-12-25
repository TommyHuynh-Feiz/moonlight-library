import { useEffect, useState } from 'react'
import { PAGES, TABS } from '../constants'
import type { Page, View } from '../types'

interface Place {
  page: Page
  /** The open shelf, when the page is the library. */
  view: View
}

/** Turns an address like #now or #library/reading into a page and a shelf. */
function readPlace(): Place {
  const [name, shelf] = window.location.hash.slice(1).split('/')
  const view = TABS.find((tab) => tab.view === shelf)?.view ?? 'all'
  if (name === 'library') return { page: 'library', view }
  return { page: PAGES.find(({ page }) => page === name)?.page ?? 'home', view }
}

/** The open page lives in the address, so Back, links and bookmarks work. */
export function usePage(): Place {
  const [place, setPlace] = useState(readPlace)
  useEffect(() => {
    const follow = () => setPlace(readPlace())
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])
  return place
}
