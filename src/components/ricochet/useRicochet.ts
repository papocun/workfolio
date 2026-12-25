'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import { loadBest, rankedEnabled, startSession, submitRun, type Verdict } from '@/lib/ricochet/api';
import { feedbackMs, GAME_MS, PREVIEW_MS } from '@/lib/ricochet/config';
import { freshSeed } from '@/lib/ricochet/generator';
import { idle, reduce } from '@/lib/ricochet/machine';
import { replay } from '@/lib/ricochet/score';
import { EMPTY, getSnapshot, subscribe, update } from '@/lib/ricochet/storage';

/** What became of a finished run. local: no server verdict, judged by this browser. */
export type Outcome =
  | { kind: 'checking' }
  | { kind: 'local'; newPersonal: boolean }
  | ({ kind: 'server'; sessionId: string } & Verdict);

/** A tap this soon after the end was aimed at the game, not at Restart. */
const RESTART_GUARD_MS = 300;

export function useRicochet() {
  const data = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const [state, dispatch] = useReducer(reduce, idle);
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'checking' });

  const origin = useRef(0);
  // Bumped by every start and by unmounting, so late server replies are ignored.
  const run = useRef(0);
  const handled = useRef(-1);
  const endedAt = useRef(-Infinity);
  // Seeds of this visit's runs, so a practice run does not open like the last ones.
  const recent = useRef<number[]>([]);
  const clock = useCallback(() => performance.now() - origin.current, []);

  const { phase, run: runNumber, puzzle, seed, sessionId, answers, shownAt, last } = state;

  useEffect(() => {
    if (!rankedEnabled) return;
    loadBest().catch(() => {});
  }, []);

  const start = useCallback(async () => {
    if (performance.now() - endedAt.current < RESTART_GUARD_MS) return;
    const id = ++run.current;
    setOutcome({ kind: 'checking' });
    dispatch({ type: 'request' });
    let session: { seed: number; sessionId: string } | null = null;
    if (rankedEnabled) session = await startSession().catch(() => null);
    if (id !== run.current) return;
    const seed = session?.seed ?? freshSeed(recent.current);
    recent.current = [...recent.current, seed].slice(-8);
    origin.current = performance.now();
    dispatch({
      type: 'begin',
      seed,
      sessionId: session?.sessionId ?? null,
    });
  }, []);

  const answer = useCallback(
    (port: number) => {
      const at = clock();
      // The deadline is checked here too: a timer can fire late.
      if (at > GAME_MS) dispatch({ type: 'expire' });
      else dispatch({ type: 'answer', port, at });
    },
    [clock],
  );

  // Nothing may outlive the component.
  useEffect(() => () => void run.current++, []);

  useEffect(() => {
    if (phase !== 'previewing') return;
    const timer = setTimeout(() => dispatch({ type: 'hide' }), shownAt + PREVIEW_MS - clock());
    return () => clearTimeout(timer);
  }, [phase, runNumber, shownAt, clock]);

  useEffect(() => {
    if (phase !== 'feedback' || !last) return;
    const timer = setTimeout(() => dispatch({ type: 'next', at: clock() }), feedbackMs(last.correct, puzzle!.trace.path.length + 1));
    return () => clearTimeout(timer);
  }, [phase, runNumber, last, puzzle, clock]);

  const running = phase === 'previewing' || phase === 'predicting' || phase === 'feedback';
  useEffect(() => {
    if (!running) return;
    const check = () => clock() >= GAME_MS && dispatch({ type: 'expire' });
    const timer = setTimeout(() => dispatch({ type: 'expire' }), GAME_MS - clock());
    // Background tabs throttle timers, so look again on return.
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [running, runNumber, clock]);

  const result = useMemo(() => {
    if (phase !== 'completed') return null;
    const replayed = replay(seed, answers);
    return replayed.ok ? replayed.stats.correct : 0;
  }, [phase, seed, answers]);

  // Settle a finished run once.
  useEffect(() => {
    if (result === null || handled.current === run.current) return;
    const id = (handled.current = run.current);
    endedAt.current = performance.now();
    const before = getSnapshot();
    const previous = Math.max(before.best, before.server?.personal ?? 0);
    const judgeHere = () => {
      update((d) => ({ ...d, best: Math.max(d.best, result) }));
      if (id === run.current) setOutcome({ kind: 'local', newPersonal: result > previous });
    };
    if (!sessionId) return judgeHere();
    submitRun(sessionId, answers)
      .then((verdict) => {
        if (verdict.status === 'ranked') update((d) => ({ ...d, best: Math.max(d.best, result) }));
        // The server may not know of a score this browser made without it.
        const newPersonal = verdict.newPersonal && result > previous;
        if (id === run.current) setOutcome({ kind: 'server', sessionId, ...verdict, newPersonal });
      })
      .catch(() => {
        judgeHere();
      });
  }, [result, sessionId, answers]);

  // The higher of the two: a score made without the server is still this player's best.
  const personal = Math.max(data.best, data.server?.personal ?? 0) || null;
  const global = data.server?.global ?? null;

  const players = data.server?.players ?? null;
  const name = data.server?.name ?? null;

  return { state, running, result, outcome, personal, global, players, name, start, answer, clock };
}
