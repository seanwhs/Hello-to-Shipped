// Inline markup renderer: **bold**, *italic*, `code`.
import type { ReactNode } from "react";

const RE = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;

export function InlineText({ text }: { text: string }) {
  const parts = text.split(RE);
  const out: ReactNode[] = [];
  parts.forEach((part, i) => {
    if (!part) return;
    if (part.startsWith("**") && part.endsWith("**")) {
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
