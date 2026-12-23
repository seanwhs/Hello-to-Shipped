# Part 5 — Flow, Display and Positioning

> **Status: Completed [Parts 0–4] | Active: [Part 5] | Next: [Part 6]**
>
> **Series:** *From Hello to Shipped* · **Project:** `layout-lab/positioning.html` + sticky header · **Time:** ~60 minutes

---

## 5.1 — The Target

Three positioning patterns built and understood: an absolute badge anchored to its button, a stacking-context z-index fix, and a production sticky navbar. "Done" looks like: `layout-lab/positioning.html` with the badge on the button, the overlay winning its fight for the right reason, and a header that pins without JavaScript.

## 5.2 — The Concept

### Normal flow: the layout you get for free

**What.** With zero CSS, block elements stack full-width, inline elements flow and wrap like words. **Why care:** all sophisticated layout *modifies* flow — flexbox (Part 6) and grid (Part 7) arrange children; positioning pulls single elements *out* of flow for overlays.

**When not to use positioning.** Positioning is for overlays, badges, and pinned elements — not for primary layout. If you are placing a page's main regions with `position: absolute`, you are fighting the tool.

### display: the shapeshifter

`display` changes what kind of *box* an element generates, independent of what element it is: `block` (stacks), `inline` (flows; width/height ignored), `inline-block` (flows but fully styleable), `flex`/`grid` (child layout — Parts 6–7), `none` (removed entirely; screen readers skip it too).

### position: four values, one rule

| Value | In flow? | Anchored to | Use for |
|-------|----------|-------------|---------|
| `static` | yes | — | everything, by default |
| `relative` | yes | itself (offsets are visual) | nudges; **anchor for absolute children** |
| `absolute` | no | nearest positioned ancestor | badges, dropdowns, overlays |
| `fixed` | no | the viewport | floating buttons, banners |
| `sticky` | yes, until threshold | scrollport | sticky headers, section anchors |

**The one rule to memorize:** an absolutely positioned element positions itself against the nearest ancestor whose `position` is not `static`. No such ancestor → the page itself — which is how badges end up in the browser's top corner.

### z-index: local arenas, not global leaderboards

z-index only affects **positioned** elements (and flex/grid children), and it ranks within **stacking contexts** — created by `transform`, `opacity < 1`, `filter`, `isolation: isolate`, and others. Two disciplines keep you sane: small values, documented page-level layers (this series: sticky header 10, dropdown 50, modal 100, toast 200); and `isolation: isolate` on components that need private overlap arenas.

## 5.3 — The Implementation

### Step 1 — The runaway badge (diagnose, then fix)

**`layout-lab/positioning.html`**

```html
<main class="lab">
  <h1>Positioning lab</h1>

  <!-- The badge: absolute wants an anchor. Currently the anchor is the page. -->
  <button class="inbox-link">
    Inbox
    <span class="badge">3</span>
  </button>

  <section class="hero">
    <!-- transform here creates a stacking context (added on purpose) -->
    <div class="hero-card">I always win</div>
  </section>
  <div class="overlay">z-index 999… and losing</div>
</main>
```

**`layout-lab/css/positioning.css`**

```css
.lab {
  width: min(100% - 3rem, 48rem);
  margin-inline: auto;
  padding-block: 2rem;
}

/* --- Badge: fix is ONE line (Task 1) --- */
.inbox-link {
  position: relative;   /* THE FIX: becomes the badge's anchor.
                           Relative changes nothing else visually. */
}

.badge {
  position: absolute;
  top: -0.5rem;
  right: -0.75rem;
  min-width: 1.25rem;
  padding: 0.125rem 0.375rem;
  border-radius: 999px;
  background: #ff6a3b;
  color: #fff;
  font-size: 0.75rem;
  text-align: center;
}

/* --- The z-index fight (Task 2) --- */
.hero {
  transform: translateY(0);  /* Why: any transform creates a stacking
                                context - the trap we are studying. */
  background: #e4f1ef;
  padding: 2rem;
  margin-block: 2rem;
}

.hero-card {
  background: #15857a;
  color: #fff;
  padding: 1rem;
  z-index: 1;                /* positioned + z-index: wins its context */
  position: relative;
}

.overlay {
  position: absolute;
  z-index: 999;              /* big number... trapped in its own context */
  inset-inline: 0;
  margin-top: -1rem;
  background: #faefd6;
  padding: 1rem;
}
```

**The overlay fix:** remove the `transform` from `.hero` (overlay wins), *or* keep the transform and add `isolation: isolate` to `.overlay` so it ranks locally against siblings. Choose deliberately; write down which you did.

### Step 2 — The sticky header, production-grade

Add to any page with a tall body (paste 8–10 paragraphs of sample text to force scrolling):

```css
.site-header {
  position: sticky;    /* in flow until scrolled past, then pinned */
  top: 0;              /* pin to the viewport's top edge */
  z-index: 10;         /* page-level layer: above content, below modal */
  background: #fdfbf7; /* opaque: content must never show through */
  box-shadow: 0 1px 0 rgb(30 43 40 / 0.08);
}
```

Then break it on purpose: put `overflow: hidden` on a wrapper around the header, scroll, observe it *not* stick, remove it. That symptom is worth having seen once.

## 5.4 — The Verification

1. **Badge**: sits on the button's top-right corner, half off the edge. If it is in the browser's top corner: the anchor rule — check `position: relative` is on `.inbox-link`.
2. **Overlay fight**: after your chosen fix, the overlay is visible above the hero card — and you can say *why* in one sentence.
3. **Sticky header**: scrolls with the page until the top edge, then pins; content scrolls under an opaque bar; no JavaScript.
4. **Break/re-break**: adding `overflow: hidden` to an ancestor kills stickiness; removing restores it.

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Badge in page corner | No positioned ancestor | `position: relative` on the parent |
| z-index ignored entirely | Element is `static` | Add `position: relative` (or use flex/grid child) |
| Overlay behind despite 999 | Trapping ancestor context | Remove the transform or `isolation: isolate` |
| Sticky never sticks | `overflow: hidden` ancestor, or parent not taller than header | Remove the overflow; ensure scroll room exists |

**Deep Dive & Reference**

- **`inset` shorthand:** `inset: 0` sets all four offsets; `inset-inline`/`inset-block` are the logical pairs used above.
- **Fixed vs sticky:** `fixed` always pins (cookie banners); `sticky` pins within its *parent* — if the parent is exactly header-height, nothing appears to happen.
- **Float's retirement:** text-wrap around media remains legitimate; float-based page layouts are history — flex/grid replaced them.
- **`display: none` vs `visibility: hidden`:** none removes from render tree and a11y tree; hidden keeps space (and may stay in the a11y tree). For "screen-reader-only" text use the visually-hidden utility (Part 11).

---

*Navigation:* ◀ [Part 4 — The Box Model](part-04-box-model.md) · ▶ **Next:** [Part 6 — Flexbox](part-06-flexbox.md) · [Series index](../README.md)
