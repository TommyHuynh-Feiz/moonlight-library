// Every request to GitHub is in this file. No React.
//
// The books are files in two repos:
// - PRIVATE_REPO has everything: every book, the checklist and all cover photos. Without
//   the key (a GitHub "fine-grained token"), GitHub answers as if it does not exist.
// - SHOWN_REPO is public and only has the books that were put on show, with their photos.
// The private one is always saved first, and the public one is then made to match it.
import type { Book, Library } from '../types'

const PRIVATE_REPO = 'TommyHuynh-Feiz/moonlight-library-private'
const SHOWN_REPO = 'TommyHuynh-Feiz/moonlight-library-data'

// The two addresses can be swapped for a pretend GitHub when testing.
const API = `${import.meta.env.VITE_GITHUB_API ?? 'https://api.github.com'}/repos`
const FILES = `${import.meta.env.VITE_GITHUB_FILES ?? 'https://raw.githubusercontent.com'}/${SHOWN_REPO}/main`
const LIBRARY_FILE = 'library.json'

/** Give up on a request after this long, so "Saving…" can never hang forever. */
const TIMEOUT = 30_000

export class GitHubError extends Error {
  constructor(readonly status: number) {
    super(`GitHub answered ${status}`)
  }
}

async function send(url: string, options: RequestInit = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) throw new GitHubError(response.status)
  return response
}

/** A request made with the key. "no-store" means: never answer from an old copy. */
async function withKey(key: string, path: string, method = 'GET', body?: object) {
  const response = await send(`${API}/${path}`, {
    method,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body),
  })
  return response.json()
}

/* ---------- Text to base64 and back. GitHub sends and expects files that way. ---------- */

function toBase64(text: string) {
  let bytes = ''
  for (const byte of new TextEncoder().encode(text)) bytes += String.fromCharCode(byte)
  return btoa(bytes)
}

const fromBase64 = (base64: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)))

const asFile = (data: object) => toBase64(`${JSON.stringify(data, null, 2)}\n`)

/* ---------- Reading ---------- */

/** One file as it is on GitHub. `sha` is the id of this exact version. Saving needs it. */
interface Saved<T> {
  data: T
  sha: string
}

/** Everything the library page works with: the private list, and what is on show. */
export interface Version {
  library: Library
  sha: string
  shown: Saved<Book[]>
}

/**
 * The books on show, for everyone. The API has the newest list, but only answers 60
 * times an hour for each internet connection without a key. After that, or if it fails,
 * this uses the public copy of the file, which has no such limit but can be 5 minutes old.
 */
export async function readShown(): Promise<Book[]> {
  const newest = () => send(`${API}/${SHOWN_REPO}/contents/${LIBRARY_FILE}`, {
    cache: 'no-store',
    headers: { Accept: 'application/vnd.github.raw+json' },
  })
  const copy = () => send(`${FILES}/${LIBRARY_FILE}`, { cache: 'no-cache' })
  const response = await newest().catch(copy)
  return onlyShown((await response.json()).books ?? [])
}

const onlyShown = (books: Book[]) => books.filter((book) => book.published)

async function readFile(key: string, repo: string): Promise<Saved<Partial<Library>>> {
  const file = await withKey(key, `${repo}/contents/${LIBRARY_FILE}`)
  // Files over 1 MB come without their text, which then has to be asked for separately.
  const { content } = file.content ? file : await withKey(key, `${repo}/git/blobs/${file.sha}`)
  return { data: JSON.parse(fromBase64(content)), sha: file.sha }
}

async function readPrivate(key: string) {
  const { data, sha } = await readFile(key, PRIVATE_REPO)
  return { library: { books: data.books ?? [], checks: data.checks ?? [] }, sha }
}

async function readShownWithKey(key: string): Promise<Saved<Book[]>> {
  const { data, sha } = await readFile(key, SHOWN_REPO)
  return { data: data.books ?? [], sha }
}

/** The whole library. Only the key can open it. */
export async function readLibrary(key: string): Promise<Version> {
  const [mine, shown] = await Promise.all([readPrivate(key), readShownWithKey(key)])
  return { ...mine, shown }
}

/**
 * Throws unless the key opens both repos. It uploads an empty scrap that belongs to no
 * file, which is the only way to ask GitHub "may I save?" without changing anything.
 */
export async function checkKey(key: string) {
  await Promise.all([PRIVATE_REPO, SHOWN_REPO].map((repo) =>
    withKey(key, `${repo}/git/blobs`, 'POST', { content: '' })))
}

/* ---------- Saving ---------- */

// Public saves are listed for everyone, so they are signed with an address that is not a
// real mailbox. Without this, GitHub could show the key owner's own email.
const committer = {
  name: 'Moonlight Library',
  email: '198295437+TommyHuynh-Feiz@users.noreply.github.com',
}

/** One thing the user did. `change` is a function, so it can be redone on a newer list. */
export interface Edit {
  label: string
  change: (library: Library) => Library
  photo?: { path: string; dataUrl: string }
}

const CONFLICT = 409
const TRIES = 4

