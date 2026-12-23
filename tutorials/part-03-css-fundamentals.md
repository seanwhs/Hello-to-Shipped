# Part 3 — CSS Fundamentals: Selectors, the Cascade, Units and Colors

> **Status: Completed [Parts 0–2] | Active: [Part 3] | Next: [Part 4]**
>
> **Series:** *From Hello to Shipped* · **Project:** `devbyte-blog/` (styled) · **Time:** ~75 minutes

---

## 3.1 — The Target

The DevByte blog styled with its first real stylesheet: readable typography, branded colors, styled nav and cards — and, crucially, *you* can explain why every rule wins. "Done" looks like: a styled post page where every rule's specificity is predictable, and a `:root` block with your first four design tokens.

## 3.2 — The Concept

### The rule, and the three ways in

A CSS rule is `selector { property: value; }`. CSS reaches HTML three ways — **inline** (`style="…"`: surgical, unrepeatable), **embedded** (`<style>`: page-local), **external** (`<link rel="stylesheet">`: cached and shared — the professional default, and the only method this series uses).

### The cascade: who wins when rules compete

**What.** The algorithm that resolves competing declarations: (1) origin & importance, (2) **specificity** — the tuple *(ids, classes/pseudo-classes/attributes, types)* compared left to right, (3) source order — later wins ties.

**Why it matters.** "My rule is ignored" is almost always specificity, not a bug. Reading the tuple turns debugging into arithmetic.

**Analogy.** A sorted tournament: `!important` players never lose; among normal players, the *most specific* claim wins; equal claims go to whoever spoke last.

| Selector | Tuple | Read it as |
|----------|-------|-----------|
| `p` | (0,0,1) | one type |
| `.card` | (0,1,0) | one class |
| `.card:hover` | (0,2,0) | class + pseudo-class |
| `#main` | (1,0,0) | one id |
| `.post .card p` | (0,2,1) | two classes, one type |

### Units: choose by what should drive the size

`rem` (relative to root font size — text and spacing), `px` (hairlines, shadows), `%` (fluid against parent), `em` (relative to the element's own font size — component padding), `vw/vh` (viewport — Part 8). Colors: `#15857a` hex for tokens, `hsl(171 72% 31%)` when you want to *think* in hue/lightness.

## 3.3 — The Implementation

### Step 1 — The first real stylesheet

**`devbyte-blog/css/style.css`**

```css
/* ================================================================
   DevByte — first stylesheet
   Conventions: class selectors named for what things ARE,
   rem for text and spacing, tokens introduced at the bottom.
   ================================================================ */

/* --- Typography: set once on body, inheritance does the rest --- */
body {
  font-family: system-ui, sans-serif;  /* Why: instant, native, legible */
  font-size: 1rem;                     /* Why: respects reader settings */
  line-height: 1.6;                    /* Why: 1.5-1.7 for body text */
  color: #1e2b28;
  background: #fdfbf7;
}

/* --- Headings: hierarchy through size and color, nothing else --- */
h1, h2, h3 {
  line-height: 1.2;        /* Why: big text breathes less than body text */
  color: #15857a;          /* Why: one brand color, used consistently */
  margin-top: 2em;         /* Why: em - scales with THIS element's size */
}

h1 { font-size: 2rem; }
h2 { font-size: 1.5rem; }

/* --- The nav: it is a list; we are just changing what lists look like --- */
.site-header nav ul {
  list-style: none;        /* Why: bullets off; the MEANING stays a list */
  display: flex;           /* Why: preview of Part 6; links in a row */
  gap: 1.25rem;            /* Why: clean spacing, no margin collapse */
  padding: 0;
}

.site-header nav a {
  text-decoration: none;
  color: #1e2b28;
}

.site-header nav a[aria-current="page"] {
  color: #15857a;          /* Why: attribute selector - targets the
                               current-page link without new classes */
  font-weight: 700;
}

/* --- The post card --- */
.post {
  max-width: 68ch;         /* Why: the measure - 45-75 chars per line */
  margin-inline: auto;
}

.meta {
  color: #5a6862;          /* Why: secondary text steps down one tone */
  font-size: 0.875rem;
}

figure {
  margin-block: 2rem;
}

figure img {
  width: 100%;             /* Why: fluid - fills the column, never overflows */
  height: auto;            /* Why: preserve the aspect ratio */
  border-radius: 8px;
}

figcaption {
  font-size: 0.8125rem;
  color: #5a6862;
  text-align: center;
  margin-top: 0.5rem;
}

code {
  font-family: ui-monospace, monospace;
  color: #0f6e66;
}
```

### Step 2 — Verify the cascade with a controlled fight

Temporarily append to `style.css`:

```css
/* FIGHT - three rules target the same paragraph. Predict first! */
p         { color: #3e6b8e; }   /* (0,0,1) */
.meta     { color: #b3541e; }   /* (0,1,0) - beats the type */
.post .meta { color: #15857a; } /* (0,2,0) - beats the single class */
```

## 3.4 — The Verification

1. **Styled page**: headings teal, body ink on warm paper, nav horizontal without bullets, image rounded and fluid. Unstyled = check the `<link>` path and the Network panel (a 404 there explains everything).
2. **The fight**: the `.meta` paragraph is **teal** — because (0,2,0) beats (0,1,0) beats (0,0,1). Delete the three fight rules after confirming.
3. **DevTools scoreboard**: inspect `.meta` → Styles pane → you see all three rules, losers crossed out. Hover a selector to see its specificity.
4. **Zoom**: `Ctrl/Cmd + +` to 150% — text grows (rem), layout holds.

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Rules ignored | Selector never matches | Check spelling; check the element actually has the class |
| Styles crossed out in DevTools | Lost the cascade | Match/beat the winner's tuple — or delete a selector |
| Page still unstyled | CSS 404 | Network panel → check path & case (`Style.css` ≠ `style.css`) |
| em margin explodes | `2em` on a big heading is bigger than on body text | That is correct behavior — use em when tracking the element's own size |

**Deep Dive & Reference**

- **Inheritance:** `color`, `font-family`, `line-height` inherit; `border`, `margin`, `padding`, `background` do not. `inherit`/`initial` keywords override either direction.
- **`:is()` and friends:** `:is(h1, h2, h3) { line-height: 1.2 }` groups selectors with the specificity of its *most specific* argument; `:where()` does the same with **zero** specificity — useful for resets you want easily overridden.
- **The coming token file:** those hard-coded hexes survive one more part; Part 9 moves them into `:root` custom properties and re-themes the site in minutes. What you learned here (contrast, one brand color, secondary tones) is what makes the token file *good*, not just tidy.

---

*Navigation:* ◀ [Part 2 — HTML Fundamentals](part-02-html-fundamentals.md) · ▶ **Next:** [Part 4 — The Box Model](part-04-box-model.md) · [Series index](../README.md)
