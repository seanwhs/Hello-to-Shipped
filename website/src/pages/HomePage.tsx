import { Link } from "react-router-dom";
import {
  ArrowRight, BookOpen, Code2, Gamepad2, GraduationCap, Layers,
  Library as LibraryIcon, Rocket, ShieldCheck, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { manifest } from "@/lib/content";

export function HomePage() {
  const totalMinutes =
    manifest.books.reduce((s, b) => s + b.minutes, 0) +
    manifest.tutorials.reduce((s, t) => s + t.minutes, 0);

  return (
    <div>
      {/* ── Hero ── */}
      <section className="border-b border-ink/10 bg-gradient-to-b from-brand-50 via-paper to-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl animate-rise-in">
            <Badge variant="accent" className="mb-4">Draft Edition · complete &amp; ready to learn</Badge>
            <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              From <span className="text-brand-700">Hello</span> to{" "}
              <span className="text-accent">Shipped</span>.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
              The complete Modern HTML &amp; CSS learning ecosystem: two books, a twelve-part tutorial
              series, a 3D box-model game, and a community library — all readable here, all free, all
              verified at every step. Zero prior experience required.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/books/main-book">
                  Start reading <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/tutorials">Browse the series</Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to="/game">
                  <Gamepad2 className="h-4 w-4" aria-hidden /> Play Box Quest 3D
                </Link>
              </Button>
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-6">
              {[
                ["2", "books, fully readable"],
                ["12", "tutorial parts"],
                [`${Math.round(totalMinutes / 60)}h+`, "of guided learning"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="text-3xl font-bold text-brand-700">{v}</dt>
                  <dd className="text-sm text-ink-soft">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ── The curriculum map ── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          One path, four ways to learn it
        </h2>
        <p className="mt-2 max-w-2xl leading-7 text-ink-soft">
          The books build understanding, the tutorials build muscle memory, the game builds intuition, and
          the library lets you bring your own material. All four teach the same project universe —
          <code className="mx-1 rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[13px] text-brand-700">hello-world</code> →
          <code className="mx-1 rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[13px] text-brand-700">devbyte-blog</code> →
          <code className="mx-1 rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[13px] text-brand-700">layout-lab</code> →
          <code className="mx-1 rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[13px] text-brand-700">sprout-ui</code> →
          the <strong>SproutBox</strong> capstone, deployed to a real URL.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: "/books", icon: BookOpen, title: "Books",
              text: "The Main Book (14 chapters) and the Companion Workbook (10 labs + answer keys), online in full with PDF downloads.",
            },
            {
              to: "/tutorials", icon: GraduationCap, title: "Tutorials",
              text: "12 parts, each with Target → Concept → Implementation → Verification, plus deep-dive reference sections.",
            },
            {
              to: "/game", icon: Gamepad2, title: "3D Game",
              text: "Box Quest 3D: click the four box-model layers, build boxes to spec, and quiz yourself — Chapter 5, made touchable.",
            },
            {
              to: "/library", icon: LibraryIcon, title: "Library",
              text: "Comics, videos, and stories seeded for you — plus your own uploads, persisted via IndexedDB with manifest export.",
            },
          ].map(({ to, icon: Icon, title, text }) => (
            <Link key={to} to={to} className="group">
              <Card className="h-full transition-all group-hover:-translate-y-1 group-hover:shadow-lift">
                <CardHeader>
                  <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <CardTitle className="text-lg group-hover:text-brand-700">{title}</CardTitle>
                  <CardDescription className="leading-6">{text}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* ── What makes it different ── */}
      <section className="border-y border-ink/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Written the way professionals wish they had learned
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Layers, title: "The Four-Question Framework",
                text: "Every concept answers What it is, Why it matters, When to use it (and when not to), and How it works — step by step, with runnable code and no skipped steps.",
              },
              {
                icon: ShieldCheck, title: "Verified at every step",
                text: "Nothing is left “as an exercise for the reader”. Every implementation ends with exact checks — commands, clicks, expected output — and a troubleshooting table for when it doesn't.",
              },
              {
                icon: Rocket, title: "Ships to production",
                text: "The curriculum ends with a deployed website: accessibility audits, SEO metadata, performance budgets, git, GitHub Actions, and a live URL with no blank-page base-path bugs.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="text-base font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-soft">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Code sample ── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              <Code2 className="h-6 w-6 text-brand-500" aria-hidden /> Code you can trust
            </h2>
            <p className="mt-3 leading-7 text-ink-soft">
              Every listing in the books, tutorials, and this site is complete and runnable — with “why”
              comments on every non-obvious line. This one is the modern reset from Chapter 5: ten lines that
              end a whole class of layout bugs. Type it once, understand it forever.
            </p>
            <Button asChild variant="link" className="mt-3 px-0">
              <Link to="/books/main-book?chapter=ch05">
                Chapter 5 · The Box Model <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
          <div className="overflow-hidden rounded-xl border border-brand-500/60 shadow-card">
            <div className="flex items-center gap-2 bg-brand-500 px-4 py-2 text-xs font-bold tracking-wide text-white">
              CSS · the modern reset
            </div>
            <pre className="overflow-x-auto bg-[#F6F3EC] px-5 py-4 font-mono text-[13px] leading-relaxed text-ink">
{`*,
*::before,
*::after {
  box-sizing: border-box; /* width = the visible box */
}

* {
  margin: 0; /* space is a decision, not an accident */
}

img, video {
  display: block;
  max-width: 100%; /* media can never overflow */
}`}
            </pre>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="border-t border-ink/10 bg-brand-500">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
          <div className="flex-1">
            <h2 className="flex items-center gap-2 text-2xl font-bold text-white sm:text-3xl">
              <Sparkles className="h-6 w-6" aria-hidden /> Ready for the journey?
            </h2>
            <p className="mt-2 max-w-2xl leading-7 text-brand-50">
              Start with Part 0 of the series — product, outcomes, architecture, roadmap, and your first
              verified page in ten minutes. Or jump straight into the books; every path is complete.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link to="/tutorials/part-00-introduction">Read Part 0</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link to="/about">Meet the author</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
