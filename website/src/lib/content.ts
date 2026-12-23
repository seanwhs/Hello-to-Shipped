import type { BookData, Manifest } from "@/lib/types";
import manifestJson from "@/content/manifest.json";

export const manifest = manifestJson as Manifest;

const bookCache = new Map<string, Promise<BookData>>();

/** Fetch a book's full JSON content (cached per session). */
export function loadBook(id: string): Promise<BookData> {
  const meta = manifest.books.find((b) => b.id === id);
  if (!meta) return Promise.reject(new Error(`Unknown book: ${id}`));
  let p = bookCache.get(id);
  if (!p) {
    p = fetch(withBaseSafe(meta.jsonFile))
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} for ${meta.jsonFile}`);
        return r.json() as Promise<BookData>;
      })
      .then((data) => {
        // Attach pdf/json paths for download buttons.
        return { ...data, pdfFile: meta.pdfFile } as BookData;
      });
    bookCache.set(id, p);
  }
  return p;
}

function withBaseSafe(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const clean = path.replace(/^\/+/, "");
  return `${base.replace(/\/+$/, "")}/${clean}`;
}

/** Fetch a tutorial's markdown source. */
export async function loadTutorial(file: string): Promise<string> {
  const res = await fetch(withBaseSafe(file));
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${file}`);
  return res.text();
}
