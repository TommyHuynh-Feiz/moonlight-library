// Before the library moved online, each browser kept its own list. These functions
// find a list like that, so the editor can move it over.
import type { Book, CheckItem, Library } from '../types'

const BOOKS = 'moonlight-library-books'
const CHECKS = 'moonlight-library-checklist'

function read<T>(name: string): T[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(name) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export const readBrowserLibrary = (): Library =>
  ({ books: read<Book>(BOOKS), checks: read<CheckItem>(CHECKS) })

export function forgetBrowserLibrary() {
  localStorage.removeItem(BOOKS)
  localStorage.removeItem(CHECKS)
}
