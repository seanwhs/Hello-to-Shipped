import { useEffect, useMemo, useState } from "react";
import {
  Download, FileImage, FileText, Film, Link2, NotebookPen, Search,
  Trash2, Upload, BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { deleteUserItem, listUserItems, putUserItem, uid } from "@/lib/db";
import { manifest } from "@/lib/content";
import { withBase, formatBytes, cn } from "@/lib/utils";
import type { LibraryItem } from "@/lib/types";

type UserItem = LibraryItem & { blob?: Blob };

const CATEGORY_META: Record<LibraryItem["category"], { label: string; icon: typeof FileText; ring: string }> = {
  book: { label: "Book", icon: BookOpen, ring: "bg-brand-100 text-brand-700" },
  doc: { label: "Document", icon: FileText, ring: "bg-brand-100 text-brand-700" },
  comic: { label: "Comic", icon: FileImage, ring: "bg-gold-soft text-gold-ink" },
  video: { label: "Video", icon: Film, ring: "bg-accent-soft text-accent-ink" },
  story: { label: "Story", icon: NotebookPen, ring: "bg-gold-soft text-gold-ink" },
  link: { label: "Link", icon: Link2, ring: "bg-accent-soft text-accent-ink" },
};

const ACCEPTED = ".docx,.pdf,.md,.txt,.png,.jpg,.jpeg,.gif,.webp,.mp4";

function inferCategory(file: File): LibraryItem["category"] | null {
  const n = file.name.toLowerCase();
  if (n.endsWith(".docx") || n.endsWith(".pdf")) return "book";
  if (n.endsWith(".md") || n.endsWith(".txt")) return "doc";
  if (/\.(png|jpe?g|gif|webp)$/.test(n)) return "comic";
  if (n.endsWith(".mp4")) return "video";
  return null;
}

function seededItems(): LibraryItem[] {
  const items: LibraryItem[] = [];
  for (const c of manifest.comics) {
    items.push({ id: c.id, title: c.title, category: "comic", description: c.caption, file: c.file, source: "seeded" });
  }
  for (const v of manifest.videos) {
    items.push({ id: v.id, title: v.title, category: "video", url: v.url, description: `${v.category} · ${v.description}`, source: "seeded" });
  }
  for (const l of manifest.links) {
    items.push({ id: l.id, title: l.title, category: "link", url: l.url, description: `Reading · ${l.description}`, source: "seeded" });
  }
  for (const s of manifest.stories) {
    items.push({ id: s.id, title: s.title, category: "story", description: s.description, source: "seeded" });
  }
  return items;
}

export function LibraryPage() {
  const [userItems, setUserItems] = useState<UserItem[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | LibraryItem["category"]>("all");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [detail, setDetail] = useState<UserItem | LibraryItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Load user items from IndexedDB on mount.
  useEffect(() => {
    listUserItems()
      .then(setUserItems)
      .catch(() => setNotice("IndexedDB unavailable — uploads will not persist in this browser."));
  }, []);

  const all = useMemo<LibraryItem[]>(
    () => [...userItems.map(({ blob, ...meta }) => meta), ...seededItems()],
    [userItems],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((it) => {
      const catOk = category === "all" || it.category === category;
      const qOk = !q || `${it.title} ${it.description ?? ""}`.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [all, query, category]);

  const handleUpload = async (files: FileList | null) => {
    if (!files) return;
    const stored: UserItem[] = [];
    for (const file of Array.from(files)) {
      const cat = inferCategory(file);
      if (!cat) {
        setNotice(`Skipped "${file.name}" — supported: .docx .pdf .md .txt images .mp4`);
        continue;
      }
      const item: UserItem = {
        id: uid(),
        title: file.name.replace(/\.[^.]+$/, ""),
        category: cat,
        description: `${cat === "book" ? "Uploaded book" : cat === "doc" ? "Uploaded doc" : cat === "comic" ? "Uploaded comic" : "Uploaded video"} · ${formatBytes(file.size)}`,
        size: file.size,
        mime: file.type,
        addedAt: new Date().toISOString(),
        source: "user",
        blob: file,
      };
      await putUserItem(item);
      stored.push(item);
    }
    if (stored.length > 0) {
      setUserItems(await listUserItems());
      setNotice(`Added ${stored.length} item${stored.length > 1 ? "s" : ""} to your library (saved in this browser via IndexedDB).`);
    }
  };

  const remove = async (id: string) => {
    await deleteUserItem(id);
    setUserItems(await listUserItems());
    setDetail(null);
    setNotice("Item removed from your library.");
  };

  // Manifest export: seeded + user metadata; user file data as data URLs when small.
  const exportManifest = async () => {
    const payloadItems = await Promise.all(
      userItems.map(async ({ blob, ...meta }) => {
        if (blob && blob.size <= 512 * 1024) {
          const dataUrl = await new Promise<string>((resolve) => {
            const fr = new FileReader();
            fr.onload = () => resolve(String(fr.result));
            fr.readAsDataURL(blob);
          });
          return { ...meta, dataUrl };
        }
        return meta;
      }),
    );
    const payload = {
      exportedAt: new Date().toISOString(),
      note: "User library export for the hello-to-shipped learning hub. Commit to the repo or re-import on another device.",
      userItems: payloadItems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "library-manifest.json";
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Manifest exported — commit it to the repo to share your library.");
  };

  const importManifest = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text()) as {
        userItems?: (LibraryItem & { dataUrl?: string })[];
      };
      let count = 0;
      for (const it of data.userItems ?? []) {
        let blob: Blob | undefined;
        if (it.dataUrl?.startsWith("data:")) {
          const res = await fetch(it.dataUrl);
          blob = await res.blob();
        }
        const { dataUrl, ...meta } = it;
        await putUserItem({ ...meta, source: "user", blob });
        count++;
      }
      setUserItems(await listUserItems());
      setNotice(`Imported ${count} item${count === 1 ? "" : "s"} from the manifest.`);
    } catch {
      setNotice("Import failed — the file must be a library manifest exported from this page.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-8 max-w-3xl">
        <Badge variant="secondary" className="mb-3">Uploader · IndexedDB · manifest export/import</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Community Library</h1>
        <p className="mt-3 leading-7 text-ink-soft">
          Browse the seeded library — concept comics from the books, videos, reading links, and learning
          stories — or add your own books (.docx/.pdf), documents (.md/.txt), comics (images), videos
          (.mp4/links), and stories. Uploads persist in your browser via IndexedDB and can be exported as a
          JSON manifest to commit back to the repository.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the library…"
            aria-label="Search library"
            className="pl-9"
          />
        </div>
        <Tabs value={category} onValueChange={(v) => setCategory(v as typeof category)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            {(Object.keys(CATEGORY_META) as LibraryItem["category"][]).map((c) => (
              <TabsTrigger key={c} value={c}>{CATEGORY_META[c].label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex gap-2">
          <Button onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" aria-hidden /> Upload
          </Button>
          <Button variant="outline" onClick={exportManifest}>
            <Download className="h-4 w-4" aria-hidden /> Export
          </Button>
          <label className="inline-flex">
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(e) => importManifest(e.target.files?.[0])}
              aria-label="Import manifest JSON"
            />
            <span className="inline-flex h-10 cursor-pointer items-center rounded-full border border-brand-300 px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50">
              Import
            </span>
          </label>
        </div>
      </div>

      {notice && (
        <p className="mb-6 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((it) => {
          const M = CATEGORY_META[it.category];
          const Icon = M.icon;
          return (
            <Card key={it.id} className="animate-rise-in">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", M.ring)}>
                    <Icon className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <Badge variant={it.source === "user" ? "accent" : "muted"}>
                    {it.source === "user" ? "Yours" : "Seeded"}
                  </Badge>
                </div>
                <CardTitle className="mt-2 text-base">{it.title}</CardTitle>
                {it.description && (
                  <p className="line-clamp-3 text-sm leading-6 text-ink-soft">{it.description}</p>
                )}
              </CardHeader>
              <CardFooter>
                <Button variant="secondary" size="sm" onClick={() => setDetail(it)}>
                  Open
                </Button>
              </CardFooter>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <p className="col-span-full rounded-xl border border-dashed border-brand-300 p-8 text-center text-sm text-ink-soft">
            Nothing matches “{query}” in this category. Try clearing the search, or upload something of your own.
          </p>
        )}
      </div>

      {/* Upload dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to your library</DialogTitle>
            <DialogDescription>
              Books (.docx/.pdf), documents (.md/.txt), comics (images), and videos (.mp4) are stored in
              this browser via IndexedDB. Links and stories can be added on the Talk to a curator basis via
              the manifest — or paste them as a story below.
            </DialogDescription>
          </DialogHeader>
          <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-brand-300 bg-brand-50/50 px-6 py-10 text-center transition-colors hover:bg-brand-50">
            <Upload className="mb-2 h-6 w-6 text-brand-500" aria-hidden />
            <span className="text-sm font-semibold text-ink">Click to choose files</span>
            <span className="mt-1 text-xs text-ink-faint">Accepted: {ACCEPTED.replaceAll(",", " · ")}</span>
            <input
              type="file"
              multiple
              accept={ACCEPTED}
              className="sr-only"
              onChange={(e) => {
                void handleUpload(e.target.files);
                setUploadOpen(false);
              }}
            />
          </label>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setUploadOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail dialog */}
      <Dialog open={detail !== null} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent>
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>{detail.title}</DialogTitle>
                <DialogDescription>
                  {CATEGORY_META[detail.category].label} ·{" "}
                  {detail.source === "user" ? "uploaded by you" : "seeded with the curriculum"}
                  {detail.size ? ` · ${formatBytes(detail.size)}` : ""}
                </DialogDescription>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto rounded-lg border border-ink/10 bg-white p-4 text-sm leading-6 text-ink">
                {detail.category === "comic" && detail.file && (
                  <img src={withBase(detail.file)} alt={detail.title} className="mx-auto max-w-full rounded-lg" loading="lazy" />
                )}
                {detail.category === "story" && manifest.stories.find((s) => s.id === detail.id)?.text}
                {detail.category === "video" && (
                  <p>
                    {detail.url?.includes("youtube.com/watch?v=") && (
                      <iframe
                        className="mb-3 aspect-video w-full rounded-lg"
                        src={`https://www.youtube-nocookie.com/embed/${new URL(detail.url).searchParams.get("v")}`}
                        title={detail.title}
                        allow="encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                      />
                    )}
                    {detail.description}
                    {detail.url && (
                      <>
                        <br />
                        <a className="font-semibold text-brand-700 hover:underline" href={detail.url} target="_blank" rel="noreferrer noopener">
                          Watch on YouTube ↗
                        </a>
                      </>
                    )}
                  </p>
                )}
                {detail.category === "book" && (
                  <p className="text-ink-soft">
                    Books uploaded here stay in your browser. The curriculum's own books live in
                    {" "}<strong>Books</strong> — readable online with direct PDF downloads.
                  </p>
                )}
                {detail.category === "doc" && detail.file && (
                  <a className="font-semibold text-brand-700 hover:underline" href={withBase(detail.file)} target="_blank" rel="noreferrer noopener">
                    Open the document ↗
                  </a>
                )}
                {detail.category === "link" && detail.url && (
                  <a className="font-semibold text-brand-700 hover:underline" href={detail.url} target="_blank" rel="noreferrer noopener">
                    Open link ↗
                  </a>
                )}
              </div>
              <DialogFooter>
                {detail.source === "user" && (
                  <Button variant="outline" onClick={() => remove(detail.id)}>
                    <Trash2 className="h-4 w-4" aria-hidden /> Remove
                  </Button>
                )}
                <Button variant="ghost" onClick={() => setDetail(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
