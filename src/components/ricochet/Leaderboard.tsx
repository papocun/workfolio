'use client';

import { useEffect, useState } from 'react';
import { loadLeaderboard, type Board } from '@/lib/ricochet/api';
import { muted, strong, textButton } from './ui';

/** Lies inside the game's play area, so opening it moves nothing. Fetches when mounted. */
export default function Leaderboard() {
  const [board, setBoard] = useState<Board | 'loading' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    loadLeaderboard()
      .then((b) => current && setBoard(b))
      .catch(() => current && setBoard('failed'));
    return () => void (current = false);
  }, [attempt]);

  const loaded = typeof board === 'object' ? board : null;

  return (
    <div data-testid="leaderboard" className="ricochet-rise absolute inset-3 flex flex-col text-[13px] leading-5">
      {!loaded ? (
        <div role="status" className={`m-auto text-center ${muted}`}>
          {board === 'loading' ? (
            'loading…'
          ) : (
            <>
              <p>could not load the leaderboard</p>
              <button type="button" className={textButton} onClick={() => { setBoard('loading'); setAttempt((n) => n + 1); }}>
                try again
              </button>
            </>
          )}
        </div>
      ) : loaded.entries.length === 0 ? (
        <p className={`m-auto ${muted}`}>no scores yet. be the first.</p>
      ) : (
        <ol
          aria-label="Leaderboard"
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-(--c-accent)"
        >
          {loaded.entries.map((e) => (
            <li
              key={e.rank}
              aria-current={e.you || undefined}
              className={`grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-2 rounded-[6px] px-2 py-1 ${e.you ? 'bg-(--c-accent)/10' : ''}`}
            >
              <span className={`font-mono tabular-nums ${muted}`}>{e.rank}</span>
              <span className={`truncate ${e.you ? 'font-medium text-(--c-accent)' : strong}`}>{e.name}</span>
              <span className={`font-mono tabular-nums ${strong}`}>{e.score}</span>
            </li>
          ))}
        </ol>
      )}
      {loaded && (
        <p className={`mt-2 flex justify-between border-t border-slate-200 px-2 pt-2 dark:border-[#2F3336] ${muted}`}>
          <span>your best</span>
          <span className={`font-mono tabular-nums ${strong}`}>
            {loaded.you ? `${loaded.you.score} · #${loaded.you.rank}` : '–'}
          </span>
        </p>
      )}
    </div>
  );
}
