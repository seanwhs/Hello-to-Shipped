import { Link } from "react-router-dom";
import { ArrowRight, Clock, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { manifest } from "@/lib/content";
import { cn } from "@/lib/utils";

// Phase labels mirror the roadmap table in part-00.
function phaseOf(part: number): { label: string; variant: "secondary" | "gold" | "accent" | "muted" } {
  if (part === 0) return { label: "Start here", variant: "accent" };
  if (part <= 2) return { label: "Phase 1 · Foundations", variant: "secondary" };
  if (part <= 5) return { label: "Phase 2 · Style & boxes", variant: "secondary" };
  if (part <= 8) return { label: "Phase 3 · Layout", variant: "gold" };
  return { label: "Phase 4 · Production", variant: "accent" };
}

export function TutorialsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 max-w-3xl">
        <Badge variant="secondary" className="mb-3">12 parts · code-heavy · verified at every step</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          The Tutorial Series
        </h1>
        <p className="mt-3 leading-7 text-ink-soft">
          <em>From Hello to Shipped</em> in twelve hands-on parts: how the web works, HTML, CSS, the box
          model, positioning, flexbox, grid, responsive design, tokens and motion, components and BEM, and a
          production finale that ships the SproutBox capstone to GitHub Pages. Every implementation follows
          the same four beats — Target, Concept, Implementation, Verification — with deep-dive reference
          sections for the trade-offs.
        </p>
      </header>

      <ol className="grid gap-4 md:grid-cols-2">
        {manifest.tutorials.map((t) => {
          const phase = phaseOf(t.part);
          return (
            <li key={t.id}>
              <Link to={`/tutorials/${t.id}`} className="group block h-full">
                <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-lift">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={phase.variant}>{phase.label}</Badge>
                      <span className="ml-auto flex items-center gap-1 text-xs text-ink-faint">
                        <Clock className="h-3.5 w-3.5" aria-hidden /> ~{t.minutes} min
                      </span>
                    </div>
                    <CardTitle className="mt-2 group-hover:text-brand-700">
                      <span className="mr-2 font-mono text-brand-500">
                        {String(t.part).padStart(2, "0")}
                      </span>
                      {t.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex items-center gap-2 text-sm text-ink-soft">
                    <FileText className="h-4 w-4 text-brand-500" aria-hidden />
                    <span className={cn("flex-1")}>{t.file.split("/").pop()}</span>
                    <ArrowRight className="h-4 w-4 text-ink-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </CardContent>
                </Card>
              </Link>
            </li>
          );
        })}
      </ol>

      <p className="mt-8 rounded-xl border border-gold/40 bg-gold-soft/50 p-4 text-sm leading-6 text-ink">
          <strong>Status banners.</strong> Every part carries the same banner at the top —
          <code className="mx-1 rounded bg-white px-1.5 py-0.5 font-mono text-xs">
            Status: Completed [Part X] | Active: [Part Y] | Next: [Part Z]
          </code>
          — so you always know where you are in the series and what to read next.
      </p>
    </div>
  );
}
