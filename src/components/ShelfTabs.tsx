import { TABS } from '../constants'
import type { Book, CheckItem, View } from '../types'
import { Icon } from './Icon'

interface Props {
  view: View
  books: Book[]
  checks: CheckItem[]
}

/** The row of shelves. They are links, so the browser's Back button works. */
export function ShelfTabs({ view, books, checks }: Props) {
  function count(tab: View) {
    if (tab === 'all') return books.length
    if (tab === 'checklist') return checks.filter((item) => !item.done).length
    return books.filter((book) => book.status === tab).length
  }
  return (
    <nav aria-label="Shelves">
      {TABS.map((tab) => (
        <a key={tab.view} href={`#library/${tab.view}`} aria-current={tab.view === view ? 'page' : undefined}>
          <Icon name={tab.icon} />
          <b>{count(tab.view)}</b>
          <span>{tab.label}</span>
        </a>
      ))}
    </nav>
  )
}
