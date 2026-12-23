# Part 8 — Responsive Design: Mobile-First Done Properly

> **Status: Completed [Parts 0–7] | Active: [Part 8] | Next: [Part 9]**
>
> **Series:** *From Hello to Shipped* · **Project:** `sproutbox/` begins — hero + features bands · **Time:** ~90 minutes

---

## 8.1 — The Target

The SproutBox capstone starts: a mobile-first hero and features band with fluid typography (`clamp()`), `dvh` sizing, two additive `min-width` queries, and responsive images (`srcset` + `sizes`) that reserve their space. "Done" looks like: a device sweep at 375 / 768 / 1024 / 1440px with **no horizontal scrollbar at any width** and the column counts you predicted.

## 8.2 — The Concept

### Mobile-first = strategy + mechanics

**What.** (1) *Strategy:* design the phone layout first — constraint forces content decisions. (2) *Mechanics:* base styles serve small screens; `@media (min-width: …)` queries **add** complexity as space appears.

**Why it matters.** Most traffic is a phone; search indexes the mobile render; and additive queries keep stylesheets comprehensible. Desktop-first `max-width` queries *undo* rules — three such queries and nobody remembers which wins.

**Analogy.** Packing a carry-on: start with the essentials (base), add layers as baggage allowance grows (queries). Unpacking suitcases (desktop-first) means deciding what to throw away at every size.

### The standard breakpoint set (content-driven, not device-driven)

| Query | Adds |
|-------|------|
| *(base)* | one column, stacked bands, full-width media |
| `min-width: 40rem` | two-column pairs, side-by-side cards |
| `min-width: 64rem` | full nav, hero two-column, three-up galleries |
| `min-width: 80rem` | wider measure, larger type |

In **rem**, so breakpoints respect the reader's font-size setting. Add a breakpoint when the layout demands it — not when a phone ships.

### Fluid type and the mobile viewport traps

`clamp(min, preferred, max)` gives headlines a floor and a ceiling with smooth scaling between — `--text-4: clamp(2rem, 1.6rem + 2vw, 3.25rem)`. For full-height sections, `100vh` lies on mobile (the URL bar retracts); `100dvh` tells the truth. And the absolute rule: **nothing scrolls sideways**.

## 8.3 — The Implementation

### Step 1 — The capstone skeleton + content first

**`sproutbox/content.md`** (write copy *before* code — the professional order)

```text
# SproutBox — content sheet (sample copy, invented for this course)

HERO
  Headline: Good food, no thinking.
  Sub: Chef-designed vegetarian meal boxes. Seasonal produce,
       delivered weekly. Skip a week or cancel anytime.
  CTAs: [Start now] [See this week's menu]
  Image: fresh meal boxes packed with seasonal vegetables

FEATURES (#how) — three cards
  1. Pick a plan     — Two, four, or six meals a week.
  2. We cook, you relax — Chefs design; produce arrives fresh.
  3. Skip anytime    — Pause in one tap. No lock-in, no calls.
```

**`sproutbox/index.html`** (skeleton for this part)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SproutBox — Plant-powered meals, delivered weekly</title>
  <link rel="stylesheet" href="css/reset.css">
  <link rel="stylesheet" href="css/tokens.css">
  <!-- Why: tokens before style - Part 9 fills tokens.css in. -->
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <header class="site-header">
    <span class="brand">SproutBox</span>
    <nav aria-label="Main">
      <a href="#how">How it works</a><a href="#">Meals</a><a href="#">Pricing</a>
    </nav>
  </header>

  <main>
    <section class="hero">
      <div class="copy">
        <h1>Good food, no thinking.</h1>
        <p>Chef-designed vegetarian meal boxes. Seasonal produce,
           delivered weekly. Skip a week or cancel anytime.</p>
        <div class="hero-actions">
          <button class="btn primary">Start now</button>
          <button class="btn ghost">See this week's menu</button>
        </div>
      </div>
      <div class="media">
        <img src="img/hero-800.webp"
             srcset="img/hero-400.webp 400w,
                     img/hero-800.webp 800w,
                     img/hero-1600.webp 1600w"
             sizes="(min-width: 64rem) 720px, 100vw"
             alt="Fresh meal boxes packed with seasonal vegetables"
             width="800" height="533"
             decoding="async">
        <!-- Why: srcset+sizes let the browser pick the cheapest sharp
             file; width/height reserve the box (no layout shift). -->
      </div>
    </section>

    <section class="features" id="how">
      <h2>How SproutBox works</h2>
      <ul class="feature-grid">
        <li class="card"><h3>Pick a plan</h3><p>Two, four, or six meals a week.</p></li>
        <li class="card"><h3>We cook, you relax</h3><p>Chefs design; produce arrives fresh.</p></li>
        <li class="card"><h3>Skip anytime</h3><p>Pause in one tap. No lock-in.</p></li>
      </ul>
    </section>
  </main>
