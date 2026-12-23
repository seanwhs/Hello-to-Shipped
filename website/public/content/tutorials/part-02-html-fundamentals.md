# Part 2 — HTML Fundamentals: Elements That Carry Meaning

> **Status: Completed [Part 1] | Active: [Part 2] | Next: [Part 3]**
>
> **Series:** *From Hello to Shipped* · **Project:** `devbyte-blog/` (content layer) · **Time:** ~60 minutes

---

## 2.1 — The Target

A complete, validator-clean blog post page (`devbyte-blog/index.html`) whose *markup alone* already communicates its structure — to a screen reader, a crawler, and the CSS you will write in Part 3. "Done" looks like: landmarks, one `h1`, a `figure`, a `time`, a labeled form, zero validator errors.

## 2.2 — The Concept

### Elements are meaning, not appearance

**What.** HTML is a vocabulary of elements that *classify* content: "this is a heading", "this is a quote", "this is navigation".

**Why it matters.** Browsers, screen readers, and search engines cannot see your design — they read your tags. Semantic markup is free accessibility, free SEO, and a CSS architecture that almost writes itself.

**When to use what.** The decision procedure for every piece of content, in order:

1. Is there an element whose *meaning matches*? (`<table>` for data, `<nav>` for menus, `<article>` for a self-contained post) → use it.
2. Is it inline content flowing inside a sentence? → `<span>` with a class.
3. Otherwise → `<div>` with a class. (A div is the honest "no known meaning" box.)

**The analogy.** HTML is a warehouse's labeling system. CSS is the paint. If boxes are mislabeled, the painters can still make everything green — but the forklift drivers (screen readers, crawlers, future-you) can no longer find anything.

### The elements that give a page its shape

| Element | Meaning | Rule of thumb |
|---------|---------|---------------|
| `header` | Introductory content | Site header, or the head of an article |
| `nav` | Major navigation | Name it with `aria-label` when there are two |
| `main` | The page's unique content | Exactly one per page |
| `section` | Thematic grouping | Give it a heading |
| `article` | Self-contained content | Would make sense syndicated alone |
| `aside` | Tangential content | Sidebars, "related posts" |
| `footer` | Closing matter | Contacts, copyright, fine print |

### Attributes: the configuration panel

`id` (unique name, link targets), `class` (CSS groups — your main tool), `alt` (image description for screen readers), `href`/`src` (addresses), `datetime` (machine-readable time), `aria-*` (extra semantics the vocabulary lacks, e.g. `aria-current="page"`).

## 2.3 — The Implementation

### Step 1 — The skeleton (every line earns its place)

**`devbyte-blog/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>DevByte — a developer's notebook</title>
  <!-- Why: unique per page, ~50-60 chars, brand last - Part 11 reuses this. -->
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <header class="site-header">
    <p class="brand">DevByte</p>
    <nav aria-label="Main">
      <!-- Why: aria-label names it - a second nav (footer) would be anonymous. -->
      <ul>
        <!-- Why: navigation is a list of links. It looks odd unstyled;
             Part 3 fixes the look without touching the meaning. -->
        <li><a href="index.html" aria-current="page">Posts</a></li>
        <li><a href="about.html">About</a></li>
      </ul>
    </nav>
  </header>

  <main id="content">
    <!-- Why: id="content" gives anchor links a jump target (#content). -->
    <article class="post">
      <header>
        <h1>CSS Custom Properties, explained with coffee</h1>
        <!-- Why: exactly one h1 per page; sections below use h2. -->
        <p class="meta">
          By <a href="about.html">Sean Wong</a>
          on <time datetime="2026-03-14">14 March 2026</time>
          <!-- Why: datetime is machine-readable; the text is human-readable. -->
        </p>
      </header>

      <p>Custom properties are variables for your stylesheet. Declare once
         at <code>:root</code>, use anywhere with <code>var()</code>, and
         re-theme a whole site by editing a handful of lines.</p>

      <h2>The two-scoops rule</h2>
      <p>Any value you write twice should exist once as a variable.
         Colors, spacing, durations - they all belong in one place.</p>

      <figure>
        <img src="img/coffee.png"
             alt="Two coffee cups of different sizes on a desk"
             width="640" height="427">
        <!-- Why: alt describes the information the image delivers, not the
             image; width/height reserve space so text never jumps. -->
        <figcaption>One brew, two serving sizes — like rem and px.</figcaption>
      </figure>

      <h2>Where I use them</h2>
      <ul>
        <li>Brand colors and spacing</li>
        <li>Dark mode switching</li>
      </ul>

      <h2>What not to tokenize</h2>
      <ol>
        <li>One-off values that exist once</li>
        <li>Truly local tweaks inside one rule</li>
        <li>Third-party overrides you don't own</li>
      </ol>
    </article>

    <aside class="related">
      <h2>Related reading</h2>
      <ul>
        <li><a href="#">Why the cascade beats !important</a></li>
        <li><a href="#">A field guide to rem and em</a></li>
      </ul>
    </aside>
  </main>

  <footer class="site-footer">
    <p><small>© 2026 DevByte. Sample content for learning.</small></p>
  </footer>
</body>
</html>
```

