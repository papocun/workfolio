'use client';

import React, { useRef, useState } from 'react';
import { Check, Copy } from '@keyline-icons/react';

/** A post's code block: scrolls sideways on its own and has a copy button. */
export default function CodeBlock(props: React.ComponentProps<'pre'>) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = ref.current?.innerText ?? '';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (e.g. insecure origin): leave the button as it is.
    }
  };

  return (
    <div className="writing-code group relative">
      <pre ref={ref} {...props} />
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Copied' : 'Copy code'}
        className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200/90 dark:border-[#2F3336] bg-[#FAF9F6] dark:bg-[#16181C] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1D9BF0]"
      >
        {copied ? <Check size={14} strokeWidth={1.75} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.75} aria-hidden="true" />}
      </button>
    </div>
  );
}
