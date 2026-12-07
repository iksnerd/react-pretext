"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="shrink-0 border border-ink/30 px-3 py-1.5 text-[14px] leading-none transition-colors hover:border-ink hover:bg-ink hover:text-paper"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
