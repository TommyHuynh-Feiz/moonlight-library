// Every request to GitHub is in this file. No React.
//
// The library is one text file, library.json, in its own public repo, with the
// cover photos next to it. Anyone may read it. Changing it needs a key (a GitHub
// "fine-grained token"), and GitHub checks that key on every save.
import type { Library } from '../types'

const REPO = 'TommyHuynh-Feiz/moonlight-library-data'

// The two addresses can be swapped for a pretend GitHub when testing.
const API = `${import.meta.env.VITE_GITHUB_API ?? 'https://api.github.com'}/repos/${REPO}`
const FILES = `${import.meta.env.VITE_GITHUB_FILES ?? 'https://raw.githubusercontent.com'}/${REPO}/main`
const LIBRARY_FILE = 'library.json'

/** Give up on a request after this long, so "Saving…" can never hang forever. */
const TIMEOUT = 30_000

export class GitHubError extends Error {
  constructor(readonly status: number) {
    super(`GitHub answered ${status}`)
  }
}

async function request(url: string, options: RequestInit = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) throw new GitHubError(response.status)
  return response.json()
}

/** A request made with the key. "no-store" means: never answer from an old copy. */
const withKey = (key: string, path: string, method = 'GET', body?: object) =>
  request(`${API}/${path}`, {
    method,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body),
  })

/* ---------- Text to base64 and back. GitHub sends and expects files that way. ---------- */

function toBase64(text: string) {
  let bytes = ''
  for (const byte of new TextEncoder().encode(text)) bytes += String.fromCharCode(byte)
  return btoa(bytes)
}

const fromBase64 = (base64: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)))

/* ---------- Reading ---------- */

/** `sha` is GitHub's id for this exact version of the file. Saving needs it. */
export interface Version {
  library: Library
  sha: string
}

const asLibrary = (data: Partial<Library>): Library => ({
  books: data.books ?? [],
  checks: data.checks ?? [],
})

/**
 * For visitors. The API has the newest list, but only answers 60 times an hour for
 * each internet connection without a key. After that, or if it fails, this uses the
 * public copy of the file, which has no such limit but can be 5 minutes old.
 */
export async function readPublic(): Promise<Version> {
  const newest = () => request(`${API}/contents/${LIBRARY_FILE}`, {
    cache: 'no-store',
    headers: { Accept: 'application/vnd.github.raw+json' },
  })
  const copy = () => request(`${FILES}/${LIBRARY_FILE}`, { cache: 'no-cache' })
  return { library: asLibrary(await newest().catch(copy)), sha: '' }
}

/** For the editor. Always the newest version. */
export async function readWithKey(key: string): Promise<Version> {
  const file = await withKey(key, `contents/${LIBRARY_FILE}`)
  // Files over 1 MB come without their text, which then has to be asked for separately.
  const { content } = file.content ? file : await withKey(key, `git/blobs/${file.sha}`)
  return { library: asLibrary(JSON.parse(fromBase64(content))), sha: file.sha }
}

/**
 * Throws unless the key is allowed to save. It uploads an empty scrap that belongs
 * to no file, which is the only way to ask GitHub without changing anything.
 */
export async function checkKey(key: string) {
  await withKey(key, 'git/blobs', 'POST', { content: '' })
}

/* ---------- Saving ---------- */

// Every save is listed in public, so it is signed with an address that is not a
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

/** Saves some edits together as one new version, and returns that version. */
export async function saveEdits(key: string, from: Version, edits: Edit[]): Promise<Version> {
  for (const { photo } of edits) {
    if (!photo) continue
    const content = photo.dataUrl.split(',')[1]
    await retryOnConflict(() =>
      withKey(key, `contents/${photo.path}`, 'PUT', { message: 'Add a cover photo', content, committer }))
  }

  let latest = from
  return retryOnConflict(
    async () => {
      const library = edits.reduce((current, edit) => edit.change(current), latest.library)
      const saved = await withKey(key, `contents/${LIBRARY_FILE}`, 'PUT', {
        message: [...new Set(edits.map((edit) => edit.label))].join(', '),
        content: toBase64(`${JSON.stringify(library, null, 2)}\n`),
        sha: latest.sha,
        committer,
      })
      return { library, sha: saved.content.sha }
    },
    async () => { latest = await readWithKey(key) },
  )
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

/** The address to show a photo from. A photo picked but not saved yet is a data URL. */
export const photoAddress = (photo: string) =>
  photo.startsWith('data:') ? photo : justAdded.get(photo) ?? `${FILES}/${photo}`
