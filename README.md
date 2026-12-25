# Moonlight Library

A pink, moon-themed library for the books you want, own, are reading and have finished.
Built with React, TypeScript and Vite.

**Try it:** https://tommyhuynh-feiz.github.io/moonlight-library/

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

## Put changes online

```bash
npm run deploy
```

This builds the site and uploads `dist/` to the `gh-pages` branch, which GitHub Pages shows
at the link above. The `main` branch holds the code.

## How it works

**Data flows down, events go up.** `App.tsx` owns the books and the checklist. It passes
them down to components, which show them and call functions like `onSave` when the user
does something.

| File | What it does |
| --- | --- |
| `src/types.ts` | The shape of a book. TypeScript checks every file against it. |
| `src/App.tsx` | Holds the data, and handles add, edit, remove and undo. |
| `src/lib/books.ts` | Plain functions: filter, sort, tidy. No React. |
| `src/lib/useSavedList.ts` | A custom hook: `useState` that also saves to the browser. |
| `src/lib/useHashView.ts` | A custom hook: keeps the open tab in the address. |
| `src/lib/photo.ts` | Shrinks a photo before saving it. |
| `src/components/` | One file for each piece of the page. |

### Questions worth being able to answer

- **Where are books saved?** In `localStorage`, as JSON. There is no server, so each browser
  has its own books. Clearing the browser's site data deletes them.
- **Why shrink photos?** `localStorage` holds about 5 MB. One phone photo can be bigger.
- **What if saving fails?** `update` in `useSavedList` returns `false`, the list stays as it
  was, and the user sees a message. The page never shows a book that was not saved.
- **Why does the book window keep a `draft`?** So typing does not change the shelves until
  Save, and closing by accident can be undone with "Keep editing".
- **Why is the filtered list not in state?** It can be worked out from the books and filters,
  so storing it would only create a second copy that could go out of date.
- **What would you add next?** A backend with logins, so books follow you between devices.

`original/index.html` is the first version, written as a single HTML file with no framework.
