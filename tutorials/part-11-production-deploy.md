# Part 11 — Production: Accessibility, SEO, Performance, Deploy

> **Status: Completed [Parts 0–10] | Active: [Part 11] | Next: [none — series complete]**
>
> **Series:** *From Hello to Shipped* · **Project:** `sproutbox/` ships to GitHub Pages · **Time:** ~120 minutes

---

## 11.1 — The Target

SproutBox passes the production gate and ships: a11y smoke tests green, Lighthouse ≥ 90 across all categories (mobile), the SEO head complete, and a GitHub Actions pipeline publishing to a live `https://<user>.github.io/<repo>/` URL — with the base-path trap handled correctly. "Done" looks like: the checklist in 11.4 fully ticked, with a URL you can send to anyone.

## 11.2 — The Concept

### The three gates, and why they overlap

**What.** **Accessibility** (every reader gets the same information and abilities), **SEO** (crawlers can read, rank, and preview your page), **Performance** (fast on real devices and networks).

**Why together:** they are largely the *same work*. Semantic landmarks, labeled inputs, alt text, contrast-checked tokens, reserved image space — one effort, three payoffs. That is why this series never treated them as a final "phase".

**When.** Continuously by habit; formally, as a *gate*, before shipping.

### The performance numbers that matter (Core Web Vitals)

| Metric | What it measures | Target |
|--------|------------------|--------|
| LCP | Largest Contentful Paint — main content appears | < 2.5s |
| CLS | Cumulative Layout Shift — how much things jump | < 0.1 |
| INP | Interaction to Next Paint — responsiveness | < 200ms |

### The base-path trap (read before your first deploy)

Project pages live at `https://user.github.io/repo/` — a **subdirectory**. Any asset referenced as `/css/style.css` (leading slash) 404s there: the classic "blank page on Pages, perfect on localhost". Use document-relative paths (`css/style.css`) — every project in this series already does.

## 11.3 — The Implementation

### Step 1 — The accessibility gauntlet (fix at the source)

```css
/* sproutbox/css/style.css - the a11y essentials */
:focus-visible {
  outline: 3px solid var(--color-brand-500);
  outline-offset: 2px;
}

/* Keyboard users deserve to skip the navbar */
.skip-link {
  position: absolute;
  inset-inline-start: var(--space-4);
  inset-block-start: calc(-1 * 100%);
  background: var(--color-paper);
  padding: var(--space-2) var(--space-4);
  z-index: 100;
}
.skip-link:focus { inset-block-start: var(--space-2); }  /* slides in on focus */
```

**`sproutbox/index.html`** — head and landmarks finalized

```html
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SproutBox — Plant-powered meals, delivered weekly</title>
  <!-- SEO kit: unique per page, honest, ~50-60 chars -->
  <meta name="description" content="Chef-designed vegetarian meal
    boxes with seasonal produce, delivered weekly across the city.
    Pick a plan, skip a week, cancel anytime.">
  <link rel="canonical" href="https://YOUR-USERNAME.github.io/sproutbox/">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <meta property="og:title" content="SproutBox — Plant-powered meals">
  <meta property="og:description" content="Seasonal vegetarian meal
    boxes, delivered weekly. Sample site built for learning.">
  <meta property="og:image" content="img/og-card.png">
  <meta property="og:type" content="website">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="navbar">
    <span class="navbar__brand">SproutBox</span>
    <nav class="navbar__nav" aria-label="Main">
      <a href="#how">How it works</a><a href="#">Meals</a><a href="#">Pricing</a>
    </nav>
    <span class="navbar__actions"><button class="btn btn--primary">Start now</button></span>
  </header>
  <main id="main">
    <!-- hero / features / steps / reviews / pricing bands (Parts 8-10) -->
  </main>
  <footer class="site-footer">
    <p><small>© 2026 SproutBox — sample site built for learning.</small></p>
  </footer>
  <script src="js/script.js" defer></script>
  <!-- Why: defer = the page never waits on JavaScript -->
</body>
```

### Step 2 — The tiny script (menu toggle + theme toggle, ~30 lines)

**`sproutbox/js/script.js`**