### Step 2 — The about page (link target and a labeled form)

**`devbyte-blog/about.html`** (skeleton + form)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>About — DevByte</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <header class="site-header">
    <p class="brand">DevByte</p>
    <nav aria-label="Main">
      <ul>
        <li><a href="index.html">Posts</a></li>
        <li><a href="about.html" aria-current="page">About</a></li>
      </ul>
    </nav>
  </header>

  <main id="content">
    <section class="about">
      <h1>About DevByte</h1>
      <p>A notebook about front-end craft, written while building
         SproutBox. Sample content for a course.</p>

      <form action="/subscribe" method="post">
        <fieldset>
          <legend>Join the newsletter</legend>
          <p>
            <label for="email">Email address</label>
            <!-- Why: label for + input id = click-to-focus + SR announcement. -->
            <input type="email" id="email" name="email" required
                   autocomplete="email" placeholder="you@example.com">
            <!-- Why: type=email gives mobile the right keyboard and
                 browsers free validation. -->
          </p>
          <button type="submit">Subscribe</button>
        </fieldset>
      </form>
    </section>
  </main>

  <footer class="site-footer">
    <p><small>© 2026 DevByte. Sample content for learning.</small></p>
  </footer>
</body>
</html>
```

### Step 3 — Copy for `img/`

Any 640×427 image named `coffee.png` works for now (sample data). A placeholder from a free image service or a plain colored rectangle is fine — `alt` text is what matters, and it is already written.

## 2.4 — The Verification

1. **Validator**: open validator.w3.org → "Validate by file upload" → upload both pages. **Expected: 0 errors.** Common first-run errors: unclosed `<li>`, stray characters, missing `alt`.
2. **Keyboard**: Tab through `index.html` — every link reachable, visible focus ring on each.
3. **Screen reader smoke test** (60 seconds): start your OS reader (Narrator/VoiceOver/Orca), arrow down the page. Expected announcements, in order: "DevByte, banner", "Main, Posts, link", the `h1` as heading level 1, "Two coffee cups…" as image.
4. **Anchor jump**: append `#content` to the URL and reload — the browser scrolls to `<main>`.

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| Validator: "Element li not allowed as child" | A `div` wrapped inside `ul` | Lists accept only `li` (and script/template) |
| Screen reader reads image filename | Empty `alt` on a meaningful image | Write the descriptive alt |
| `#content` jump does nothing | `id` missing or on the wrong element | Confirm `id="content"` on `<main>` |
| Tabs skip links | Links inside `display: none` | Check Part 5's display rules; remove `hidden` attributes |

**Deep Dive & Reference**

- **Heading hierarchies:** navigation shortcuts in screen readers jump heading-to-heading; skipping levels (`h2` → `h4`) tears holes in that map. One `h1`; descend one level at a time; never pick a heading for its font size.
- **Link text:** screen readers can list every link on a page. "Click here" ×12 is unusable; the destination's name is the correct default.
- **`rel` attributes on links:** `rel="noopener"` for `target="_blank"` (security), `rel="canonical"` for duplicate content (Part 11's SEO kit).
- **When ARIA is wrong:** prefer the HTML element first (`button` beats `div role="button"`); ARIA is a patch layer for what HTML genuinely lacks.

---

*Navigation:* ◀ [Part 1 — How the Web Works](part-01-how-the-web-works.md) · ▶ **Next:** [Part 3 — CSS Fundamentals](part-03-css-fundamentals.md) · [Series index](../README.md)
