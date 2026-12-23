# Part 4 — The Box Model, Sizing and the Modern Reset

> **Status: Completed [Parts 0–3] | Active: [Part 4] | Next: [Part 5]**
>
> **Series:** *From Hello to Shipped* · **Project:** `layout-lab/box-model.html` + `.container` pattern · **Time:** ~60 minutes

---

## 4.1 — The Target

Box-model fluency: you can predict the rendered width of any box on paper, margin collapse holds no surprises, and the modern reset plus `.container` pattern are in your stylesheet muscle memory. "Done" looks like: `layout-lab/box-model.html` where three labeled boxes render at exactly the widths you predicted, and DevTools' box diagram agrees with your arithmetic.

## 4.2 — The Concept

### The four layers (the gift wrapping)

**What.** Every element renders as a box with four layers, inside → outside: **content** (the payload; sized by `width`/`height`), **padding** (inside space, painted with the element's background), **border** (the visible edge), **margin** (transparent space outside, pushing neighbors away).

**Why it matters.** Cramped button → padding. Stuck cards → margin. Mysterious extra width → box-sizing. Nearly every spacing bug is a layer misdiagnosis.

**When padding vs margin.** Padding is *part of the component* (click targets, hover area, background). Margin is *between components* (layout rhythm). Designer says "the card feels tight" → padding; "the cards touch" → margin.

### box-sizing: the switch that ends arithmetic

Default `content-box`: `width` sizes content only, so `200px` + `20px` padding + `2px` border renders **244px**. `border-box`: `width` is the visible box; padding and border eat inward. One reset declaration removes a whole class of layout bugs.

### Margin collapse (the famous trap)

Two vertical margins touching (sibling bottom + next sibling top) render as **one gap — the larger**, not the sum. Collapse also reaches *through* parents with no padding/border. You do not fight it: you design so it never matters — reset margins to 0, use `gap` on flex/grid parents, keep margins one-directional.

## 4.3 — The Implementation

### Step 1 — The modern reset (this goes in every stylesheet from now on)

**`layout-lab/css/reset.css`**

```css
/* The modern reset: predictable boxes, sane defaults, zero surprises. */
*,
*::before,
*::after {
  box-sizing: border-box;   /* width = the visible box; no arithmetic bugs */
}

* {
  margin: 0;                /* space becomes a decision, never an accident */
}

html {
  -webkit-text-size-adjust: 100%;  /* stop iOS inflating text on rotation */
}

body {
  min-height: 100dvh;       /* real mobile viewport height (Part 8 explains) */
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

img, picture, video, canvas, svg {
  display: block;           /* kills inline-image baseline gaps */
  max-width: 100%;          /* media can never overflow its container */
}

input, button, textarea, select {
  font: inherit;            /* form controls finally match the page font */
}

p, h1, h2, h3, h4, h5, h6 {
  overflow-wrap: break-word;/* long URLs wrap instead of shattering layout */
}
```

Link it **before** your stylesheet in every project page: `<link rel="stylesheet" href="css/reset.css">` then `<link rel="stylesheet" href="css/style.css">`.

### Step 2 — The autopsy page

**`layout-lab/box-model.html`** (body content)

```html
<main class="lab">
  <h1>Box model autopsy</h1>
  <div class="box box-a">A: content-box, 200px wide</div>
  <div class="box box-b">B: border-box, 200px wide</div>
  <div class="box box-c">C: border-box + margins</div>
  <div class="container">
    <p>I live in the .container pattern — fluid, capped, centered.</p>
  </div>
</main>
```

**`layout-lab/css/box.css`**

```css
/* Each subject gets a distinct background so widths are visible. */
.box {
  padding: 20px;
  border: 2px solid #15857a;
  margin-block-end: 1rem;
}

.box-a {
  /* content-box by default: 200 + 40 padding + 4 border = 244px */
  width: 200px;
  background: #e4f1ef;
}

.box-b {
  box-sizing: border-box;   /* the only change: 200px is the whole box */
  width: 200px;
  border-color: #ff6a3b;
  background: #fdede4;
}

.box-c {
  box-sizing: border-box;
  width: 200px;
  border-color: #b98a1e;
  background: #faefd6;
  margin-inline: 30px;      /* footprint: 200 + 60 = 260px */
}

/* The one layout pattern every page needs (from Chapter 5.4). */
.container {
  width: min(100% - 3rem, 64rem);  /* fluid + capped, no media query */
  margin-inline: auto;
  background: #f0ede5;
  padding: 1rem;
}
```

### Step 3 — Collapse, demonstrated once

Add two paragraphs to the page and style `.gap-top { margin-top: 16px } .gap-bottom { margin-bottom: 32px }`: stacking bottom-then-top renders **32px** between them, not 48px. Confirm in DevTools, then delete the demo.

## 4.4 — The Verification

| # | Check | Expected |
|---|-------|----------|
| 1 | Box A rendered width | **244px** (DevTools box diagram: content 200, padding 20, border 2) |
| 2 | Box B rendered width | **200px** (content 156) |
| 3 | Box C outer footprint | **260px** (200 + 2×30 margin) |
| 4 | Container behavior | Narrow window: fills minus 1.5rem gutters; wide window: capped at 64rem, centered |
| 5 | Collapse demo | One 32px gap; then deleted |

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Box A measures 200px | Reset applied — you built B twice | Re-check which subject has border-box |
| Content spills out of B | Border-box content = 156px — long text wraps correctly | Not a bug; resize text or widen the box |
| Image overflow remains | `max-width: 100%` missing | The reset block above must actually be linked |
| Container touches edges | `100% - 3rem` mis-typed (note the spaces around the minus) | `width: min(100% - 3rem, 64rem)` needs the spaces |

**Deep Dive & Reference**

| Need | Use | Why |
|------|-----|-----|
| Logical spacing (RTL-safe) | `margin-inline`, `padding-block` | Correct for right-to-left languages |
| Fluid + capped | `width: min(100% - 3rem, Xrem)` | Two constraints, one declaration |
| Fluid with floor *and* cap | `clamp(min, preferred, max)` | Part 8's fluid type |
| Fixed heights on text | **never** — `min-height` instead | Text length is not knowable |
| Borders as decoration | `border-radius`, `box-shadow` | Two-layer soft shadow recipe in Part 9's tokens |
| Overflow | `auto`/`clip` deliberately | `hidden` silently eats buttons; `visible` spills |

---

*Navigation:* ◀ [Part 3 — CSS Fundamentals](part-03-css-fundamentals.md) · ▶ **Next:** [Part 5 — Flow, Display and Positioning](part-05-flow-positioning.md) · [Series index](../README.md)
