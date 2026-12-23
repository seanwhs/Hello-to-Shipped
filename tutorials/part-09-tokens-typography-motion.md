# Part 9 — Design Tokens, Typography and Motion

> **Status: Completed [Parts 0–8] | Active: [Part 9] | Next: [Part 10]**
>
> **Series:** *From Hello to Shipped* · **Project:** `sproutbox/css/tokens.css` + dark mode + motion kit · **Time:** ~75 minutes

---

## 9.1 — The Target

The token file that governs SproutBox completely: every color, size, and duration declared once as a CSS custom property, zero raw hex values left in `style.css`, dark mode in seven re-declarations, and a motion kit that honors `prefers-reduced-motion`. "Done" looks like: toggling your OS theme flips the whole site, and a seasonal re-theme takes under five minutes.

## 9.2 — The Concept

### Tokens: design decisions with names

**What.** Design tokens are named decisions (`--color-brand-500`, `--space-4`, `--text-3`) declared as **CSS custom properties** at `:root` and consumed everywhere via `var()`.

**Why it matters.** Hundreds of one-off values become a small governed vocabulary: consistency stops depending on memory, contrast gets checked once (at the token level), re-theming and dark mode become property re-declarations. A site with tokens is a *system*; without them it is a pile of styles.

**When.** From your second stylesheet onward. The one discipline: components consume `var()` only — a raw hex in `style.css` is a bug in this architecture.

**Analogy.** Levers, not lamps. Without tokens you walk the room adjusting every lamp; with tokens there are three levers on the wall, and the room obeys.

### Motion: transition state changes, animate timelines

