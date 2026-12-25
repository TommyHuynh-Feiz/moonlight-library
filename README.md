# Moonlight

A personal site in peach and pink, with a hidden book library. A rabbit and the sun keep watch
by day, an owl and the moon by night. Built with React, TypeScript and Vite.

**Try it:** https://tommyhuynh-feiz.github.io/moonlight-library/

- Main pages: Home (the resume), Books, Now, About me, Contact, About site
- A hidden library. Knock three times on the animal on the moon, or open `#library`
- Each book has a switch that puts it, its stars and its review on the Books page
- Day and night mode, which follows the device until the visitor picks one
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

## Change the words

Everything on the main pages except the books is in `src/content.ts`. Look for ✏️.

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

**Data flows down, events go up.** `App.tsx` owns what the whole site shares. It passes that down to components, which show them and call functions like `onSave` when the user
does something.

| File | What it does |
| --- | --- |
| `src/types.ts` | The shape of a book. TypeScript checks every file against it. |
| `src/content.ts` | The words on the main pages. |
| `src/App.tsx` | Picks the main site or the library, and holds what both share. |
| `src/components/Site.tsx` | The main site: picture, menu, side box and the open page. |
| `src/components/Library.tsx` | The hidden library: add, edit, remove and undo. |
| `src/components/Guardian.tsx` | The rabbit and the owl, drawn as SVG. |
| `src/lib/github.ts` | Every request to GitHub: read, save, check the key. |
| `src/lib/useLibrary.ts` | A custom hook: loads the library and saves edits one batch at a time. |
| `src/lib/useKey.ts` | A custom hook: remembers the editing key on this device. |
| `src/lib/usePage.ts` | A custom hook: keeps the open page in the address. |
| `src/lib/useTheme.ts` | A custom hook: day or night. |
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
- **How does night mode work?** Every color is a CSS variable. `<html data-theme="dark">` swaps
  the values, so no component needs to know about it, except the picture.
- **What are the limits?** The library is hidden, not private. Anyone who finds the door, or the
  data repo, can read every book, also those not on the Books page. Removed photos stay in the
  history.

`original/index.html` is the first version, written as a single HTML file with no framework.
