"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";

export function CopyId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  const short =
    id.length > 14 ? `${id.slice(0, 8)}…${id.slice(-6)}` : id;

  return (
    <button
      onClick={() => {
        void navigator.clipboard.writeText(id);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      title={id}
      className="inline-flex items-center gap-2 rounded border border-border bg-muted px-2.5 py-1 font-mono text-xs transition hover:border-primary/50"
    >
      {short}
      {copied ? (
        <Check className="h-3 w-3 text-emerald-400" />
      ) : (
        <Copy className="h-3 w-3 text-muted-foreground" />
      )}
    </button>
  );
}
