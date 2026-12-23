# Part 7 — CSS Grid: Two-Dimensional Layout

> **Status: Completed [Parts 0–6] | Active: [Part 7] | Next: [Part 8]**
>
> **Series:** *From Hello to Shipped* · **Project:** `layout-lab/grid.html` (page map + zero-query gallery) · **Time:** ~75 minutes

---

## 7.1 — The Target

Two deliverables in `layout-lab/grid.html`: the **named-area page map** (header / sidebar / main / aside / footer) that re-routes to a single column on mobile with one media query and zero HTML changes, and the **zero-query gallery** (`auto-fit` + `minmax`) whose column count is decided by track sizing, not breakpoints. Bonus: subgrid-aligned card internals.

## 7.2 — The Concept

### Tracks, lines, and named areas

**What.** Grid lays out two dimensions at once. The container declares **tracks** (`grid-template-columns/rows`); children are placed by numbered **grid lines**, by **span**, or — the flagship — by **named areas** drawn as ASCII art in `grid-template-areas`.

**Why it matters.** A page layout described as a map is *readable in one glance*, reviewable in a pull request, and rearrangeable without touching the DOM. That last property — same HTML, different map per context — is exactly what "responsive" wants.

**Analogy.** Flexbox arranges furniture in a row; grid is the floor plan: here is the hallway, here are the rooms, this wall moves on weekends.

**Units.** `fr` is a *fraction of leftover space* after fixed tracks are served — the native unit of layout intent. `1fr 2fr` = one-third/two-thirds of what remains. `gap` works in both dimensions and never collapses.

### auto-fit + minmax: the query-free gallery

`repeat(auto-fit, minmax(16rem, 1fr))`: *as many columns as fit, each never narrower than 16rem, sharing space equally*. `auto-fit` collapses empty tracks (items stretch to fill); `auto-fill` keeps them (alignment across rows). This is Part 8's responsive philosophy in one line: components respond to their own available space.

## 7.3 — The Implementation

### Step 1 — The page map

**`layout-lab/grid.html`** (body)

```html
<div class="page">
  <header class="site-header">Header</header>
  <nav class="sidebar" aria-label="Section">Sidebar</nav>
  <main class="main">Main content</main>
  <aside class="aside">Aside</aside>
  <footer class="site-footer">Footer</footer>
</div>
```

**`layout-lab/css/grid.css`**

```css
/* The desktop map: one declaration describes the whole page. */
.page {
  display: grid;
  min-height: 100dvh;
  grid-template-areas:
    "header header header"
    "sidebar main  aside"
    "footer footer footer";
  grid-template-columns: 16rem 1fr 14rem;
  grid-template-rows: auto 1fr auto;
  gap: 1.5rem;
  padding: 1.5rem;
}

.page > .site-header { grid-area: header; }
.page > .sidebar     { grid-area: sidebar; }
.page > .main        { grid-area: main; }
.page > .aside       { grid-area: aside; }
.page > .site-footer { grid-area: footer; }

/* Cosmetic: make the regions visible (delete in production). */
.page > * { background: #f0ede5; border-radius: 12px; padding: 1rem; }
.page > .site-header, .page > .site-footer { background: #e4f1ef; }

/* Mobile: same DOM, a different map - the responsive payoff. */
@media (max-width: 47.99rem) {
  .page {
    grid-template-areas:
      "header"
      "main"
      "aside"
      "footer";
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto auto;
  }
}
```

### Step 2 — The zero-query gallery

Append to `grid.html`:

```html
<section class="dash">
  <article class="card"><h2>Card one</h2><p>Body text.</p><footer>Footer</footer></article>
  <article class="card"><h2>Card two</h2><p>Much longer body text so the
    internals must stay aligned across ragged content.</p><footer>Footer</footer></article>
  <article class="card"><h2>Card three</h2><p>Body.</p><footer>Footer</footer></article>
  <article class="card"><h2>Card four</h2><p>Body.</p><footer>Footer</footer></article>
</section>
```

```css
.dash {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1.5rem;
  margin-block-start: 2rem;
}

/* Subgrid: every card adopts the parent's row tracks, so the
   title / body / footer rows align across the whole row. */
.dash .card {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: span 3;          /* title | body | footer each get a row */
  align-content: start;
  background: #e4f1ef;
  padding: 1.25rem;
  border-radius: 12px;
}

.dash .card footer { color: #5a6862; margin-block-start: auto; } /* pin footers low */
```

### Step 3 — auto-fill, observed once

Temporarily swap `auto-fit` → `auto-fill`, add a lone fifth card, compare, swap back. Write down the difference: auto-fill keeps empty tracks (the orphan card stays track-width); auto-fit collapses them (it stretches).

## 7.4 — The Verification

| # | Check | Expected |
|---|-------|----------|
| 1 | Desktop map | header spans the top, sidebar/main/aside across the middle (main widest), footer spans the bottom |
| 2 | Mobile re-route | at 375px: header → main → aside → footer, single column, **HTML untouched** |
| 3 | Gallery columns | 375px → 1; 768px → 2; 1024px → 3; 1440px → 5 (±1 by your rem base) — with **no media queries** |
| 4 | Subgrid | Card two's long body pushes *its* rows, but every card's footer still aligns |
| 5 | DevTools | Inspect `.page` → Layout panel shows numbered grid lines and area overlays |

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Areas parse error | Row strings differ in column count | Every quoted string must have exactly N names for N columns |
| Regions stacked but not mapped | `grid-area` names missing/mismatched | Names must match the map exactly (case-sensitive) |
| Gallery stays 1 column | `minmax(16rem, 1fr)` typo'd | The pattern is exact: `repeat(auto-fit, minmax(16rem, 1fr))` |
| subgrid ignored | Browser support / `span` missing | Both `grid-template-rows: subgrid` AND `grid-row: span 3` are required |

**Deep Dive & Reference**

- **Line numbers, for surgical placement:** `grid-column: 1 / 3` (start at line 1, end at line 3), `span 2`, and `grid-column: 1 / -1` (full width). Areas are usually cleaner for pages; lines for widgets.
- **`place-items: center`** = `align-items: center` + `justify-items: center` — grid's perfect-centering one-liner.
- **`grid-auto-flow: dense`** backfills gaps left by spanning items — the masonry-ish trick.
- **When grid vs flex (the interview answer):** two dimensions at once or page regions → grid; one-dimensional distribution → flexbox; always nested together in real pages.

---

*Navigation:* ◀ [Part 6 — Flexbox](part-06-flexbox.md) · ▶ **Next:** [Part 8 — Responsive Design](part-08-responsive.md) · [Series index](../README.md)
