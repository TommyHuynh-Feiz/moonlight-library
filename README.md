# Moonlight

A personal site in peach and pink, with a private book library. A rabbit sleeps in the sun
by day and in the moon by night, above a row of sunflowers. Built with React, TypeScript and Vite.

**Try it:** https://tommyhuynh-feiz.github.io/moonlight-library/

- Main pages: Home (the resume), Books, Now, About me, Contact, About site
- A private library behind a key. Knock three times on the animal at the top, or open `#library`
- Each book has a switch that puts it, its stars and its review on the Books page
- Day and night mode, which follows the device until the visitor picks one
- Everyone sees the books on show. Only the owner, with the key, can open and edit the library,
  and it is the same on every device
- Shelves by status, with a section for each genre
- Tap a book to look at it, then press Edit to change it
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

## Change the words

Everything on the main pages except the books is in `src/content.ts`. Look for ✏️.

## Put changes online

```bash
npm run deploy
```

This builds the site and uploads `dist/` to the `gh-pages` branch, which GitHub Pages shows
at the link above. The `main` branch holds the code. Editing books does not need this.

## How it works

**The books are files on GitHub, in two repos.** `moonlight-library-private` has everything:
every book, the checklist and the cover photos. Only the owner's key can read it.
[moonlight-library-data](https://github.com/TommyHuynh-Feiz/moonlight-library-data) is public
and only has the books on show. Visitors read that one. The owner's browser saves to the
private one first, through GitHub's API, and then makes the public one match.

**The key** is a GitHub fine-grained token. It needs both repos, with "Contents: read and write".

**Data flows down, events go up.** `App.tsx` owns what the whole site shares. It passes that
down to components, which show it and call functions like `onSave` when the user does something.

| File | What it does |
| --- | --- |
| `src/types.ts` | The shape of a book. TypeScript checks every file against it. |
| `src/content.ts` | The words on the main pages. |
| `src/App.tsx` | Picks the main site or the library, and holds what both share. |
| `src/components/Site.tsx` | The main site: menu, side box and the open page. |
| `src/components/SiteHeader.tsx` | The top of the main site: name, rabbit and the secret door. |
| `src/components/LockScreen.tsx` | Asks for the key before the library. |
| `src/components/Library.tsx` | The private library: add, edit, remove and undo. |
| `src/components/Guardian.tsx`, `Rabbit.tsx` | The picture at the top, drawn as SVG. |
| `src/components/Sunflowers.tsx` | The flowers along the bottom, drawn as SVG. |
| `src/lib/github.ts` | Every request to GitHub: read, save, check the key. |
| `src/lib/useLibrary.ts` | A custom hook: loads the library and saves edits one batch at a time. |
| `src/lib/useShownBooks.ts` | A custom hook: loads the books on show for the main site. |
| `src/lib/usePhoto.ts` | A custom hook: shows a cover, also a private one. |
| `src/lib/useKey.ts` | A custom hook: remembers the key, for this tab or this device. |
| `src/lib/usePage.ts` | A custom hook: keeps the open page in the address. |
| `src/lib/useTheme.ts` | A custom hook: day or night. |
| `src/lib/books.ts` | Plain functions: filter, sort, tidy. No React. |
| `src/lib/browserBooks.ts` | Finds a list from the older version, which saved in the browser. |
| `src/lib/photo.ts` | Shrinks a photo before saving it. |
| `src/components/` | One file for each piece of the page. |

### Questions worth being able to answer

- **Why no database?** There is one owner and one list, so a file is enough. It is free, never
  sleeps, and GitHub keeps every old version. With many editors, each with their own list, a
  database would be the right choice.
- **Can someone get past the lock screen?** Only the screen, not the lock. The books are not in
  the page or in a public file. GitHub hands them over only to a valid key.
- **Where is the key?** In the owner's browser: until the tab closes, or for longer with "Stay
  unlocked". It is never in the code. It only works on the two book repos, and can be cancelled
  on GitHub at any time.
- **What if two devices save at once?** Each save names the version it started from. If that
  is not the newest, GitHub answers 409. The site then loads the newest list, redoes the edit
  on it and tries again, so neither edit is lost.
- **What if saving fails?** The edit is taken off the page again, the user sees why, and the
  book window stays open with everything they typed.
- **Can visitors see an older list?** Rarely, and the owner never does: with the key on the
  device, the main pages use the library's own list. Visitors read the newest list through GitHub's API,
  which allows 60 reads an hour per internet connection without a key. Past that, the site
  uses the public copy of the file, which can be up to 5 minutes old.
- **Why does the book window keep a `draft`?** So typing does not change the shelves until
  Save, and closing by accident can be undone with "Keep editing".
- **Why is the filtered list not in state?** It can be worked out from the books and filters,
  so storing it would only create a second copy that could go out of date.
- **How does night mode work?** Every color is a CSS variable. `<html data-theme="dark">` swaps
  the values, so no component needs to know about it, except the picture.
- **Why does only `.scroller` scroll on phones?** If the whole page scrolls, the phone's address
  bar slides in and out, and Safari then shifts whatever is fixed to the bottom of the screen.
  With a still page around the scroller, the sunflowers stay put.
- **What are the limits?** The public repo keeps its history, so a book that was on show once can
  still be found there after it is switched off.

`original/index.html` is the first version, written as a single HTML file with no framework.
