# Part 6 — Flexbox: One-Dimensional Layout

> **Status: Completed [Parts 0–5] | Active: [Part 6] | Next: [Part 7]**
>
> **Series:** *From Hello to Shipped* · **Project:** `layout-lab/flex.html` (five recipes) · **Time:** ~75 minutes

---

## 6.1 — The Target

The five canonical flexbox recipes built from understanding, not copying: navbar, media object, perfect centering, wrapping actions, and a self-wrapping card row — plus the three-question debugging method that fixes broken flex layouts in under a minute.

## 6.2 — The Concept

### The axes model (think directions, not left/right)

**What.** `display: flex` on a parent turns its children into **flex items** arranged along a **main axis**, aligned across a **cross axis**.

**Why it matters.** Every flexbox property is defined against those axes. `flex-direction: row` (default) points the main axis rightward; `column` points it down — and **swaps what `justify-content` and `align-items` physically do**. The one-time mental investment here is what makes flexbox a system instead of a keyword soup.

**Analogy.** A bowling lane (flexbox) versus city blocks (grid, Part 7). The lane is one dimension: pins line up, spacing along the lane is `justify-content`, how tall they stand is `align-items`. Turn the lane vertical (`column`) and the same dials now operate on the same axes — pointing differently.

### The vocabulary, mapped to the axes

| Property | Axis | Applies to | What it does |
|----------|------|------------|--------------|
| `flex-direction` | — | container | which way the main axis points |
| `flex-wrap` | main | container | allow a second line |
| `justify-content` | main | container | distribute leftover space |
| `gap` | both | container | fixed, collapse-proof spacing |
| `align-items` | cross | container | default cross alignment |
| `align-self` | cross | item | opt out of the default |
| `align-content` | cross lines | container | distribute multiple lines |
| `flex` (grow/shrink/basis) | main | item | how items claim/give up space |
| `order` | main | item | visual reordering (accessibility-safe DOM stays logical) |

**The item shorthand:** `flex: <grow> <shrink> <basis>`. Two idioms: `flex: 1` ("fill what's left") and `flex: none` ("content-sized; never squish me").

## 6.3 — The Implementation

### Step 1 — Five recipes, one file

**`layout-lab/flex.html`** (body)

```html
<main class="lab">
  <h1>Flexbox recipes</h1>

  <!-- 1. Navbar: brand left, links absorb the middle, actions right -->
  <header class="navbar">
    <span class="brand">SproutBox</span>
    <nav aria-label="Main"><a href="#">How it works</a><a href="#">Meals</a><a href="#">Pricing</a></nav>
    <span class="actions"><button class="btn">Start now</button></span>
  </header>

  <!-- 2. Media object -->
  <div class="media">
    <div class="avatar">SW</div>
    <div class="body">
      <strong>Sean Wong</strong>
      <p>The flexbox axes swap with flex-direction - internalize that
         and the keywords stop being mysterious.</p>
    </div>
  </div>

  <!-- 3. Perfect centering (viewport demo) -->
  <div class="center-stage"><p>Dead center</p></div>

  <!-- 4. Wrapping actions -->
  <div class="actions-row">
    <button class="btn">Skip a week</button>
    <button class="btn">Swap meals</button>
    <button class="btn ghost">Pause plan</button>
  </div>

  <!-- 5. Self-wrapping cards -->
  <div class="cards">
    <article class="card">Card one</article>
    <article class="card">Card two</article>
    <article class="card">Card three</article>
  </div>
</main>
```

**`layout-lab/css/flex.css`**

