# Part 0: Introduction — From Zero to a Production Website

> **Status: Completed [none] | Active: [Part 0] | Next: [Part 1]**
>
> **Series:** *From Hello to Shipped — Modern HTML & CSS, From First Principles to Production*
> **This file:** Part 0 of 12. Read this one end to end before touching Part 1.

---

## 0.1 — Welcome, and the honest picture

You can already *use* the web. This series teaches you to *make* it — and to make it the way professionals do: semantic, responsive, accessible, and shipped to a public URL with your name on it.

Three promises before we start:

1. **Code-heavy.** Nothing is left "as an exercise for the reader". Every file in every part is shown in full, with exact paths, and every non-obvious line carries a "why" comment.
2. **Dummies-friendly on the surface, expert-grade underneath.** Every concept gets an everyday analogy (restaurants, gift wrapping, city blocks), and every code snippet follows professional conventions: semantic HTML, a modern reset, design tokens, BEM naming, accessibility.
3. **Verifiable at every step.** Every implementation ends with a **Verification** block — the exact click, command, or browser check that proves the step worked *before* you move on. This is how you avoid the classic death-spiral of "I changed 40 things and nothing works and I don't know which one broke it."

## 0.2 — Product & learning outcomes

The **product** of this series is a portfolio-grade marketing website — **SproutBox**, a fictional plant-powered meal-delivery service — built from an empty folder to a live `https://…github.io/…` URL, plus four smaller practice projects that feed skills into it.

By the final part you will be able to, **from memory**:

| # | Outcome | Proven in |
|---|---------|-----------|
| 1 | Explain what happens between pressing Enter and seeing pixels (DNS, HTTP, DOM/CSSOM, layout, paint) | Parts 1–2 |
| 2 | Write semantic, valid, accessible HTML for any content model | Parts 2–3 |
| 3 | Control the cascade and specificity instead of fighting it | Part 4 |
| 4 | Predict rendered box sizes with `box-sizing` and tame margin collapse | Part 5 |
| 5 | Build the five canonical flexbox patterns and the named-area grid page map | Parts 6–7 |
| 6 | Ship mobile-first responsive layouts with fluid type and zero-query galleries | Part 8 |
| 7 | Theme a whole site with design tokens, including dark mode | Part 9 |
| 8 | Organize CSS with BEM + `@layer` so page 20 is as safe as page 2 | Part 10 |
| 9 | Pass a11y / SEO / performance audits with Lighthouse at 90+ | Part 11 |
| 10 | Deploy with git + GitHub Actions + Pages and run a production checklist | Part 11 |

**Prerequisites (be honest with yourself):**

- Comfortable installing software and creating folders/files.
- Can browse the web and take screenshots. That is genuinely all.
- No programming experience required. No math beyond arithmetic.

## 0.3 — End-to-end system architecture

The system you are building toward is deliberately boring in the best way: **static files, served globally, no servers to babysit.**

```mermaid
flowchart LR
    A[Your editor\nVS Code] -->|save| B[Local server\nLive Server]
    B -->|instant reload| C[Browser\nDevTools]
    C -->|git push| D[GitHub repository]
    D -->|push event| E[GitHub Actions\nnpm ci + build]
    E -->|artifact| F[GitHub Pages CDN]
    F -->|HTTPS| G[Visitors\nphone / tablet / desktop]
```

And in plain ASCII, the request path a visitor triggers:

```text
 Visitor types URL
        │
        ▼
 ┌─────────────┐   DNS    ┌──────────────┐
 │  Browser    │─────────▶│ DNS resolver │  name → IP address
 └─────────────┘          └──────────────┘
        │  HTTP GET /index.html
        ▼
 ┌──────────────────────────┐
 │ GitHub Pages CDN         │  returns static files:
 │ (global edge network)    │  index.html, css/style.css,
 └──────────────────────────┘  img/*.webp, favicon.svg
        │
        ▼
 Browser builds DOM + CSSOM → render tree → layout → paint
```

What is *not* in this architecture: databases, servers-side languages, build-time complexity you don't need. SproutBox is HTML + CSS (+ ~30 lines of JS in Part 11), which is exactly why it is fast, secure, and free to host.

## 0.4 — Series roadmap & milestones