```js
// SproutBox behavior - the only JS the site needs.
// Rule: enhancement only. The site is fully readable with JS disabled.
(() => {
  "use strict";

  // 1. Mobile menu toggle (progressive enhancement on a <details> pattern)
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-menu]");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const open = nav.toggleAttribute("hidden");
      menuBtn.setAttribute("aria-expanded", String(!open));
    });
  }

  // 2. Manual theme toggle: writes data-theme; tokens.css does the rest
  const themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    const root = document.documentElement;
    const stored = localStorage.getItem("theme");   // sample feature: remember choice
    if (stored) root.dataset.theme = stored;
    themeBtn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      localStorage.setItem("theme", next);
    });
  }
})();
```

### Step 3 — git + GitHub Actions + Pages

```bash
cd sproutbox
git init
git add -A
git commit -m "SproutBox: complete build - hero, features, tokens, a11y pass"
git branch -M main
# Create the repo on github.com as YOUR-USERNAME/sproutbox, then:
git remote add origin https://github.com/YOUR-USERNAME/sproutbox.git
git push -u origin main
```

**`.github/workflows/deploy.yml`** (inside the sproutbox repo)

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:            # allow a manual button press

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - name: Build (static site: stage files into dist/)
        run: |
          mkdir -p dist
          cp -r index.html css js img favicon.svg dist/
      - name: SPA-style fallback (deep links survive refresh)
        run: cp dist/index.html dist/404.html
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Then: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## 11.4 — The Verification

| # | Check | How | Expected |
|---|-------|-----|----------|
| 1 | Keyboard pass | Unplug the mouse mentally; Tab everything | Every control reachable + visible focus; skip link works |
| 2 | Screen reader pass | OS reader, 60 seconds | Landmarks named, images described, buttons announced |
| 3 | Contrast | Token-level check, both themes | ≥ 4.5:1 body, ≥ 3:1 large text & UI borders |
| 4 | Reduced motion | OS setting on | Nothing animates; all function intact |
| 5 | Device sweep | 375 / 768 / 1024 / 1440 | No horizontal scroll at any width |
| 6 | Lighthouse (mobile) | DevTools → Lighthouse | ≥ 90 all categories; CLS < 0.1 |
| 7 | SEO head | Paste URL into a chat app | Preview card renders (og:title/description/image) |
| 8 | Deploy | Push → Actions tab | Workflow green; Pages URL loads over HTTPS |
| 9 | Deep links | Refresh a nested route/anchor | Works; `404.html` fallback catches stale paths |
| 10 | Live DOM | `curl` the Pages URL | Real HTML text in the response (crawlers see everything) |

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Blank page on Pages | Absolute `/asset` paths under `/repo/` | Document-relative paths; check Network panel 404s |
| Workflow fails at build | Path or YAML indentation | YAML is whitespace-sensitive; paths are case-sensitive |
| Lighthouse images flag | Missing dimensions or lazy-eager mixup | width/height everywhere; lazy only below fold |
| Menu toggle dead | JS 404 (wrong path) or `defer` omitted | Check Network panel; keep `defer` |
| Dark toggle not persisting | localStorage blocked (private mode) | Graceful by design — the media query still works |

**Deep Dive & Reference**

- **Performance moves, ranked by ROI:** sized modern-format images (srcset/webp/avif) → reserved space (CLS) → one preloaded font or a system stack → deferred JS → one stylesheet with layers.
- **SEO beyond the head:** one `h1`, semantic outline, descriptive URLs, honest link text, and a generated `sitemap.xml` when you have multiple pages. Static HTML is the *robust* crawler strategy — the full page is in the first response.
- **Accessibility beyond the gauntlet:** `prefers-reduced-motion` (done in Part 9), 200%-zoom survival, `aria-live` regions for dynamic updates, and captions for any video you add later.
- **Where next:** the companion books' Chapter 14 owns maintenance habits — small commits, Lighthouse on meaningful changes, a monthly checklist run. Ship it, then keep it alive.

---

*Navigation:* ◀ [Part 10 — Components, BEM and Architecture](part-10-components-bem-architecture.md) · ◀◀ [Back to Part 0](part-00-introduction.md) · [Series index](../README.md) · **Series complete — go build something.**
