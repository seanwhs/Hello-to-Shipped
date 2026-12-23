# Part 10 — Components, BEM and a CSS Architecture That Scales

> **Status: Completed [Parts 0–9] | Active: [Part 10] | Next: [Part 11]**
>
> **Series:** *From Hello to Shipped* · **Project:** `sprout-ui/` component kit + gallery · **Time:** ~90 minutes

---

## 10.1 — The Target

The `sprout-ui` kit: nine small components with explicit contracts, BEM naming, `@layer` enforcement, and a **gallery page** that shows every component in every state — built and verified *before* the components are used in SproutBox. "Done" looks like: `sprout-ui/index.html` rendering all nine pieces in every state, with zero specificity fights and zero `!important`.

## 10.2 — The Concept

### Components and their contracts

**What.** A component is a self-contained interface piece — structure (HTML), appearance (CSS), and an explicit **contract**: accepted classes, supported states, edge behavior.

**Why it matters.** The contract is what makes a component reusable: "the card that works on the homepage" vs "the card". The contract question to ask before styling anything: *what happens to this component in a container half as wide, with ten times the text?*

**When.** Any style used by two or more pages or two or more places on one page.

### BEM: flat names, flat specificity

`block__element--modifier`. Every class is one level deep, so every selector scores (0,1,0): a flat battlefield where source order and clear names win instead of specificity arms races. Additions this series uses: boolean state classes (`is-loading`, `has-error`) and single-job utility classes (`u-*`) for last-mile tweaks.

**When BEM hurts, listen:** `.card__body__text__link--small` means the block is too big — split it. Can't name it? It may be a utility, not a component.

### @layer: the constitution of the stylesheet

```css
@layer reset, tokens, base, components, utilities;
```

Cascade layers make later layers beat earlier ones **regardless of specificity** — so a utility can override a component without `!important`, and third-party CSS imported into its own low layer can never win a fight it didn't earn. Order: `reset` → `tokens` → `base` → `components` → `utilities`.

## 10.3 — The Implementation

### Step 1 — Declare the architecture

**`sprout-ui/css/style.css`** (entry point)

```css
/* The constitution - layer order IS the architecture. */
@layer reset, tokens, base, components, utilities;

@import url("reset.css")     layer(reset);
@import url("tokens.css")    layer(tokens);      /* copied from Part 9 */
@import url("base.css")      layer(base);
@import url("sprout-ui.css") layer(components);
@import url("utilities.css") layer(utilities);
```

**`sprout-ui/css/base.css`**

```css
@layer base {
  body {
    font-family: system-ui, sans-serif;
    font-size: var(--text-0);
    line-height: 1.6;
    color: var(--color-ink);
    background: var(--color-paper);
  }
  h1, h2, h3 {
    line-height: 1.15;
    text-wrap: balance;
    color: var(--color-ink);
  }
  :focus-visible {
    outline: 3px solid var(--color-brand-500);
    outline-offset: 2px;   /* the ring never touches the text */
  }
}
```

### Step 2 — The kit (four components shown; five more follow the same pattern)

**`sprout-ui/css/sprout-ui.css`**

```css
@layer components {

  /* ---- .btn: intent variants + sizes + states ---- */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-pill);
    border: 1px solid transparent;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    transition:
      background-color var(--dur-fast) var(--ease-out),
      transform var(--dur-fast) var(--ease-out),
      box-shadow var(--dur-fast) var(--ease-out);
  }
  .btn--primary { background: var(--color-brand-500); color: #fff; }
  .btn--primary:hover  { background: var(--color-brand-700); transform: translateY(-1px); }
  .btn--primary:active { transform: translateY(0); }
  .btn--ghost { background: transparent; color: var(--color-brand-700);
                border-color: var(--color-brand-300); }
  .btn--sm { padding: var(--space-2) var(--space-3); font-size: 0.875rem; }
  .btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

  /* ---- .card: media/title/body/footer internals; subgrid heights ---- */
  .card {
    display: grid;
    grid-template-rows: subgrid;
    grid-row: span 3;
    align-content: start;
    background: var(--color-surface);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-md);
    padding: var(--space-5);
    transition: box-shadow var(--dur-fast) var(--ease-out),
                transform var(--dur-fast) var(--ease-out);
  }
  .card:hover { box-shadow: var(--shadow-2); transform: translateY(-2px); }
  .card__media { border-radius: var(--radius-sm); overflow: hidden; }
  .card__title { font-size: var(--text-2); line-height: 1.2; }
  .card__body  { color: var(--color-ink-soft); }
  .card__footer {
    display: flex; align-items: center; justify-content: space-between;
    gap: var(--space-3); margin-block-start: auto;
  }
  .card--featured { border-color: var(--color-brand-300); box-shadow: var(--shadow-2); }
  .card.is-loading { opacity: 0.6; }

  /* ---- .media: avatar + rich text ---- */
  .media { display: flex; gap: var(--space-3); }
  .media__avatar {
    flex: none; width: 3rem; height: 3rem; border-radius: 50%;
    background: var(--color-brand-100); color: var(--color-brand-700);
    display: grid; place-items: center; font-weight: 700;
  }
  .media__body { flex: 1; min-width: 0; }

  /* ---- .navbar: brand + nav + actions; sticky ---- */
  .navbar {
    position: sticky; top: 0; z-index: 10;
    display: flex; align-items: center; gap: var(--space-5);
    background: var(--color-paper);
    box-shadow: 0 1px 0 var(--color-line);
    padding: var(--space-3) var(--space-4);
  }
  .navbar__brand { flex: none; font-weight: 700; color: var(--color-brand-700); }
  .navbar__nav   { flex: 1; display: flex; gap: var(--space-4); }
  .navbar__nav a { color: var(--color-ink); text-decoration: none; }
  .navbar__nav a[aria-current="page"] { color: var(--color-brand-700); font-weight: 700; }
  .navbar__actions { flex: none; margin-inline-start: auto; }
}
```

