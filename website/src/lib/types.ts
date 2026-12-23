// Shared content types — the same block model the books are authored with.
// The website consumes JSON exports of the book content (public/content/books).

export type InlineText = string; // supports **bold**, *italic*, `code`

export type Block =
  | { t: "p"; text: InlineText }
  | { t: "h2"; text: string }
  | { t: "h3"; text: string }
  | { t: "list"; ordered: boolean; items: InlineText[] }
  | { t: "code"; lang: string; title?: string; code: string }
  | { t: "table"; caption?: string; headers: string[]; rows: string[][] }
  | { t: "callout"; variant: string; title: string; body?: string; items?: string[] }
  | { t: "keybox"; points: InlineText[] }
  | { t: "checklist"; items: InlineText[] }
  | { t: "figure"; src: string; caption: string; width?: number };

export interface BookChapter {
  id: string;
  n: number;
  part: string;
  title: string;
  kicker?: string;
  blocks: Block[];
}

export interface BookFrontSection {
  title: string;
  blocks: Block[];
}

export interface BookAppendix {
  id: string;
  title: string;
  blocks: Block[];
}

export interface BookData {
  id: string;
  title: string;
  subtitle: string;
  kind: "main" | "workbook";
  author: string;
  edition: string;
  front: BookFrontSection[];
  chapters: BookChapter[];
  appendices?: BookAppendix[];
}

export interface BookMeta {
  id: string;
  kind: "main" | "workbook";
  title: string;
  subtitle: string;
  chapters: number;
  jsonFile: string; // relative to BASE_URL, e.g. "content/books/main-book.json"
  pdfFile: string;
  pages: number;
  minutes: number;
}

export interface TutorialMeta {
  id: string;
  part: number;
  title: string;
  file: string; // e.g. "content/tutorials/part-00-introduction.md"
  minutes: number;
}

export interface LibraryItem {
  id: string;
  title: string;
  category: "book" | "doc" | "comic" | "video" | "story" | "link";
  description?: string;
  file?: string; // seeded items: path relative to BASE_URL
  url?: string; // video links
  size?: number; // bytes (user uploads)
  mime?: string;
  addedAt?: string;
  source: "seeded" | "user";
}

export interface Manifest {
  series: string;
  tagline: string;
  author: string;
  books: BookMeta[];
  tutorials: TutorialMeta[];
  comics: { id: string; title: string; caption: string; file: string }[];
  links: { id: string; title: string; url: string; category: string; description: string }[];
  videos: { id: string; title: string; url: string; category: string; description: string }[];
  stories: { id: string; title: string; description: string; text: string }[];
}

// localStorage keys for reader progress + checklist state
export const PROGRESS_KEY = "fhts.progress.v1";
export const CHECKLIST_KEY = "fhts.checklists.v1";