| Part | Title | Milestone you can demo afterwards |
|------|-------|-----------------------------------|
| 0 | Introduction (this file) | Tools installed, workspace ready |
| 1 | How the Web Works & Your Setup | `hello-world/` live-reloading locally |
| 2 | HTML Fundamentals | `devbyte-blog/` content layer, validator-clean |
| 3 | CSS Fundamentals | Blog styled: selectors, cascade, units, colors |
| 4 | The Box Model & Sizing | Pixel-predictable boxes; `.container` pattern |
| 5 | Flow, Display & Positioning | Sticky header, absolute badge, z-index discipline |
| 6 | Flexbox | `layout-lab/` recipes: navbar, media object, centering |
| 7 | CSS Grid | Named-area page map + zero-query gallery |
| 8 | Responsive Design | Mobile-first SproutBox hero + features bands |
| 9 | Tokens, Typography & Motion | `tokens.css` + dark mode in 11 lines |
| 10 | Components & Architecture | `sprout-ui/` gallery: nine verified components |
| 11 | Production: A11y, SEO, Perf, Deploy | **SproutBox live** on GitHub Pages, Lighthouse 90+ |

**Milestone rule:** each part's milestone is a *demonstrable artifact* — a page that renders, a checklist that passes, a URL that loads. If you cannot demo a milestone, do not move on; the next part assumes it.

## 0.5 — Workspace directory tree & setup

One parent folder for everything the series builds:

```text
hello-to-shipped/
├── hello-world/          ← Part 1: first page, verified
├── devbyte-blog/         ← Parts 2-5: content site (HTML + typography)
│   ├── index.html
│   ├── about.html
│   ├── css/style.css
│   └── img/
├── layout-lab/           ← Parts 4-8: pattern sandbox
│   ├── selectors.html    box-model.html   positioning.html
│   ├── flex.html         grid.html        responsive.html
│   └── css/…
├── sprout-ui/            ← Part 10: component kit + gallery page
│   ├── index.html        (the gallery: every component, every state)
│   ├── css/tokens.css
│   ├── css/sprout-ui.css
│   └── css/utilities.css
└── sproutbox/            ← Parts 8-11: the capstone, deployed
    ├── index.html
    ├── css/tokens.css    css/style.css    css/queries.css
    ├── js/script.js      (~30 lines, Part 11)
    ├── content.md        (copy written before code)
    └── img/              (logo, icons.svg sprite, meals, og-card)
```

**Setup checklist (15 minutes, all free):**

1. **VS Code** (code.visualstudio.com) — enable *Format On Save*; install the **Live Server** extension (Ritwick Dey).
2. **Two browsers** — Chrome or Firefox for daily work; the other one for cross-checks.
3. **A GitHub account** (github.com) — needed from Part 11; create it now so it is not a later surprise.
4. **Git** (git-scm.com) — verify with `git --version`.
5. Create the `hello-to-shipped/` folder above, open it in VS Code.

```bash
# Verify your tools (any order):
git --version           # git version 2.x
node --version          # only needed for the Part 11 workflow (v22 LTS)
# Live Server: right-click index.html → "Open with Live Server"
```

## 0.6 — How every part is shaped

Every implementation step in this series follows the same four beats:

1. **The Target** — what you are about to build, shown as a diagram or a concrete "done looks like this" description.
2. **The Concept** — what it is, why it matters, when to use it (and when *not* to), how it works: with an analogy before a property name.
3. **The Implementation** — complete code, exact file paths, "why" comments on every non-obvious line.
4. **The Verification** — the exact checks that prove it worked: commands, clicks, expected outputs, and the troubleshooting table for what went wrong.

Deep trade-off analysis and lookup tables live in each part's **Deep Dive & Reference** section, so the main path stays uncluttered.

## 0.7 — A ten-minute taste: your very first page

Let's break the ice before Part 1's theory. Create the folder and two files:

**`hello-to-shipped/hello-world/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Hello — first contact</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <main class="welcome">
    <h1>Hello, world.</h1>
    <p>Typed by me. Served locally. Verified in DevTools.</p>
  </main>
</body>
</html>
```

**`hello-to-shipped/hello-world/css/style.css`**

```css
/* One rule to prove the stylesheet is connected. */
body {
  font-family: system-ui, sans-serif;
  padding: 4rem 1.5rem;
  background: #fdfbf7;
  color: #1e2b28;
}

.welcome {
  max-width: 40rem;
  margin-inline: auto;
}
```

**Verification**

1. Right-click `index.html` → *Open with Live Server* → browser opens `http://127.0.0.1:5500`.
2. The heading renders dark on cream, centered column — the CSS is connected.
3. Press `F12`, open the **Elements** panel, click the `<h1>` — you see it in the live DOM.
4. Change the heading text, save — the browser reloads by itself. That loop is the whole series' engine.

If all four pass: welcome aboard. Part 1 explains what just happened — and why it happened *that* way.

---

*Navigation:* ▶ **Next:** [Part 1 — How the Web Works, and Setting Up Your Workspace](part-01-how-the-web-works.md) · [Series index](../README.md)
