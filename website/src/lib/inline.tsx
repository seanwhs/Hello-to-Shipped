// Inline markup renderer: **bold**, *italic*, `code`.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

const RE = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;

// Repo-style links (part-01-x.md, ../README.md) point at pages on this site.
function ContentLink({ label, target }: { label: string; target: string }) {
  const cls = "font-semibold text-brand-700 underline";
  if (/^https?:/.test(target)) {
    return <a className={cls} href={target} target="_blank" rel="noreferrer noopener">{label}</a>;
  }
  const part = target.match(/(part-[\w-]+)\.md$/);
  if (part) return <Link className={cls} to={`/tutorials/${part[1]}`}>{label}</Link>;
  if (target.endsWith("README.md")) return <Link className={cls} to="/tutorials">{label}</Link>;
  return <>{label}</>;
}

export function InlineText({ text }: { text: string }) {
  const parts = text.split(RE);
  const out: ReactNode[] = [];
  parts.forEach((part, i) => {
    if (!part) return;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      out.push(<ContentLink key={i} label={link[1]} target={link[2]} />);
    } else if (part.startsWith("**") && part.endsWith("**")) {
      out.push(<strong key={i}>{part.slice(2, -2)}</strong>);
    } else if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
      out.push(
        <code
          key={i}
          className="rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-700"
        >
          {part.slice(1, -1)}
        </code>,
      );
    } else if (part.startsWith("*") && part.endsWith("*") && part.length > 1) {
      out.push(<em key={i}>{part.slice(1, -1)}</em>);
    } else {
      out.push(<span key={i}>{part}</span>);
    }
  });
  return <>{out}</>;
}
