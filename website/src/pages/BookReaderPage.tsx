import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Download, ListTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BlockRenderer } from "@/components/BlockRenderer";
import { loadBook, manifest } from "@/lib/content";
import { useReadingProgress } from "@/lib/progress";
import { withBase, cn } from "@/lib/utils";
import type { BookData } from "@/lib/types";

interface Section {
  id: string;
  label: string;
  kind: "front" | "chapter" | "appendix";
  blocks: BookData["front"][number]["blocks"];
  kicker?: string;
}

/** Combined online reader for both books (main book + companion workbook). */
export function BookReaderPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const [params, setParams] = useSearchParams();
  const [book, setBook] = useState<BookData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
  const { mark } = useReadingProgress(bookId ?? "");

  const meta = manifest.books.find((b) => b.id === bookId);

  useEffect(() => {
    if (!bookId) return;
    setBook(null);
    setError(null);
    loadBook(bookId)
      .then(setBook)
      .catch((e: Error) => setError(e.message));
  }, [bookId]);

  const sections = useMemo<Section[]>(() => {
    if (!book) return [];
    const out: Section[] = book.front.map((sec) => ({
      id: sec.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      label: sec.title,
      kind: "front",
      blocks: sec.blocks,
    }));
    for (const ch of book.chapters) {
      out.push({
        id: ch.id,
        label: `Chapter ${ch.n} · ${ch.title}`,
        kind: "chapter",
        blocks: ch.blocks,
        kicker: ch.kicker,
      });
    }
    for (const ap of book.appendices ?? []) {
      out.push({
        id: ap.id,
        label: ap.title,
        kind: "appendix",
        blocks: ap.blocks,
      });
    }
    return out;
  }, [book]);

  const activeId = params.get("chapter") ?? sections[0]?.id ?? "";
  const active = sections.find((s) => s.id === activeId) ?? sections[0];
  const activeIndex = sections.findIndex((s) => s.id === active?.id);

  useEffect(() => {
    if (active) mark(active.id);
  }, [active?.id, mark, active]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="text-lg font-bold text-ink">Could not load this book.</p>
        <p className="mt-2 text-sm text-ink-soft">{error}</p>
        <Button asChild className="mt-6"><Link to="/books">Back to Books</Link></Button>
      </div>
    );
  }

  if (!book || !meta || !active) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse px-4 py-24 sm:px-6">
        <div className="h-8 w-2/3 rounded bg-brand-100" />
        <div className="mt-4 h-4 w-full rounded bg-brand-50" />
        <div className="mt-2 h-4 w-5/6 rounded bg-brand-50" />
        <div className="mt-2 h-4 w-4/6 rounded bg-brand-50" />
      </div>
    );
  }

  const isWorkbook = book.kind === "workbook";
  const progressPct = sections.length > 1 ? Math.round(((activeIndex + 1) / sections.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Reader header */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/books"><ArrowLeft className="h-4 w-4" aria-hidden /> All books</Link>
        </Button>
        <Badge variant={isWorkbook ? "gold" : "secondary"}>
          {isWorkbook ? "Companion Workbook" : "Main Book"} · Draft Edition
        </Badge>
        <span className="text-sm text-ink-soft">{book.subtitle}</span>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={withBase(meta.pdfFile)} download>
              <Download className="h-4 w-4" aria-hidden /> Download PDF
            </a>
          </Button>
          <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setTocOpen((o) => !o)}>
            <ListTree className="h-4 w-4" aria-hidden /> Contents
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        {/* TOC sidebar */}
        <aside className={cn("lg:block", tocOpen ? "block" : "hidden")} aria-label="Table of contents">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-xl border border-ink/10 bg-white p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-faint">
              {book.title} · Contents
            </p>
            <Progress value={progressPct} className="mb-3" aria-label="Reading progress" />
            <p className="mb-3 text-xs text-ink-soft">{activeIndex + 1} of {sections.length} sections</p>
            <nav className="space-y-0.5">
              {sections.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setParams({ chapter: s.id });
                    setTocOpen(false);
                  }}
                  className={cn(
                    "block w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] leading-5 transition-colors",
                    s.id === active?.id
                      ? "bg-brand-100 font-semibold text-brand-700"
                      : "text-ink-soft hover:bg-brand-50 hover:text-ink",
                  )}
                >
                  <span className="line-clamp-2">
                    <span className="mr-1.5 font-mono text-[11px] text-ink-faint">{i + 1}</span>
                    {s.label}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Reading pane */}
        <article className="prose-book min-w-0">
          <h1 className="mb-2 text-3xl font-bold tracking-tight text-brand-700">{active.label}</h1>
          {active.kicker && (
            <p className="mb-6 text-base italic text-ink-soft">{active.kicker}</p>
          )}
          <BlockRenderer blocks={active.blocks} chapterId={active.id} />

          <div className="mt-10 flex items-center justify-between border-t border-ink/10 pt-6">
            {activeIndex > 0 ? (
              <Button asChild variant="outline" size="sm">
                <button
                  onClick={() => setParams({ chapter: sections[activeIndex - 1].id })}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                  {sections[activeIndex - 1].label}
                </button>
              </Button>
            ) : <span />}
            {activeIndex < sections.length - 1 && (
              <Button asChild size="sm">
                <button onClick={() => setParams({ chapter: sections[activeIndex + 1].id })}>
                  {sections[activeIndex + 1].label}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </Button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
