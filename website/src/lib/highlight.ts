// A compact, dependency-free syntax highlighter for the code the curriculum
// contains (html, css, js, bash, yaml, text). Returns spans of classified
// tokens rendered by <CodeBlock>. Not a parser — a fast tokenizer tuned to
// these languages, with fail-safe plain-text fallback.

export type Token = { text: string; kind: TokenKind };
export type TokenKind =
  | "plain" | "comment" | "string" | "tag" | "attr" | "keyword"
  | "number" | "prop" | "selector" | "fn" | "punct";

const KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while",
  "class", "new", "import", "export", "from", "default", "async", "await",
  "try", "catch", "finally", "throw", "typeof", "instanceof", "switch",
  "case", "break", "continue", "this", "null", "undefined", "true", "false",
  "extends", "super", "of", "in", "do", "yield", "delete", "void",
]);

const BASH_KEYWORDS = new Set([
  "cd", "npm", "npx", "git", "node", "mkdir", "cp", "mv", "ls", "rm", "echo",
  "bash", "curl", "code", "soffice", "grep", "push", "commit", "add",
  "install", "run", "ci", "init", "branch", "remote", "checkout", "serve",
]);

export function tokenize(code: string, lang: string): Token[] {
  const l = lang.toLowerCase();
  if (l === "bash" || l === "sh" || l === "shell" || l === "terminal") return tokenizeBash(code);
  if (l === "css") return tokenizeCss(code);
  if (l === "html" || l === "xml") return tokenizeHtml(code);
  if (l === "yaml" || l === "yml") return tokenizeYaml(code);
  return tokenizeJs(code); // js, ts, json, text-ish
}

function tokenizeJs(code: string): Token[] {
  const tokens: Token[] = [];
  let buf = "";
  let i = 0;
  const flush = () => {
    // classify the buffered word run
    buf.split(/(\s+)/).forEach((word) => {
      const bare = word.replace(/[^\w$]/g, "");
      if (!word) return;
      if (KEYWORDS.has(bare)) tokens.push({ text: word, kind: "keyword" });
      else if (/^\d+(\.\d+)?(px|rem|%|ms|s|fr|ch|dvh|vh|vw)?[;\s]*$/.test(word) && /\d/.test(word))
        tokens.push({ text: word, kind: "number" });
      else tokens.push({ text: word, kind: "plain" });
    });
    buf = "";
  };
  while (i < code.length) {
    const ch = code[i];
    const two = code.slice(i, i + 2);
    if (two === "//") {
      flush();
      const end = code.indexOf("\n", i);
      const stop = end === -1 ? code.length : end;
      tokens.push({ text: code.slice(i, stop), kind: "comment" });
      i = stop;
      continue;
    }
    if (two === "/*") {
      flush();
      const end = code.indexOf("*/", i + 2);
      const stop = end === -1 ? code.length : end + 2;
      tokens.push({ text: code.slice(i, stop), kind: "comment" });
      i = stop;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      flush();
      let j = i + 1;
      while (j < code.length && code[j] !== ch) {
        if (code[j] === "\\") j++;
        j++;
      }
      tokens.push({ text: code.slice(i, Math.min(j + 1, code.length)), kind: "string" });
      i = j + 1;
      continue;
    }
    buf += ch;
    i++;
  }
  flush();
  return tokens;
}