</body>
</html>
```

### Step 2 — Fluid base + two additive queries

**`sproutbox/css/style.css`**

```css
/* ---- Base: phones first, no media query in sight ---------------- */
.hero {
  min-height: 100dvh;              /* dvh, not vh - mobile URL bar (Ch. 9.4) */
  display: grid;
  align-content: center;
  gap: var(--space-5, 1.5rem);
  padding-block: clamp(2.5rem, 2rem + 2.5vw, 4rem);
  width: min(100% - 3rem, 64rem);  /* the container pattern */
  margin-inline: auto;
}

.hero h1 {
  font-size: clamp(2rem, 1.6rem + 2vw, 3.25rem);
  line-height: 1.1;
  text-wrap: balance;              /* no one-word orphan last lines */
}

.hero p { font-size: clamp(1rem, 0.93rem + 0.3vw, 1.0625rem); }

.hero .media img {
  width: 100%;
  height: auto;
  max-height: 32rem;
  object-fit: cover;               /* crop, never squash */
  border-radius: 1.25rem;
}

.feature-grid {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 1.5rem;
}

.features {
  width: min(100% - 3rem, 64rem);
  margin-inline: auto;
  padding-block: 2rem;
}

/* ---- Additive query 1: pairs get side-by-side from 40rem -------- */
@media (min-width: 40rem) {
  .feature-grid { grid-template-columns: repeat(2, 1fr); }
}

/* ---- Additive query 2: full layout from 64rem ------------------- */
@media (min-width: 64rem) {
  .hero {
    grid-template-areas: "copy media";
    grid-template-columns: 1.1fr 1fr;
    align-items: center;
  }
  .hero .copy  { grid-area: copy; }
  .hero .media { grid-area: media; }
  .feature-grid { grid-template-columns: repeat(3, 1fr); gap: 2rem; }
}
```

### Step 3 — Responsive images with reserved space

The `srcset`/`sizes` pair is already in the hero markup above. Two rules to enforce: **`loading="lazy"` goes on below-the-fold images only** (the hero must load eagerly — it *is* the LCP); and **every image carries `width`/`height`** so its box is reserved before the bytes arrive.

## 8.4 — The Verification

1. **Device sweep** (DevTools device toolbar): 375px → one column, hero stacked, **no horizontal scrollbar**; 768px → features 2-up; 1024px → hero two-column (copy left, image right), features 3-up; 1440px → same, measure capped.
2. **Fluid type:** drag the viewport width slowly — the headline glides between 2rem and 3.25rem, never below/above.
3. **dvh check:** in a real phone (or emulation with a simulated URL bar), the hero's CTA stays visible with the bar retracted.
4. **Network panel:** throttle to Fast 3G, reload — the browser fetches a smaller `hero-400.webp` on narrow viewports.
5. **Layout shift:** images render without the text below jumping (reserved boxes).

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Sideways scrollbar at 375px | Fixed width or long string | `min(100% - 3rem, …)` everywhere; `overflow-wrap: break-word` (reset) |
| Hero taller than screen | `100vh` mobile bug | `min-height: 100dvh` |
| Huge blurry image on phone | `sizes` missing → browser guesses | Keep `sizes` honest about the slot width |
| Text jumps when image lands | No reserved box | `width`/`height` attributes (or CSS `aspect-ratio`) |
| Queries fight each other | Desktop-first `max-width` habits | Only `min-width`, only additive |

**Deep Dive & Reference**

- **`<picture>` for art direction:** genuinely different crops per layout (`<source media="…">`), not just sizes.
- **Container queries:** `container-type: inline-size` on an ancestor + `@container (min-width: 26rem)` lets a *card* adapt to its own slot — the same card can be wide in main and narrow in a sidebar on the *same* viewport.
- **svh vs lvh vs dvh:** smallest / largest / dynamic viewport heights; `svh` for must-see content, `dvh` as the general default.
- **Fluid spacing:** the same clamp() recipe drives section rhythm (`--space-6` in the token file, Part 9).

---

*Navigation:* ◀ [Part 7 — CSS Grid](part-07-css-grid.md) · ▶ **Next:** [Part 9 — Tokens, Typography and Motion](part-09-tokens-typography-motion.md) · [Series index](../README.md)
