import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { renderMarkdown } from "@/lib/markdown";
import { loadTutorial, manifest } from "@/lib/content";

/** Reader for one tutorial part, rendered from the same .md files as the repo. */
export function TutorialReaderPage() {
  const { partId } = useParams<{ partId: string }>();
  const [md, setMd] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const idx = manifest.tutorials.findIndex((t) => t.id === partId);
  const meta = manifest.tutorials[idx];
  const prev = idx > 0 ? manifest.tutorials[idx - 1] : undefined;
  const next = idx >= 0 && idx < manifest.tutorials.length - 1 ? manifest.tutorials[idx + 1] : undefined;

  useEffect(() => {
    if (!meta) return;
    setMd(null);
    setError(null);
    loadTutorial(meta.file)
      .then(setMd)
      .catch((e: Error) => setError(e.message));
  }, [meta]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="text-lg font-bold text-ink">Could not load this tutorial part.</p>
        <p className="mt-2 text-sm text-ink-soft">{error}</p>
        <Button asChild className="mt-6"><Link to="/tutorials">Back to the series</Link></Button>
      </div>
    );
  }

  if (!meta || md === null) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse px-4 py-24 sm:px-6">
        <div className="h-8 w-2/3 rounded bg-brand-100" />
        <div className="mt-4 h-4 w-full rounded bg-brand-50" />
        <div className="mt-2 h-4 w-5/6 rounded bg-brand-50" />
        <div className="mt-2 h-4 w-4/6 rounded bg-brand-50" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/tutorials"><ArrowLeft className="h-4 w-4" aria-hidden /> All parts</Link>
        </Button>
        <Badge variant="secondary">Part {meta.part} of {manifest.tutorials.length - 1}</Badge>
        <span className="flex items-center gap-1 text-sm text-ink-soft">
          <Clock className="h-3.5 w-3.5" aria-hidden /> ~{meta.minutes} min
        </span>
      </div>

      <article className="prose-book min-w-0">{renderMarkdown(md)}</article>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
        {prev ? (
          <Button asChild variant="outline" size="sm">
            <Link to={`/tutorials/${prev.id}`}>
              <ArrowLeft className="h-4 w-4" aria-hidden /> Part {prev.part}: {prev.title}
            </Link>
          </Button>
        ) : <span />}
        {next ? (
          <Button asChild size="sm">
            <Link to={`/tutorials/${next.id}`}>
              Part {next.part}: {next.title} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        ) : (
          <Badge variant="accent">Series complete — go build something.</Badge>
        )}
      </div>
    </div>
  );
}