/** Runs again, with the newest version, when somebody else saved in between. */
async function retryOnConflict<T>(work: () => Promise<T>, beforeRetry?: () => Promise<void>) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await work()
    } catch (error) {
      const conflict = error instanceof GitHubError && error.status === CONFLICT
      if (!conflict || attempt === TRIES) throw error
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt))
      await beforeRetry?.()
    }
  }
}

/** Saves one file and returns the id of its new version. */
async function putFile(key: string, repo: string, path: string, message: string, content: string, sha?: string) {
  const saved = await withKey(key, `${repo}/contents/${path}`, 'PUT', { message, content, sha, committer })
  return saved.content.sha as string
}

const putPhoto = (key: string, repo: string, path: string, content: string) =>
  retryOnConflict(() => putFile(key, repo, path, 'Add a cover photo', content))

/** Saves some edits together as one new version of the private list. */
export async function saveEdits(key: string, from: Version, edits: Edit[]): Promise<Version> {
  for (const { photo } of edits) {
    if (photo) await putPhoto(key, PRIVATE_REPO, photo.path, photo.dataUrl.split(',')[1]!)
  }

  let latest: { library: Library; sha: string } = from
  const message = [...new Set(edits.map((edit) => edit.label))].join(', ')
  return retryOnConflict(
    async () => {
      const library = edits.reduce((current, edit) => edit.change(current), latest.library)
      const sha = await putFile(key, PRIVATE_REPO, LIBRARY_FILE, message, asFile(library), latest.sha)
      return { library, sha, shown: from.shown }
    },
    async () => { latest = await readPrivate(key) },
  )
}

const photosOf = (books: Book[]) => books.flatMap((book) => book.photo ?? [])

export const shownIsCurrent = ({ library, shown }: Version) =>
  JSON.stringify(onlyShown(library.books)) === JSON.stringify(shown.data)

/** Makes the public repo match the books that are on show now. */
export async function updateShown(key: string, version: Version): Promise<Version> {
  if (shownIsCurrent(version)) return version
  const books = onlyShown(version.library.books)
  const before = version.shown

  // New photos go up before the list that needs them, and old ones go away after it.
  const oldPhotos = photosOf(before.data)
  const newPhotos = photosOf(books)
  for (const path of newPhotos) {
    if (!oldPhotos.includes(path)) await copyPhotoToShown(key, path)
  }

  let { sha } = before
  sha = await retryOnConflict(
    () => putFile(key, SHOWN_REPO, LIBRARY_FILE, 'Update the books on show', asFile({ books }), sha),
    async () => { sha = (await readShownWithKey(key)).sha },
  )

  for (const path of oldPhotos) {
    if (!newPhotos.includes(path)) await removePhotoFromShown(key, path)
  }
  return { ...version, shown: { data: books, sha } }
}

async function copyPhotoToShown(key: string, path: string) {
  const photo = await withKey(key, `${PRIVATE_REPO}/contents/${path}`)
  try {
    await putPhoto(key, SHOWN_REPO, path, photo.content.replaceAll('\n', ''))
  } catch (error) {
    // 422 means it is already there. A photo never changes, so that one is fine.
    if (!(error instanceof GitHubError && error.status === 422)) throw error
  }
}

async function removePhotoFromShown(key: string, path: string) {
  const file = `${SHOWN_REPO}/contents/${path}`
  try {
    const { sha } = await withKey(key, file)
    await retryOnConflict(() =>
      withKey(key, file, 'DELETE', { message: 'Remove a cover photo', sha, committer }))
  } catch (error) {
    if (!(error instanceof GitHubError && error.status === 404)) throw error // Already gone.
  }
}

/* ---------- Cover photos ---------- */

// A photo takes a moment to appear at its public address, so photos added since
// the page opened are shown from memory.
const justAdded = new Map<string, string>()

export function newPhoto(bookId: string, dataUrl: string) {
  const path = `covers/${bookId}-${Date.now().toString(36)}.jpg`
  justAdded.set(path, dataUrl)
  return { path, dataUrl }
}

/** An address that works right away, or null when the photo must be fetched with the key. */
export function photoAddress(photo: string, key: string | null) {
  if (photo.startsWith('data:')) return photo // Picked, but not saved yet.
  return justAdded.get(photo) ?? (key ? null : `${FILES}/${photo}`)
}

const fetched = new Map<string, Promise<string>>()

/** Fetches a private photo. An <img> cannot send a key, so this makes a local address. */
export function fetchPhoto(photo: string, key: string): Promise<string> {
  const known = fetched.get(photo)
  if (known) return known
  const address = send(`${API}/${PRIVATE_REPO}/contents/${photo}`, {
    // A photo never changes, so a copy this browser already has is always good.
    cache: 'force-cache',
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github.raw+json' },
  }).then(async (response) =>
    URL.createObjectURL(new Blob([await response.arrayBuffer()], { type: 'image/jpeg' })))
  fetched.set(photo, address)
  address.catch(() => fetched.delete(photo)) // So it can be tried again.
  return address
}

/** Called when the library is locked, so no private photo stays in memory. */
export async function forgetPhotos() {
  const addresses = [...fetched.values()]
  fetched.clear()
  justAdded.clear()
  for (const address of await Promise.allSettled(addresses)) {
    if (address.status === 'fulfilled') URL.revokeObjectURL(address.value)
  }
}
