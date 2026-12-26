'use client';

import React, { useEffect, useState } from 'react';
import { ArrowBigUp, Eye } from '@keyline-icons/react';
import { ArrowBigUp as ArrowBigUpFill } from '@keyline-icons/react/fill';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/animate-ui/components/animate/tooltip';

// The upvotes Worker (workers/upvotes). Unset, or unreachable: no button, the post reads as before.
const API = (process.env.NEXT_PUBLIC_UPVOTES_API_URL || '').replace(/\/$/, '');

interface Votes {
  count: number;
  voted: boolean;
  reads: number;
}

// A reader is someone who has used the page and kept it open this long.
const READ_AFTER_MS = 10_000;

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/** Counts this visit as a read once a person has scrolled, tapped or typed and stayed. */
function onRead(count: () => void): () => void {
  const events = ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'];
  let used = false;
  let waited = false;
  const check = () => {
    if (used && waited) count();
  };
  const stop = () => events.forEach((e) => window.removeEventListener(e, use, true));
  function use(event: Event) {
    if (!event.isTrusted) return;
    used = true;
    stop();
    check();
  }
  events.forEach((e) => window.addEventListener(e, use, { capture: true, passive: true }));
  const timer = window.setTimeout(() => {
    waited = true;
    check();
  }, READ_AFTER_MS);
  return () => {
    stop();
    window.clearTimeout(timer);
  };
}

async function request(path: string, init?: RequestInit): Promise<Votes | null> {
  try {
    const res = await fetch(`${API}${path}`, { cache: 'no-store', ...init });
    return res.ok ? ((await res.json()) as Votes) : null;
  } catch {
    return null;
  }
}

export default function Upvote({ slug }: { slug: string }) {
  const [votes, setVotes] = useState<Votes | null>(null);
  const [busy, setBusy] = useState(false);
  // Counts upvotes made in this visit, so the animation plays on a click and not on page load.
  const [burst, setBurst] = useState(0);
  const [added, setAdded] = useState(false);
  const still = useReducedMotion();

  useEffect(() => {
    if (!API) return;
    let live = true;
    request(`/stats?slug=${encodeURIComponent(slug)}`).then((v) => {
      if (live) setVotes(v);
    });
    const stopReading = onRead(() => {
      request('/read', { method: 'POST', body: JSON.stringify({ slug }) }).then((v) => {
        if (live && v) setVotes(v);
      });
    });
    return () => {
      live = false;
      stopReading();
    };
  }, [slug]);

  if (!votes) return null;

  // An upvote is one way: clicking again only replays the jump.
  async function upvote() {
    if (!votes) return;
    setBurst((n) => n + 1);
    setAdded(!votes.voted);
    if (votes.voted) return;
    setBusy(true);
    // Show the vote at once; the Worker's answer corrects it, or it rolls back.
    const before = votes;
    setVotes({ ...before, voted: true, count: before.count + 1 });
    const next = await request('/vote', { method: 'POST', body: JSON.stringify({ slug, voted: true }) });
    setVotes(next ?? before);
    setBusy(false);
  }

  const voteTip = votes.voted ? 'Thanks for the support!' : 'Enjoyed this? Give it an upvote';
  const readTip = votes.reads === 1 ? '1 person has read this' : `${votes.reads.toLocaleString()} people have read this`;
  const item = 'inline-flex items-center gap-1.5 rounded py-1 text-[14px] font-medium tabular-nums transition-colors duration-300';
  const idle = 'text-slate-700 dark:text-[#E7E9EA]';

  return (
    <TooltipProvider openDelay={150} closeDelay={100}>
      <div className="mt-10 sm:mt-12 flex items-center justify-end gap-6">
        <Tooltip side="top">
          <TooltipTrigger asChild>
            <motion.button
              type="button"
              onClick={upvote}
              disabled={busy}
              aria-pressed={votes.voted}
              aria-label={`${voteTip}. ${votes.count} so far`}
              whileTap={still ? undefined : { scale: 0.94 }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[14px] font-medium tabular-nums transition-colors duration-300 cursor-pointer ${
                votes.voted
                  ? 'border-sky-500 bg-sky-500/10 text-sky-500 dark:border-[#1D9BF0] dark:bg-[#1D9BF0]/10 dark:text-[#1D9BF0]'
                  : 'border-slate-300 text-slate-600 hover:border-sky-500 hover:text-sky-500 dark:border-[#2F3336] dark:text-slate-300 dark:hover:border-[#1D9BF0] dark:hover:text-[#1D9BF0]'
              }`}
            >
              <span className="relative inline-flex">
                {/* A ring spreads out and a +1 floats off while the arrow jumps. */}
                {burst > 0 && votes.voted && !still && (
                  <React.Fragment key={burst}>
                    <motion.span
                      aria-hidden="true"
                      className="absolute -inset-1.5 rounded-full border-2 border-current pointer-events-none"
                      initial={{ scale: 0.4, opacity: 0.6 }}
                      animate={{ scale: 2, opacity: 0 }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                    {added && <motion.span
                      aria-hidden="true"
                      className="absolute left-1/2 bottom-full -translate-x-1/2 text-[12px] font-semibold pointer-events-none"
                      initial={{ y: 6, opacity: 0 }}
                      animate={{ y: -14, opacity: [0, 1, 0] }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    >
                      +1
                    </motion.span>}
                  </React.Fragment>
                )}
                <motion.span
                  key={`arrow-${burst}`}
                  className="inline-flex"
                  animate={burst > 0 && votes.voted && !still ? { y: [0, -7, 0], scale: [1, 1.35, 1] } : undefined}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  {votes.voted ? <ArrowBigUpFill size={20} aria-hidden="true" /> : <ArrowBigUp size={20} strokeWidth={1.75} aria-hidden="true" />}
                </motion.span>
              </span>
              <span>Upvote</span>
              {/* The old number leaves upwards as the new one arrives from below. */}
              <span className="relative inline-flex h-[1.25em] min-w-[1ch] justify-center overflow-hidden leading-[1.25em]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={votes.count}
                    initial={still ? false : { y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={still ? undefined : { y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                  >
                    {compact.format(votes.count)}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{voteTip}</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip side="top">
          <TooltipTrigger asChild>
            <span className={`${item} ${idle} cursor-default`} tabIndex={0} role="img" aria-label={readTip}>
              <Eye size={17} strokeWidth={2.25} className="text-[#1D9BF0]" aria-hidden="true" />
              {compact.format(votes.reads)}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p>{readTip}</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
