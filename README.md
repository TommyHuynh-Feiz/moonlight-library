# Moonlight Library

A pink, moon-themed library for the books you want, own, are reading and have finished.
Built with React, TypeScript and Vite.

**Try it:** https://tommyhuynh-feiz.github.io/moonlight-library/

- Everyone sees the same library, on any device. Only the owner, with a key, can edit it
- Shelves by status, with a section for each genre
- Add, edit, remove (with Undo), search and sort
- Star ratings and reviews for finished books
- Your own photos as book covers
- A checklist
- Works on phones and computers

## Run it

```bash
npm install
npm run dev
```

`npm run build` checks the types and puts the finished site in `dist/`.
The local site shows and edits the real library, the same one as the public link.

## Put changes online

```bash
npm run deploy
```

This builds the site and uploads `dist/` to the `gh-pages` branch, which GitHub Pages shows
at the link above. The `main` branch holds the code. Editing books does not need this.

## How it works

**The books are files on GitHub.** They live in a second repo,
[moonlight-library-data](https://github.com/TommyHuynh-Feiz/moonlight-library-data): one
`library.json` and a folder of cover photos. Visitors read the file. The owner's browser also
writes it, through GitHub's API, using a key that only works on that repo.

**Data flows down, events go up.** `App.tsx` owns the books and the checklist. It passes
them down to components, which show them and call functions like `onSave` when the user
does something.

| File | What it does |
| --- | --- |
| `src/types.ts` | The shape of a book. TypeScript checks every file against it. |
| `src/App.tsx` | Holds the data, and handles add, edit, remove and undo. |
| `src/lib/github.ts` | Every request to GitHub: read, save, check the key. |
| `src/lib/useLibrary.ts` | A custom hook: loads the library and saves edits one batch at a time. |
| `src/lib/useKey.ts` | A custom hook: remembers the editing key on this device. |
| `src/lib/useHashView.ts` | A custom hook: keeps the open tab in the address. |
| `src/lib/books.ts` | Plain functions: filter, sort, tidy. No React. |
| `src/lib/browserBooks.ts` | Finds a list from the older version, which saved in the browser. |
| `src/lib/photo.ts` | Shrinks a photo before saving it. |
| `src/components/` | One file for each piece of the page. |

### Questions worth being able to answer

- **Why no database?** There is one owner and one list, so a file is enough. It is free, never
  sleeps, and GitHub keeps every old version. With many editors, or private lists, a database
  would be the right choice.
- **What stops visitors from editing?** GitHub does. It refuses any save without a valid key.
  Hiding the buttons is only for a tidy page.
- **Where is the key?** In the owner's browser (`localStorage`), never in the code. It can
  change the books and nothing else, so losing it cannot harm the website, and it can be
  cancelled on GitHub at any time.
- **What if two devices save at once?** Each save names the version it started from. If that
  is not the newest, GitHub answers 409. The site then loads the newest list, redoes the edit
  on it and tries again, so neither edit is lost.
- **What if saving fails?** The edit is taken off the page again, the user sees why, and the
  book window stays open with everything they typed.
- **Can visitors see an older list?** Rarely. They read the newest list through GitHub's API,
  which allows 60 reads an hour per internet connection without a key. Past that, the site
  uses the public copy of the file, which can be up to 5 minutes old.
- **Why does the book window keep a `draft`?** So typing does not change the shelves until
  Save, and closing by accident can be undone with "Keep editing".
- **Why is the filtered list not in state?** It can be worked out from the books and filters,
  so storing it would only create a second copy that could go out of date.
- **What are the limits?** Everything is public, and removed photos stay in the history.

`original/index.html` is the first version, written as a single HTML file with no framework.
