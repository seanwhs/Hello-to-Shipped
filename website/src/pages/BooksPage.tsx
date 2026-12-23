import { Link } from "react-router-dom";
import { BookOpen, Download, FileText, Library, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { manifest } from "@/lib/content";
import { withBase } from "@/lib/utils";

export function BooksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 max-w-3xl">
        <Badge variant="secondary" className="mb-3">Draft Edition · Both books complete</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">The Books</h1>
        <p className="mt-3 leading-7 text-ink-soft">
          Two publication-grade volumes carry the full curriculum: the <strong>Main Book</strong> explains
          everything from first principles (fourteen chapters, from how the web works to shipping on GitHub
          Pages), and the <strong>Companion Workbook</strong> makes you prove it — ten labs, a debugging
          clinic, worksheets, and complete worked answer keys. Read both online, or download the PDFs.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {manifest.books.map((b) => (
          <Card key={b.id} className="flex flex-col animate-rise-in">
            <CardHeader>
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  {b.kind === "main" ? <BookOpen className="h-5 w-5" aria-hidden /> : <PenLine className="h-5 w-5" aria-hidden />}
                </span>
                <Badge variant={b.kind === "main" ? "secondary" : "gold"}>
                  {b.kind === "main" ? "Book 1 · Main Book" : "Book 2 · Workbook"}
                </Badge>
              </div>
              <CardTitle>{b.title}</CardTitle>
              <CardDescription>{b.subtitle}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-1.5 text-sm text-ink-soft">
                <li className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-500" aria-hidden />
                  {b.chapters} chapters · ~{b.pages} pages · ~{b.minutes} min of reading
                </li>
                <li className="flex items-center gap-2">
                  <Library className="h-4 w-4 text-brand-500" aria-hidden />
                  Full text readable online, chapter by chapter
                </li>
                {b.kind === "workbook" && (
                  <li className="flex items-center gap-2">
                    <Library className="h-4 w-4 text-brand-500" aria-hidden />
                    Interactive self-review checklists with saved progress
                  </li>
                )}
              </ul>
            </CardContent>
            <CardFooter className="gap-3">
              <Button asChild>
                <Link to={`/books/${b.id}`}>Read online</Link>
              </Button>
              <Button asChild variant="outline">
                <a href={withBase(b.pdfFile)} download>
                  <Download className="h-4 w-4" aria-hidden /> PDF
                </a>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <p className="mt-8 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm leading-6 text-ink">
        <strong>How the pair works.</strong> The Main Book builds your mental model — every chapter ends with a
        Key Concepts box you should be able to explain out loud. The Workbook turns each model into muscle:
        labs reference their chapters, checkpoints are observable facts, and the Answer Keys contain complete
        worked solutions (not just answers).
      </p>
    </div>
  );
}
