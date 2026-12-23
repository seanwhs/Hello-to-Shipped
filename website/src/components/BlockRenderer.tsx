import { useState, useEffect } from "react";
import { Lightbulb, AlertTriangle, Info, OctagonAlert, Compass, Star, CheckCircle2 } from "lucide-react";
import type { Block } from "@/lib/types";
import { InlineText } from "@/lib/inline";
import { tokenize, TOKEN_CLASS } from "@/lib/highlight";
import { withBase, cn } from "@/lib/utils";
import { CHECKLIST_KEY } from "@/lib/types";

const LANG_LABEL: Record<string, string> = {
  html: "HTML", css: "CSS", js: "JavaScript", bash: "Terminal",
  text: "Plain text", yaml: "YAML", json: "JSON",
};

const CALLOUT_STYLE: Record<string, { ring: string; bg: string; icon: typeof Info; label: string }> = {
  tip: { ring: "border-brand-500", bg: "bg-brand-50", icon: Lightbulb, label: "TIP" },
  note: { ring: "border-brand-300", bg: "bg-brand-50/60", icon: Info, label: "NOTE" },
  warn: { ring: "border-accent", bg: "bg-accent-soft/40", icon: AlertTriangle, label: "WARNING" },
  trap: { ring: "border-accent", bg: "bg-accent-soft/40", icon: OctagonAlert, label: "TRAP" },
  four: { ring: "border-gold", bg: "bg-gold-soft/50", icon: Compass, label: "FRAMEWORK" },
};

function CodeBlock({ lang, title, code }: { lang: string; title?: string; code: string }) {
  return (
    <div className="mb-5 overflow-hidden rounded-lg border border-brand-500/60">
      <div className="flex items-center gap-2 bg-brand-500 px-4 py-1.5">
        <span className="text-xs font-bold tracking-wide text-white">
          {LANG_LABEL[lang] ?? lang.toUpperCase()}
        </span>
        {title && <span className="truncate text-xs text-brand-100">· {title}</span>}
      </div>
      <pre className="overflow-x-auto bg-[#F6F3EC] px-4 py-3 text-[13px] leading-relaxed">
        <code className="font-mono">
          {tokenize(code, lang).map((tk, i) => (
            <span key={i} className={TOKEN_CLASS[tk.kind]}>
              {tk.text}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

/** Interactive checklist with persisted state (workbook self-review lists). */
function Checklist({ id, items }: { id: string; items: string[] }) {
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));

  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem(CHECKLIST_KEY) ?? "{}") as Record<string, boolean[]>;
      if (Array.isArray(all[id])) setChecked(all[id]);
    } catch { /* fresh state on parse failure */ }
  }, [id]);

  const toggle = (i: number) => {
    setChecked((prev) => {
      const next = prev.map((v, idx) => (idx === i ? !v : v));
      try {
        const all = JSON.parse(localStorage.getItem(CHECKLIST_KEY) ?? "{}") as Record<string, boolean[]>;
        all[id] = next;
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(all));
      } catch { /* persistence is best-effort */ }
      return next;
    });
  };

  const done = checked.filter(Boolean).length;
  return (
    <div className="mb-5 rounded-xl border border-brand-200 bg-white p-4">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-700">
        Self-review checklist · {done}/{items.length}
      </p>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i}>
            <button
              onClick={() => toggle(i)}
              className="flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-brand-50"
              aria-pressed={checked[i]}
            >
              <CheckCircle2
                className={cn(
                  "mt-0.5 h-5 w-5 shrink-0 transition-colors",
                  checked[i] ? "text-brand-500" : "text-ink/20",
                )}
                aria-hidden
              />
              <span className={cn("text-sm leading-6", checked[i] ? "text-ink-soft line-through" : "text-ink")}>
                <InlineText text={item} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BlockRenderer({ blocks, chapterId }: { blocks: Block[]; chapterId?: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        const key = `${chapterId ?? "blk"}-${i}`;
        switch (b.t) {
          case "p":
            return <p key={key}><InlineText text={b.text} /></p>;
          case "h2":
            return (
              <h2 key={key} className="mt-10 mb-3 border-b border-brand-100 pb-2 text-2xl font-bold text-ink">
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={key} className="mt-8 mb-2 text-xl font-semibold text-brand-700">
                {b.text}
              </h3>
            );
          case "list":
            return b.ordered ? (
              <ol key={key} className="mb-4 list-decimal space-y-1.5 pl-6">
                {b.items.map((it, ii) => (
                  <li key={ii} className="leading-7"><InlineText text={it} /></li>
                ))}
              </ol>
            ) : (
              <ul key={key} className="mb-4 list-disc space-y-1.5 pl-6">
                {b.items.map((it, ii) => (
                  <li key={ii} className="leading-7"><InlineText text={it} /></li>
                ))}
              </ul>
            );
          case "code":
            return <CodeBlock key={key} lang={b.lang} title={b.title} code={b.code} />;
          case "table":
            return (
              <div key={key} className="mb-5">
                {b.caption && (
                  <p className="mb-2 text-sm font-bold text-ink">
                    <InlineText text={b.caption} />
                  </p>
                )}
                <div className="overflow-x-auto rounded-lg border border-ink/10">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-brand-500 text-left text-white">
                        {b.headers.map((h, hi) => (
                          <th key={hi} className="whitespace-nowrap px-3 py-2 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {b.rows.map((row, ri) => (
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
                </div>
              </div>
            );
          case "callout": {
            const S = CALLOUT_STYLE[b.variant] ?? CALLOUT_STYLE.note;
            const Icon = S.icon;
            return (
              <aside key={key} className={cn("mb-5 rounded-xl border-l-4 p-4", S.ring, S.bg)}>
                <p className="mb-1.5 flex items-center gap-2 text-sm font-bold text-ink">
                  <Icon className="h-4 w-4 text-brand-700" aria-hidden />
                  <span className="text-xs tracking-wide text-brand-700">{S.label}</span>
                  <span>{b.title}</span>
                </p>
                {b.body && (
                  <p className="mb-1 text-sm leading-6 text-ink"><InlineText text={b.body} /></p>
                )}
                {b.items && (
                  <ol className="ml-1 list-decimal space-y-1 pl-4 text-sm leading-6 text-ink">
                    {b.items.map((it, ii) => (
                      <li key={ii}><InlineText text={it} /></li>
                    ))}
                  </ol>
                )}
              </aside>
            );
          }
          case "keybox":
            return (
              <aside key={key} className="mb-6 rounded-xl border-y-4 border-brand-500 bg-brand-50 p-5">
                <p className="mb-2 flex items-center gap-2 text-sm font-bold text-brand-700">
                  <Star className="h-4 w-4" aria-hidden /> KEY CONCEPTS
                </p>
                <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-ink">
                  {b.points.map((pt, ii) => (
                    <li key={ii}><InlineText text={pt} /></li>
                  ))}
                </ul>
              </aside>
            );
          case "checklist":
            return <Checklist key={key} id={`${chapterId ?? "check"}-${i}`} items={b.items} />;
          case "figure":
            return (
              <figure key={key} className="mb-6 text-center">
                <img
                  src={withBase(`assets/${b.src}`)}
                  alt={b.caption}
                  loading="lazy"
                  className="mx-auto max-w-full rounded-lg"
                  style={{ maxWidth: Math.min(b.width ?? 460, 560) }}
                />
                <figcaption className="mt-2 text-sm italic text-ink-soft">
                  <InlineText text={b.caption} />
                </figcaption>
              </figure>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
