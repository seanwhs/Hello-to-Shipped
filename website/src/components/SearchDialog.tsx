import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, FileText, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { manifest } from "@/lib/content";
import { loadBook } from "@/lib/content";
import type { BookData } from "@/lib/types";

interface SearchHit {
  kind: "book" | "chapter" | "tutorial";
  title: string;
  subtitle: string;
  target: string;
}

/** Global search across books (front + chapters, loaded lazily) and tutorials. */
export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [bookIndex, setBookIndex] = useState<SearchHit[]>([]);
  const navigate = useNavigate();

  // Build the tutorial part of the index immediately; book chapters load once.
  useEffect(() => {
    if (!open || bookIndex.length > 0) return;
    let cancelled = false;
    (async () => {
      const hits: SearchHit[] = [];
      for (const meta of manifest.books) {
        try {
          const data: BookData = await loadBook(meta.id);
          for (const sec of data.front) {
            hits.push({ kind: "book", title: sec.title, subtitle: data.title, target: `/books/${meta.id}?chapter=${sec.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` });
          }
          for (const ch of data.chapters) {
            hits.push({
              kind: "chapter",
              title: `Chapter ${ch.n} · ${ch.title}`,
              subtitle: data.title,
              target: `/books/${meta.id}?chapter=${ch.id}`,
            });
          }
          for (const ap of data.appendices ?? []) {
            hits.push({ kind: "book", title: ap.title, subtitle: data.title, target: `/books/${meta.id}?chapter=${ap.id}` });
          }
        } catch {
          // Content load failure should never break the search dialog.
        }
      }
      if (!cancelled) setBookIndex(hits);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, bookIndex.length]);

  const tutorialIndex = useMemo<SearchHit[]>(
    () =>
      manifest.tutorials.map((t) => ({
        kind: "tutorial" as const,
        title: `Part ${t.part} — ${t.title}`,
        subtitle: "Tutorial series",
        target: `/tutorials/${t.id}`,
      })),
    [],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...tutorialIndex, ...bookIndex];
    if (!q) return all.slice(0, 12);
    return all
      .filter((h) => `${h.title} ${h.subtitle}`.toLowerCase().includes(q))
      .slice(0, 20);
  }, [query, tutorialIndex, bookIndex]);

  const go = (target: string) => {
    onOpenChange(false);
    navigate(target);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden" aria-describedby={undefined}>
        <DialogHeader className="border-b border-ink/10 px-5 py-4">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Search className="h-4 w-4 text-brand-500" aria-hidden />
            Search the curriculum
          </DialogTitle>
          <DialogDescription className="sr-only">
            Search chapters and tutorial parts
          </DialogDescription>
        </DialogHeader>
        <div className="px-5 py-3">
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “cascade”, “flexbox”, “deploy”…"
            aria-label="Search query"
          />
        </div>
        <ul className="max-h-80 overflow-y-auto border-t border-ink/10 pb-2">
          {results.length === 0 && (
            <li className="px-5 py-6 text-center text-sm text-ink-faint">
              No matches. The books index loads on first open — try again in a moment.
            </li>
          )}
          {results.map((hit, i) => (
            <li key={`${hit.target}-${i}`}>
              <button
                className="flex w-full items-center gap-3 px-5 py-2.5 text-left hover:bg-brand-50"
                onClick={() => go(hit.target)}
              >
                {hit.kind === "tutorial" ? (
                  <FileText className="h-4 w-4 shrink-0 text-gold-ink" aria-hidden />
                ) : (
                  <BookOpen className="h-4 w-4 shrink-0 text-brand-500" aria-hidden />
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{hit.title}</span>
                  <span className="block truncate text-xs text-ink-soft">{hit.subtitle}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
