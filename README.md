# From Hello to Shipped — Modern HTML & CSS Learning Ecosystem

A complete, cohesive educational ecosystem: **two publication-grade books**, a **twelve-part engineering tutorial series**, an **interactive website** with a **3D box-model game** and a **community library** — all sharing one project universe and one curriculum: modern HTML & CSS from first principles to a deployed production site.

**Series:** *From Hello to Shipped* · **Capstone project:** SproutBox (a meal-delivery landing page) · **Author:** Sean Wong · **Both books labeled Draft Edition**

---

## Repository layout

```text
hello-to-shipped/
├── README.md                  ← you are here
├── books/
│   ├── main-book.docx         ← Book 1: the Main Book (14 chapters + appendices)
│   ├── main-book.pdf          ← Book 1 as PDF (also downloadable on the site)
│   ├── companion-workbook.docx← Book 2: 10 labs + clinic + answer keys
│   └── companion-workbook.pdf ← Book 2 as PDF
├── tutorials/
│   ├── README.md              ← series index & reading order
│   ├── part-00-introduction.md … part-11-production-deploy.md
├── website/                   ← fully self-contained React app (see website/README.md)
│   ├── package.json / package-lock.json   (lockfile committed, npm ci verified)
│   ├── public/content/        ← seeded books, PDFs, tutorials, comics, manifest
│   └── src/                   ← React 19 + Tailwind + shadcn/ui + React Three Fiber
└── .github/workflows/
    └── deploy-pages.yml       ← GitHub Pages deploy (monorepo- and website-only-safe)
```

## Read / learn — three equal entry points

| Path | What you get |
|------|--------------|
| **Online (recommended)** | Push the repo (or enable Pages from `website/`) → the Learning Hub serves the full books, the tutorial series with syntax-highlighted code, the 3D game, and the library — with PDF downloads for both books. |
| **Books** | Open `books/main-book.docx` / `companion-workbook.docx` in Word/WPS, or grab the PDFs. |
| **Tutorials** | Read `tutorials/part-00-introduction.md` first; every part carries a status banner and cross-links. |

## Quick start (website)

```bash
cd website
npm ci          # deterministic install from the committed lockfile
npm run dev     # http://localhost:5173
```

Production build with the Pages base path:

```bash
VITE_BASE=/hello-to-shipped/ npm run build
npx serve dist -s
# open http://localhost:3000/hello-to-shipped/
```

(Replace `hello-to-shipped` with your repository name — the CI workflow does this automatically via `VITE_BASE: /${{ github.event.repository.name }}/`.)

## Deploying to GitHub Pages

1. **Monorepo (this layout):** push everything, enable *Settings → Pages → Source: GitHub Actions*. The workflow detects `website/`, runs `npm ci`, builds with the injected base, copies `index.html → 404.html` (SPA fallback), and deploys.
2. **Website-only:** copy the contents of `website/` into a fresh repository root and push. The same workflow detects the root layout and deploys identically.

The deployed URL will be `https://<user>.github.io/<repo-name>/` — no blank pages, no path fixes needed: assets are base-relative, the router uses `import.meta.env.BASE_URL`, and the lockfile is committed and verified with `npm ci`.

## The curriculum at a glance

- **Book 1 — Main Book (14 chapters):** how the web works → setup → HTML → CSS foundations → box model → flow & positioning → flexbox → grid → responsive → tokens/typography → motion → components & architecture → a11y/SEO/performance → deployment.
- **Book 2 — Companion Workbook:** ten labs mapped to the chapters, a debugging clinic (10 cases), an architecture worksheet, a self-assessment rubric, and complete worked answer keys.
- **Tutorial series (12 parts):** the same path, hands-on: every implementation in the Target → Concept → Implementation → Verification format, with Deep Dive & Reference sections.
- **Website:** Learning Hub (full books + tutorials online), Box Quest 3D (React Three Fiber), Community Library (IndexedDB + manifest export/import), global search (`Ctrl/Cmd+K`).

## Consistency & sourcing

Naming, paths, schemas, and terminology are identical across books, tutorials, and site: the modern reset, `tokens.css`, BEM (`block__element--modifier`), `@layer reset, tokens, base, components, utilities`, the four content-driven breakpoints, the SproutBox capstone, and the practice projects (`hello-world`, `devbyte-blog`, `layout-lab`, `sprout-ui`). Sample data (menus, reviews, metrics) is realistic but invented and marked as sample data. The site's external reading links point to real, stable documentation (MDN Learn CSS, web.dev Learn CSS).

## License & use

Provided for learning. Both books are Draft Editions — complete and publication-grade, but drafts. Feedback and issues welcome.