```css
/* 1. Navbar ---------------------------------------------------------- */
.navbar {
  display: flex;
  align-items: center;
  gap: 1.5rem;                 /* why gap: no collapse, no edge doubling */
  padding: 1rem;
  background: #fdfbf7;
  border-block-end: 1px solid #d5d0c8;
}
.navbar .brand   { flex: none; font-weight: 700; }
.navbar nav      { flex: 1; }                 /* absorb middle space */
.navbar .actions { flex: none; margin-inline-start: auto; }

/* 2. Media object ---------------------------------------------------- */
.media {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
}
.media .avatar {
  flex: none;
  width: 3rem; height: 3rem;
  border-radius: 50%;
  background: #e4f1ef; color: #15857a;
  display: grid; place-items: center;   /* why grid here: one-liner centering */
}
.media .body { flex: 1; min-width: 0; }   /* why min-width: 0: allow shrink
                                             around long content (the rescue) */

/* 3. Perfect centering ----------------------------------------------- */
.center-stage {
  display: flex;
  align-items: center;        /* cross axis */
  justify-content: center;    /* main axis */
  min-height: 16rem;
  background: #f0ede5;
  border-radius: 12px;
}

/* 4. Wrapping actions ------------------------------------------------- */
.actions-row {
  display: flex;
  flex-wrap: wrap;            /* allow a second line on narrow screens */
  gap: 0.75rem;
  justify-content: flex-end;
  margin-block: 1rem;
}

/* 5. Self-wrapping cards ---------------------------------------------- */
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}
.cards .card {
  flex: 1 1 18rem;            /* basis 18rem = wrap point, not a breakpoint */
  background: #e4f1ef;
  padding: 1.5rem;
  border-radius: 12px;
}
```

### Step 2 — The debugging drill (fix a broken row)

**`layout-lab/css/flex-debug.css`** — link it on a copy of the page:

```css
.toolbar {
  display: flex;
  gap: 1rem;
}

.toolbar .title {
  flex: 1;
  /* BUG 1: a long unbroken URL here blows the row out of the viewport.
     Cure: min-width: 0 (+ overflow-wrap: break-word). */
}

.toolbar .cta {
  flex: none;
  justify-content: center;   /* BUG 2: container property on an item -
                                silently does nothing. If the CTA must
                                center its own content, it must BE a
                                container: add display: flex. */
}
```

## 6.4 — The Verification

1. **Navbar**: brand hard left, links centered region, button hard right — resize the window and nothing collapses.
2. **Media object**: round avatar fixed, text fills the rest; paste a 60-character unbroken string into `.body` — it wraps (thanks to `min-width: 0`), and the avatar never moves.
3. **Centering**: "Dead center" is visually centered both ways; change `flex-direction: column` and confirm the *same* two declarations still center (axes swapped, result identical).
4. **Cards**: at ~375px width you get one column; widen past roughly 38–40rem and cards sit side by side. **No media query exists** — the wrap point came from `flex-basis`.
5. **Debug drill**: after fixes, no horizontal scrollbar at 375px.

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Row overflows with a long string | Item refuses to shrink below content min width | `min-width: 0` on the item |
| Everything squishes into one line | `flex-wrap` missing | Add `flex-wrap: wrap` |
| Gap looks doubled at edges | Using margins for both spacing *and* edges | Prefer `gap`; margins only for edge insets |
| justify-content "broken" in column | It is working — along the *new* main axis | Re-read the axes table, then re-aim the property |

**Deep Dive & Reference**

- **grow math:** leftover space is distributed by grow *ratios*; `2` and `1` means two-thirds/one-third of the surplus, not 2× the width.
- **shrink math:** deficits are taken proportional to basis×shrink; `flex-shrink: 0` on logos/avatars prevents crushed icons.
- **DevTools:** hover the `flex` badge in the Elements panel to see the main-axis arrow; the Layout panel overlays every flex container on the page.
- **Flex vs grid, honestly:** flexbox for one dimension (rows/columns of possibly-unequal items); grid when both dimensions matter or track-based wrapping is wanted. They compose: grid for the page, flex inside components.

---

*Navigation:* ◀ [Part 5 — Flow, Display and Positioning](part-05-flow-positioning.md) · ▶ **Next:** [Part 7 — CSS Grid](part-07-css-grid.md) · [Series index](../README.md)