function tokenizeBash(code: string): Token[] {
  const tokens: Token[] = [];
  for (const line of code.split("\n")) {
    if (line.trimStart().startsWith("#")) {
      tokens.push({ text: line, kind: "comment" }, { text: "\n", kind: "plain" });
      continue;
    }
    line.split(/(\s+)/).forEach((word) => {
      const bare = word.replace(/[^a-z-]/gi, "").toLowerCase();
      if (!word) return;
      if (BASH_KEYWORDS.has(bare)) tokens.push({ text: word, kind: "keyword" });
      else if (/^["']/.test(word)) tokens.push({ text: word, kind: "string" });
      else tokens.push({ text: word, kind: "plain" });
    });
    tokens.push({ text: "\n", kind: "plain" });
  }
  return tokens;
}

function tokenizeCss(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let buf = "";
  const flush = () => {
    if (!buf) return;
    const t = buf.trim();
    if (t.startsWith("--")) tokens.push({ text: buf, kind: "prop" });
    else if (t.startsWith(".") || t.startsWith("#") || t.includes("@") || t.includes(":"))
      tokens.push({ text: buf, kind: "selector" });
    else tokens.push({ text: buf, kind: "plain" });
    buf = "";
  };
  while (i < code.length) {
    const ch = code[i];
    if (code.slice(i, i + 2) === "/*") {
      flush();
      const end = code.indexOf("*/", i + 2);
      const stop = end === -1 ? code.length : end + 2;
      tokens.push({ text: code.slice(i, stop), kind: "comment" });
      i = stop;
      continue;
    }
    if (ch === "{" || ch === "}" || ch === ";" || ch === "\n") {
      flush();
      tokens.push({ text: ch, kind: "punct" });
      i++;
      continue;
    }
    if (ch === ":") {
      const t = buf.trim();
      tokens.push({ text: buf, kind: /^\s*--/.test(buf) || /^[a-z-]+$/i.test(t) ? "prop" : "plain" });
      buf = "";
      tokens.push({ text: ch, kind: "punct" });
      i++;
      continue;
    }
    buf += ch;
    i++;
  }
  flush();
  return tokens;
}

function tokenizeHtml(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let text = "";
  const flushText = () => {
    if (text) tokens.push({ text, kind: "plain" });
    text = "";
  };
  while (i < code.length) {
    const ch = code[i];
    if (ch === "<") {
      flushText();
      const end = code.indexOf(">", i);
      if (end === -1) {
        text += ch;
        i++;
        continue;
      }
      const tag = code.slice(i, end + 1);
      // Split tag into <name, attrs, >
      const m = tag.match(/^<\/?[a-zA-Z][^\s>]*/);
      if (m) {
        tokens.push({ text: m[0], kind: "tag" });
        const rest = tag.slice(m[0].length, -1); // attributes part
        rest.split(/(\s+)/).forEach((piece) => {
          if (!piece.trim()) {
            tokens.push({ text: piece, kind: "plain" });
          } else if (/^[a-zA-Z-]+=?/.test(piece)) {
            tokens.push({ text: piece, kind: "attr" });
          } else {
            tokens.push({ text: piece, kind: "plain" });
          }
        });
        tokens.push({ text: ">", kind: "punct" });
      } else {
        tokens.push({ text: tag, kind: "punct" }); // closing or comment
      }
      i = end + 1;
      continue;
    }
    text += ch;
    i++;
  }
  flushText();
  return tokens;
}

function tokenizeYaml(code: string): Token[] {
  const tokens: Token[] = [];
  for (const line of code.split("\n")) {
    const t = line.trimStart();
    if (t.startsWith("#")) {
      tokens.push({ text: line, kind: "comment" }, { text: "\n", kind: "plain" });
      continue;
    }
    const m = line.match(/^(\s*-?\s*)([A-Za-z0-9_-]+)(:)(.*)$/);
    if (m) {
      tokens.push({ text: m[1], kind: "plain" }, { text: m[2], kind: "prop" },
        { text: m[3], kind: "punct" });
      const rest = m[4];
      tokens.push({ text: rest, kind: rest.includes("${") || rest.startsWith(" [") ? "plain" : "string" },
        { text: "\n", kind: "plain" });
      continue;
    }
    tokens.push({ text: line, kind: "plain" }, { text: "\n", kind: "plain" });
  }
  return tokens;
}

export const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: "text-ink",
  comment: "text-ink-faint italic",
  string: "text-accent-ink",
  tag: "text-brand-700 font-semibold",
  attr: "text-brand-500",
  keyword: "text-gold-ink font-semibold",
  number: "text-accent-ink",
  prop: "text-brand-700",
  selector: "text-brand-700 font-semibold",
  fn: "text-gold-ink",
  punct: "text-ink-soft",
};
