# From Hello to Shipped — Learning Hub (website)

A fully self-contained React 19 + Vite + TypeScript single-page app: the complete books and tutorial series readable online, a 3D box-model game (React Three Fiber), and a community library with uploads — designed to run at `/` in dev and under `/<repo>/` on GitHub Pages with **zero path fixes**.

## Stack

- **React 19** + **React Router DOM v7** (SPA)
- **Vite 6** + TypeScript 5.8 (strict)
- **Tailwind CSS 3.4** + shadcn/ui-style components (`@/components/ui/*`, Radix primitives)
- **React Three Fiber 9 + drei 10** (the 3D game, lazy-loaded from the reading experience)
- Seeded content in `public/content/` (books JSON, tutorial `.md` files, book PDFs, comics, manifest)

## Commands

```bash
npm ci          # deterministic install (lockfile is committed and verified)
npm run dev     # dev server at http://localhost:5173
npm run build   # typecheck + production build
npm run preview # serve the production build locally
```

### Local verification with the Pages base path

```bash
VITE_BASE=/RepoName/ npm run build
npx serve dist -s
# open http://localhost:3000/RepoName/
```

(`serve` gives the same SPA fallback GitHub Pages does. Without a real repo name, `VITE_BASE=/hello-to-shipped/` works with this repo's name.)

## Deployment contract (how the blank-page bugs are prevented)

1. `vite.config.ts` reads the base from the environment: `const base = process.env.VITE_BASE ?? "/";`
2. CI (`.github/workflows/deploy-pages.yml` in the repo root) injects `VITE_BASE: /${{ github.event.repository.name }}/` and runs `npm ci` with npm caching.
3. The router is mounted with `<BrowserRouter basename={import.meta.env.BASE_URL}>`.
4. All static content is fetched through `withBase()` (`src/lib/utils.ts`), which prefixes `import.meta.env.BASE_URL` — no hard-coded absolute asset paths anywhere.
5. After build, CI copies `dist/index.html` → `dist/404.html` so deep links survive refreshes.
6. `package-lock.json` is committed and synced with `package.json` — `npm ci` never hits a missing-lockfile error.
7. The workflow auto-detects the layout: works when pushed as a monorepo (`website/` subfolder) **or** when only `website/`'s contents are pushed as the repo root.

## Where things live

```text
src/
├── main.tsx                  # router mount (basename from BASE_URL)
├── App.tsx                   # routes: /, /books, /books/:bookId, /tutorials,
│                             # /tutorials/:partId, /game, /library, /about, 404
├── index.css                 # Tailwind + brand theme + reduced-motion respect
├── lib/                      # types, content loading, markdown renderer,
│                             # syntax highlighter, IndexedDB, progress utils
├── components/               # header/footer, search dialog (Ctrl+K),
│                             # BlockRenderer (book JSON → rich reader),
│                             # ui/ (shadcn-style: button, card, dialog, …)
├── game/BoxQuest.tsx         # the 3D box-model game (R3F)
└── pages/                    # Home, Books, BookReader, Tutorials,
                              # TutorialReader, Game, Library, About, 404
public/content/
├── manifest.json             # seeded library manifest
├── books/*.json + *.pdf      # full book content + downloadable PDFs
├── tutorials/part-*.md       # the series, rendered with highlighting
└── assets/{diagrams,cartoons}/   # book figures and concept comics
```

## Features

- **Learning Hub** — both books, chapter navigation, reading progress (localStorage), Key Concepts panels, styled code blocks with language labels, interactive self-review checklists in the workbook.
- **Tutorial reader** — the same `.md` files as the repo, with a dependency-free markdown renderer and syntax highlighting.
- **Box Quest 3D** — Learn (exploded box model), Challenge (build a box to an exact target width), Quiz (click the right layer). Score tracking included.
- **Library** — upload books (.docx/.pdf), docs (.md/.txt), comics (images), videos (.mp4), and stories; persisted in IndexedDB; JSON manifest export/import so a library can be committed back to the repo.
- **Search** — `Ctrl/Cmd+K` across book chapters and tutorial parts.
- **Accessibility** — skip link, visible focus rings, reduced-motion support, semantic landmarks, ARIA labels on interactive controls.