**Transitions** animate between two states (hover, focus, open). **Keyframes** run named timelines (load-in, loops). Both are cheap when driven by `transform` and `opacity` (no re-layout — Part 1's pipeline explains why) and expensive when they touch `width`/`height`/`top`/`left`. Durations 100–300ms; `ease-out` for entering; `linear` only for loops. And every motion ships with `prefers-reduced-motion` support — always, no exceptions.

## 9.3 — The Implementation

### Step 1 — The token file, complete

**`sproutbox/css/tokens.css`**

```css
:root {
  /* ---- Color: brand ramp (one hue, stepped lightness) ---- */
  --color-brand-050: hsl(171 72% 96%);
  --color-brand-100: hsl(171 72% 90%);
  --color-brand-300: hsl(171 52% 62%);
  --color-brand-500: hsl(171 72% 31%);   /* primary teal */
  --color-brand-700: hsl(171 74% 22%);

  /* ---- Color: neutrals (warm, one hue from the paper) ---- */
  --color-ink: hsl(165 12% 14%);
  --color-ink-soft: hsl(165 8% 38%);
  --color-line: hsl(165 10% 86%);
  --color-paper: hsl(40 43% 98%);
  --color-surface: hsl(40 33% 95%);

  /* ---- Color: accents ---- */
  --color-accent: hsl(17 100% 62%);      /* orange CTA */
  --color-accent-ink: hsl(17 85% 30%);   /* readable orange for text */

  /* ---- Typography scale (fluid, Chapter 9 recipe) ---- */
  --text-0: clamp(1rem, 0.93rem + 0.3vw, 1.0625rem);
  --text-2: clamp(1.35rem, 1.2rem + 0.7vw, 1.625rem);
  --text-4: clamp(2rem, 1.6rem + 2vw, 3.25rem);

  /* ---- Spacing scale (4px rhythm - nothing between stops) ---- */
  --space-1: 0.25rem;   /*  4px */
  --space-2: 0.5rem;    /*  8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.5rem;    /* 24px */
  --space-6: clamp(2.5rem, 2rem + 2.5vw, 4rem);

  /* ---- Shape, elevation, motion ---- */
  --radius-sm: 0.375rem;
  --radius-md: 0.75rem;
  --radius-lg: 1.25rem;
  --radius-pill: 999px;
  --shadow-1: 0 1px 2px hsl(165 30% 10% / 0.10);
  --shadow-2: 0 4px 16px hsl(165 30% 10% / 0.12);
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-fast: 150ms;
  --dur-slow: 320ms;
}
```

### Step 2 — Tokenize the stylesheet (audit then replace)

```bash
# Find the stragglers (from the sproutbox folder):
grep -nE "#[0-9a-fA-F]{3,8}" css/style.css
# Expected after the audit: no output at all.
```

Replace each hit with its token (`#fdfbf7` → `var(--color-paper)`, `#15857a` → `var(--color-brand-500)`, `24px` → `var(--space-5)`, `12px` → `var(--radius-md)`…). Where a value genuinely has no token, *add the token* — that is the design system growing honestly.

### Step 3 — Dark mode (the payoff) and the motion kit

**Append to `sproutbox/css/tokens.css`**

```css
/* Dark mode: same token names, new values. Components never change. */
@media (prefers-color-scheme: dark) {
  :root {
    --color-paper: hsl(170 18% 8%);
    --color-surface: hsl(170 16% 12%);
    --color-line: hsl(170 12% 24%);
    --color-ink: hsl(40 20% 93%);
    --color-ink-soft: hsl(40 10% 70%);
    --color-brand-500: hsl(171 60% 55%);   /* lighter teal for dark bg */
    --shadow-2: 0 4px 16px hsl(0 0% 0% / 0.5);
  }
}

/* Optional manual override for a toggle button (wired in Part 11): */
:root[data-theme="dark"] { /* the same seven re-declarations */ }
```

**`sproutbox/css/motion.css`**

```css
/* Motion with meaning - tokens everywhere, transform/opacity only. */
.btn {
  transition:
    background-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out),
    box-shadow var(--dur-fast) var(--ease-out);
}
.btn:hover  { transform: translateY(-1px); box-shadow: var(--shadow-2); }
.btn:active { transform: translateY(0);    box-shadow: var(--shadow-1); }

/* Hero load-in with a stagger */
@keyframes rise-in {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
.hero > * { animation: rise-in var(--dur-slow) var(--ease-out) both; }
.hero > *:nth-child(2) { animation-delay: 80ms; }

/* NON-NEGOTIABLE PAIRING: collapse all motion for readers who
   asked their OS to reduce it. */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## 9.4 — The Verification

1. **Token audit:** the grep above returns zero hits — no raw hex in `style.css`.
2. **Dark mode:** OS appearance → dark: paper goes near-black, ink near-white, teal lightens, shadows deepen. **Zero component edits were needed** — that is the proof of architecture.
3. **Contrast:** check pairs once — body ink vs paper and ink-soft vs paper hold ≥ 4.5:1 in *both* themes (a DevTools color picker shows the ratio).
4. **Motion:** hover buttons — 150ms lift; hero rises in with a stagger. Toggle OS "reduce motion": nothing animates, everything still works.
5. **The five-minute re-theme:** copy `tokens.css`, change six values (autumn palette), reload. Time yourself — target under five minutes, zero component files touched.

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Dark mode flips half the site | A raw hex survived the audit | Re-run the grep; tokenize the stragglers |
| Transitions feel laggy | Transitioning layout properties | Only `transform`, `opacity`, `color`, `background`, `shadow` |
| `transition: all` surprises | It animates everything that ever changes | List properties explicitly |
| Reduced motion not working | The block not loaded, or specificity lost | Load `motion.css` last; the `!important` there is sanctioned |
| Fonts flash (FOUT) annoying | Custom font without `font-display: swap` | `swap` shows fallback text immediately; Part 11 budgets fonts |

**Deep Dive & Reference**

- **Typography rules:** 45–75 characters per line (`68ch` default), line-height 1.5–1.7 body / ≈1.15 headings, `text-wrap: balance` on headings, hierarchy through the five-stop scale and weight 400/700 — never through novelty fonts.
- **Web fonts, budgeted:** one family, woff2, subset, `font-display: swap`, `preload` only the primary weight; under ~100KB. System stacks are legitimate forever.
- **Easing, in plain terms:** `ease-out` = fast start, gentle stop (things arriving); `ease-in` = leaving; the token `cubic-bezier(0.22, 1, 0.36, 1)` is a tasteful default; `linear` is for loops.
- **Loops need pauses:** any `infinite` animation must hold still briefly each cycle, or the page vibrates.

---

*Navigation:* ◀ [Part 8 — Responsive Design](part-08-responsive.md) · ▶ **Next:** [Part 10 — Components, BEM and CSS Architecture](part-10-components-bem-architecture.md) · [Series index](../README.md)
