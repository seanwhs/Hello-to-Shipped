# Part 1 — How the Web Works, and Setting Up Your Workspace

> **Status: Completed [Part 0] | Active: [Part 1] | Next: [Part 2]**
>
> **Series:** *From Hello to Shipped* · **Project:** `hello-world/` (verified) · **Time:** ~45 minutes

---

## 1.1 — The Target

By the end of this part you can **explain, out loud, the full journey of one request** — and you have a workspace where saving a file updates a served page in under a second. "Done" looks like:

- `hello-world/` serving over `http://127.0.0.1:5500` with live reload,
- a four-point verification checklist passing in two browsers,
- a one-paragraph explanation of DNS, HTTP, and the render pipeline that a non-programmer could follow.

## 1.2 — The Concept

### What happens when you press Enter (the whole story)

**What.** A browser turns a URL into pixels in five steps: *resolve* (DNS turns the name into an IP address), *request* (an HTTP message asks for a path), *respond* (the server returns a status code and files), *parse* (the browser builds a DOM tree from HTML and a CSSOM tree from CSS), *render* (join them into a render tree, compute layout, paint pixels).

**Why it matters.** Every mysterious failure you will ever hit is one of those five steps misfiring: blank page (parse failed), unstyled page (CSSOM missing — check the path!), sideways scrollbar (layout wider than the viewport), stale styles (cache). Diagnosis is impossible without the model.

**When to care.** Always — but especially the first time a page "doesn't work". Before touching code, ask: *which of the five steps is failing?*

**How the pieces fit.** An analogy: a restaurant. The **browser** is the customer; the **server** is the kitchen; **HTTP** is the ordering protocol ("GET me /menu.html" — "200 OK, here you go"); **DNS** is the hostess who finds the table from a name; the **render pipeline** is the kitchen assembling the dish from raw ingredients. HTML is the ingredient list; CSS is the plating manual.

### Status codes you will actually see

| Code | Meaning | Typical cause |
|------|---------|---------------|
| 200 | OK | Everything worked |
| 301 / 308 | Permanent redirect | Site moved to a canonical URL |
| 304 | Not modified (cache) | The browser reused its copy — fast and fine |
| 404 | Not found | Wrong path, case-sensitivity, missing file |
| 500 | Server error | Broken server-side code (not your static site) |

### Why a local server (and never `file://`)

Opening `index.html` by double-clicking uses a `file://` URL: no real HTTP, different path resolution, several browser features restricted, and no live reload. A local server behaves like the real web, which means everything you learn locally transfers to production unchanged.

## 1.3 — The Implementation

### Step 1 — Install the toolkit (exact)

1. **VS Code**: download from code.visualstudio.com. Settings → search "format on save" → enable for HTML/CSS.
2. **Live Server extension**: Extensions panel (`Ctrl/Cmd+Shift+X`) → search "Live Server" (Ritwick Dey) → Install.
3. **Second browser**: Firefox if you use Chrome. Cross-checking takes five seconds and catches almost every engine quirk.
4. **Git**: git-scm.com; verify in a terminal:

```bash
# Why: every part from 11 on assumes git exists; verify now, not at deploy time.
git --version
# Expected output: git version 2.39.0 (any 2.x is fine)
```

### Step 2 — Create the project tree

```bash
# Why: one parent folder for the whole series; projects stay siblings.
mkdir -p hello-to-shipped/hello-world/css
mkdir -p hello-to-shipped/hello-world/js
mkdir -p hello-to-shipped/hello-world/img
cd hello-to-shipped/hello-world
```

Why this layout now: `index.html` / `css/` / `js/` / `img/` is the exact shape the Part 11 deploy workflow expects. Nothing about it will change between here and production.

### Step 3 — The page (typed, not pasted)

**`hello-world/index.html`**

```html
<!DOCTYPE html>
<!-- Why: activates standards mode; without it browsers emulate 1998 quirks. -->
<html lang="en">
<!-- Why: lang powers screen-reader pronunciation and translation tools. -->
<head>
  <meta charset="UTF-8">
  <!-- Why: UTF-8 covers every language's characters; must be first in head. -->
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- Why: lets CSS control mobile layout; without it phones zoom out and
       pretend your page is 980px wide. Responsive CSS depends on this. -->
  <title>Hello — from Hello to Shipped</title>
  <!-- Why: the browser tab, the bookmark name, and the SEO headline. -->
  <link rel="stylesheet" href="css/style.css">
  <!-- Why: external stylesheet - cached, shared by future pages. -->
</head>
<body>
  <main class="welcome">
    <h1>Hello, world.</h1>
    <p>This page was typed by hand, served by a real web server,
       and verified in two browsers.</p>
  </main>
</body>
</html>
```

**`hello-world/css/style.css`**

```css
/* The modern reset comes in Part 4; for now, one honest rule. */
body {
  font-family: system-ui, sans-serif;  /* Why: native font = instant, legible */
  padding: 4rem 1.5rem;                /* Why: breathing room from the edges */
  background: #fdfbf7;                 /* Why: warm paper, easier on eyes than white */
  color: #1e2b28;                      /* Why: near-black ink, softer than #000 */
}

.welcome {
  max-width: 40rem;        /* Why: ~65 characters per line - the readability measure */
  margin-inline: auto;     /* Why: equal left+right margins center the column */
}
```

### Step 4 — Serve and verify

In VS Code: right-click `index.html` → **Open with Live Server**.

## 1.4 — The Verification

| # | Check | How | Expected |
|---|-------|-----|----------|
| 1 | Served over HTTP | Look at the address bar | `http://127.0.0.1:5500` (not `file://`) |
| 2 | CSS connected | `F12` → Elements → click `<h1>` → Styles | Rules from `style.css` visible |
| 3 | Live reload works | Edit the `<h1>` text, save | Browser updates within ~1s, no manual refresh |
| 4 | Second browser | Paste the URL into Firefox | Same rendering, no visible breakage |

**Troubleshooting**

| Symptom | Cause | Fix |
|---------|-------|-----|
| "This site can't be reached" | Live Server not running | Restart via right-click → Open with Live Server |
| Plain unstyled text | CSS path wrong | Path must be `css/style.css` — check case, check the Network panel for a 404 |
| Fonts look huge/tiny | OS zoom or default font size | Reset zoom (`Ctrl/Cmd+0`); Part 4's reset normalizes defaults |
| No live reload | Saved to a different folder | Check the VS Code status bar shows port 5500 |

**Deep Dive & Reference**

- **The render pipeline, precisely:** HTML → DOM tree; CSS → CSSOM; both → render tree (visible nodes + computed styles) → *layout* (geometry) → *paint* (pixels). Changing sizes triggers re-layout of affected subtrees; changing `transform`/`opacity` does not — a fact Part 9's motion recipes exploit.
- **HTTP headers worth knowing:** `Content-Type` (what the file is), `Cache-Control` (how long to reuse), `Location` (redirects). Read them in the Network panel's headers tab.
- **DevTools panel map:** Elements (live DOM + styles), Console (errors), Network (requests/status/sizes/timings), Device toolbar (`Ctrl/Cmd+Shift+M`) for responsive testing. You will live in these four all series.

---

*Navigation:* ◀ [Part 0 — Introduction](part-00-introduction.md) · ▶ **Next:** [Part 2 — HTML Fundamentals](part-02-html-fundamentals.md) · [Series index](../README.md)