**`sprout-ui/css/utilities.css`** (single-job overrides, highest layer)

```css
@layer utilities {
  .u-visually-hidden {
    position: absolute; width: 1px; height: 1px;
    margin: -1px; padding: 0; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  .u-text-center { text-align: center; }
  .u-mt-0 { margin-block-start: 0; }
}
```

### Step 3 — The gallery page

**`sprout-ui/index.html`** — one instance of every component in every state:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>sprout-ui — component gallery</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <header class="navbar">
    <span class="navbar__brand">sprout-ui</span>
    <nav class="navbar__nav" aria-label="Kit">
      <a href="#btn" aria-current="page">Buttons</a>
      <a href="#card">Cards</a>
      <a href="#media">Media</a>
    </nav>
    <span class="navbar__actions"><button class="btn btn--primary btn--sm">Start now</button></span>
  </header>

  <main class="gallery">
    <section id="btn">
      <h1>Buttons</h1>
      <button class="btn btn--primary">Primary</button>
      <button class="btn btn--ghost">Ghost</button>
      <button class="btn btn--primary btn--sm">Small</button>
      <button class="btn btn--primary" disabled>Disabled</button>
    </section>

    <section id="card">
      <h1>Cards</h1>
      <div class="cards">
        <article class="card">
          <div class="card__media"><img src="img/meal.svg" alt="" width="320" height="200"></div>
          <h2 class="card__title">Standard card</h2>
          <p class="card__body">Body copy steps down one tone.</p>
          <footer class="card__footer"><span>$9.90</span><button class="btn btn--primary btn--sm">Add</button></footer>
        </article>
        <article class="card card--featured">
          <h2 class="card__title">Featured card</h2>
          <p class="card__body">Highlighted border and shadow variant.</p>
          <footer class="card__footer"><span>$12.90</span><button class="btn btn--ghost btn--sm">Details</button></footer>
        </article>
        <article class="card is-loading">
          <h2 class="card__title">Loading card</h2>
          <p class="card__body">The is-loading state dims content.</p>
          <footer class="card__footer"><span>…</span></footer>
        </article>
      </div>
    </section>

    <section id="media">
      <h1>Media object</h1>
      <div class="media">
        <div class="media__avatar">SW</div>
        <div class="media__body">
          <strong>Sean Wong</strong>
          <p>Nine components cover most of a marketing site - verified
             here before they are used anywhere.</p>
        </div>
      </div>
    </section>
  </main>
</body>
</html>
```

## 10.4 — The Verification

1. **Gallery renders**: all states visible — primary/ghost/small/disabled buttons; standard/featured/loading cards; media object.
2. **Layer proof**: in DevTools, add `style="background: rebeccapurple"` inline on a `.card` — inline wins (normal cascade). Then in the Elements panel edit the utility layer rule — utilities beat components at (0,1,0) vs (0,1,0) *because of layer order*.
3. **Contract test**: put a 120-character unbroken string in `.card__body` — the card grows, neighbors' footers stay aligned (subgrid), nothing overflows.
4. **Focus sweep**: Tab the gallery — every button and link shows the `:focus-visible` ring with offset.
5. **Zero `!important`** outside the sanctioned reduced-motion block: `grep -n "important" sprout-ui/css/*.css` returns only that one.

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Layers ignored | `@layer` statement order wrong | The first `@layer …;` line defines priority — keep it at the very top |
| Component overrides need !important | You are fighting layers, not specificity | Move the override into a later layer |
| Cards' footers misalign | subgrid missing one half | Both `grid-template-rows: subgrid` AND `grid-row: span N` |
| Focus ring invisible | `outline: none` without replacement | Use `:focus-visible` with a 3px token-colored ring |
| Guts styled from page CSS | Parent reaching into `.card__title` | Arrange via wrappers or add a documented modifier |

**Deep Dive & Reference**

- **The full kit inventory:** `.btn(+--primary/--ghost/--sm)`, `.card(+__media/__title/__body/__footer)`, `.badge`, `.navbar(+__brand/__nav/__actions)`, `.media(+__avatar/__body)`, `.field(+label/input/help/error)`, `.section`, `.container`, `.u-*` utilities.
- **Composition rules:** parents *arrange* components (wrappers with flex/grid) and *configure* through documented modifiers; styling another component's internals is forbidden in this codebase.
- **Why a gallery page:** it is the cheapest QA system in front-end — the place where the missing focus style and broken hover state surface *before* the component ships to twelve pages.
- **CSS architecture beyond BEM:** ITCSS/SMACSS formalize the same idea (foundations → objects → components → utilities); `@layer` makes the ordering *enforceable* — which is why this series prefers it.

---

*Navigation:* ◀ [Part 9 — Tokens, Typography and Motion](part-09-tokens-typography-motion.md) · ▶ **Next:** [Part 11 — Production: A11y, SEO, Performance, Deploy](part-11-production-deploy.md) · [Series index](../README.md)
