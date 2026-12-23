// Minimal Markdown renderer for the tutorial series (.md files).
// Supports: headings (#..###), paragraphs, bold/italic/inline code, fenced
// code blocks with highlighting, bullet/ordered lists, tables, blockquotes,
// horizontal rules, and [links](targets). Written for this curriculum's
// markdown — no external parser, deterministic output.

import { Fragment, type ReactNode } from "react";
import { InlineText } from "@/lib/inline";
import { tokenize, TOKEN_CLASS } from "@/lib/highlight";

interface MdBlock {
  kind: "h1" | "h2" | "h3" | "p" | "ul" | "ol" | "code" | "table" | "quote" | "hr";
  text?: string;
  items?: string[];
  lang?: string;
  title?: string;
  code?: string;
  headers?: string[];
  rows?: string[][];
}

function parse(md: string): MdBlock[] {
  const lines = md.split("\n");
  const blocks: MdBlock[] = [];
  let i = 0;

  const isTableSep = (l: string) => /^\s*\|[\s:|-]+\|\s*$/.test(l);

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const meta = line.slice(3).trim();
      const mLang = meta.match(/^(\w+)/);
      const mTitle = meta.match(/title:\s*(.+)$/);
      let code = "";
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        code += lines[i] + "\n";
        i++;
      }
      i++; // closing fence
      blocks.push({ kind: "code", lang: mLang?.[1] ?? "text", title: mTitle?.[1]?.trim(), code: code.replace(/\n$/, "") });
      continue;
    }

    if (/^#{1,3}\s/.test(line)) {
      const level = line.match(/^#+/)?.[0].length ?? 1;
      const text = line.replace(/^#+\s/, "");
      blocks.push({ kind: level === 1 ? "h1" : level === 2 ? "h2" : "h3", text });
      i++;
      continue;
    }

    if (/^\s*---+\s*$/.test(line)) {
      blocks.push({ kind: "hr" });
      i++;
      continue;
    }

    if (line.startsWith(">")) {
      let text = "";
      while (i < lines.length && lines[i].startsWith(">")) {
        text += lines[i].replace(/^>\s?/, "") + "\n";
        i++;
      }
      blocks.push({ kind: "quote", text: text.trim() });
      continue;
    }

    if (line.trimStart().startsWith("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const parseRow = (l: string) =>
        l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trimStart().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ kind: "table", headers, rows });
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
        // continuation lines (indented, non-list) append to last item
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i])) {
          items[items.length - 1] += " " + lines[i].trim();
          i++;
        }
      }
      blocks.push({ kind: "ul", items });
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ""));
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*\d+[.)]\s+/.test(lines[i])) {
          items[items.length - 1] += " " + lines[i].trim();
          i++;
        }
      }
      blocks.push({ kind: "ol", items });
      continue;
    }

    if (line.trim() === "") {
      i++;
      continue;
    }

    // paragraph: collect until blank line or structural start
    let para = "";
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("```") &&
      !lines[i].startsWith(">") &&
      !/^\s*([-*]|\d+[.)])\s+/.test(lines[i]) &&
      !lines[i].trimStart().startsWith("|")
    ) {
      para += (para ? " " : "") + lines[i].trim();
      i++;
    }
    if (para) blocks.push({ kind: "p", text: para });
    else i++;
  }
  return blocks;
}

/** Render a tutorial's markdown into React nodes. */
export function renderMarkdown(md: string): ReactNode[] {
  const blocks = parse(md);
  const out: ReactNode[] = [];
  blocks.forEach((b, bi) => {
    const key = `md-${bi}`;
    switch (b.kind) {
      case "h1":
        out.push(
          <h1 key={key} className="mt-10 mb-4 text-3xl font-bold tracking-tight text-brand-700 first:mt-0">
            {b.text}
          </h1>,
        );
        break;
      case "h2":
        out.push(
          <h2 key={key} className="mt-10 mb-3 border-b border-brand-100 pb-2 text-2xl font-bold text-ink">
            {b.text}
          </h2>,
        );
        break;
      case "h3":
        out.push(
          <h3 key={key} className="mt-8 mb-2 text-xl font-semibold text-brand-700">
            {b.text}
          </h3>,
        );
        break;
      case "p":
        out.push(
          <p key={key} className="mb-4 leading-7 text-ink">
            <InlineText text={b.text ?? ""} />
          </p>,
        );
        break;
      case "ul":
        out.push(
          <ul key={key} className="mb-4 list-disc space-y-1.5 pl-6 text-ink">
            {(b.items ?? []).map((it, ii) => (
              <li key={ii} className="leading-7">
                <InlineText text={it} />
              </li>
            ))}
          </ul>,
        );
        break;
      case "ol":
        out.push(
          <ol key={key} className="mb-4 list-decimal space-y-1.5 pl-6 text-ink">
            {(b.items ?? []).map((it, ii) => (
              <li key={ii} className="leading-7">
                <InlineText text={it} />
              </li>
            ))}
          </ol>,
        );
        break;
      case "code":
        out.push(
          <div key={key} className="mb-5 overflow-hidden rounded-lg border border-brand-500/60">
            <div className="flex items-center gap-2 bg-brand-500 px-4 py-1.5">
              <span className="text-xs font-bold tracking-wide text-white">
                {(b.lang ?? "text").toUpperCase()}
              </span>
              {b.title && <span className="truncate text-xs text-brand-100">· {b.title}</span>}
            </div>
            <pre className="overflow-x-auto bg-[#F6F3EC] px-4 py-3 text-[13px] leading-relaxed">
              <code className="font-mono">
                {tokenize(b.code ?? "", b.lang ?? "text").map((tk, ti) => (
                  <span key={ti} className={TOKEN_CLASS[tk.kind]}>
                    {tk.text}
                  </span>
                ))}
              </code>
            </pre>
          </div>,
        );
        break;
      case "table":
        out.push(
          <div key={key} className="mb-5 overflow-x-auto rounded-lg border border-ink/10">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-brand-500 text-left text-white">
                  {(b.headers ?? []).map((h, hi) => (
                    <th key={hi} className="whitespace-nowrap px-3 py-2 font-semibold">
                      <InlineText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(b.rows ?? []).map((row, ri) => (
                  <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-brand-50/60"}>
                    {row.map((c, ci) => (
                      <td key={ci} className="border-t border-ink/10 px-3 py-2 align-top leading-6">
                        <InlineText text={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
        break;
      case "quote":
        out.push(
          <blockquote key={key} className="mb-4 rounded-r-lg border-l-4 border-accent bg-accent-soft/50 px-4 py-3 leading-7 text-ink">
            {b.text?.split("\n\n").map((p, pi) => (
              <p key={pi} className="mb-1 last:mb-0">
                <InlineText text={p} />
              </p>
            ))}
          </blockquote>,
        );
        break;
      case "hr":
        out.push(<hr key={key} className="my-8 border-ink/10" />);
        break;
    }
  });
  return [<Fragment key="md-root">{out}</Fragment>];
}
