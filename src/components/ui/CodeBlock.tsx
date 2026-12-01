import { useState } from "react";

export type CodeLang = "bash" | "json" | "toml" | "text";

type TokenKind = "command" | "flag" | "string" | "key" | "number" | "comment" | "punct";

// Small regex highlighter for the few snippets on the MCP guide. Rules are
// tried in order at each position; anything unmatched is plain text.
const RULES: Record<CodeLang, [TokenKind, RegExp][]> = {
  bash: [
    ["comment", /#.*/y],
    ["command", /(?<=^|\n)[a-z][\w-]*/y],
    ["flag", /(?<=\s)--?[a-z][\w-]*/y],
    ["string", /https?:\/\/\S+|"[^"\n]*"|'[^'\n]*'/y],
  ],
  json: [
    ["key", /"[^"\n]*"(?=\s*:)/y],
    ["string", /"[^"\n]*"/y],
    ["number", /-?\d+(?:\.\d+)?/y],
    ["punct", /[{}[\],:]/y],
  ],
  toml: [
    ["comment", /#.*/y],
    ["key", /\[[^\]\n]*\]|[\w.-]+(?=\s*=)/y],
    ["string", /"[^"\n]*"/y],
    ["punct", /=/y],
  ],
  text: [],
};

const TOKEN_CLASS: Record<TokenKind, string> = {
  command: "text-violet-700 dark:text-violet-300 font-medium",
  flag: "text-amber-700 dark:text-amber-300",
  string: "text-emerald-700 dark:text-emerald-300",
  key: "text-sky-700 dark:text-sky-300",
  number: "text-orange-700 dark:text-orange-300",
  comment: "text-zinc-400 dark:text-white/40 italic",
  punct: "text-zinc-400 dark:text-white/40",
};

function tokenize(code: string, lang: CodeLang) {
  const tokens: { kind: TokenKind | null; text: string }[] = [];
  let pos = 0;

  const push = (kind: TokenKind | null, text: string) => {
    const last = tokens[tokens.length - 1];

    if (kind === null && last?.kind === null) last.text += text;
    else tokens.push({ kind, text });
  };

  while (pos < code.length) {
    let matched = false;

    for (const [kind, pattern] of RULES[lang]) {
      pattern.lastIndex = pos;
      const match = pattern.exec(code);

      if (!match || match[0] === "") continue;
      push(kind, match[0]);
      pos += match[0].length;
      matched = true;
      break;
    }

    if (!matched) {
      push(null, code[pos]);
      pos++;
    }
  }

  return tokens;
}

// Code block with a label bar (e.g. "Terminal" or a file name) and a copy button
export function CodeBlock({
  code,
  lang = "text",
  label,
}: {
  code: string;
  lang?: CodeLang;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this:", code);
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-black/5 dark:border-white/10 bg-black/[0.04] dark:bg-black/30">
      <div className="flex items-center justify-between gap-3 pl-4 pr-1.5 h-9 border-b border-black/5 dark:border-white/10">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 dark:text-white/50 truncate">
          {label ?? lang}
        </span>
        <button
          onClick={handleCopy}
          className="h-7 px-3 rounded-full text-[11px] font-semibold text-zinc-700 hover:text-zinc-900 hover:bg-black/5 dark:text-white/70 dark:hover:text-white dark:hover:bg-white/10 transition-colors flex-shrink-0"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre
        className={`px-4 py-3 text-zinc-800 dark:text-white/85 ${lang === "json" || lang === "toml" ? "whitespace-pre overflow-x-auto no-scrollbar" : "whitespace-pre-wrap break-words"}`}
      >
        <code
          className={
            lang === "text"
              ? "font-sans text-sm leading-relaxed"
              : "font-mono text-[12.5px] leading-relaxed"
          }
        >
          {tokenize(code, lang).map((token, i) =>
            token.kind ? (
              <span key={i} className={TOKEN_CLASS[token.kind]}>
                {token.text}
              </span>
            ) : (
              token.text
            ),
          )}
        </code>
      </pre>
    </div>
  );
}
