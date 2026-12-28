/**
 * Scores a run by replaying it. The browser uses this for the results screen
 * and the Worker for the ranked score, so the two cannot disagree.
 */

import { feedbackMs, GAME_MS, PREVIEW_MS, TIERS, tierFor } from './config.ts';
import { deal, type Puzzle } from './generator.ts';

export interface Answer {
  port: number;
  /** Milliseconds since the run started. */
  at: number;
}

export interface Attempt extends Answer {
  correct: boolean;
  /** From the moment an answer was possible. */
  response: number;
  /** From the moment the board appeared. */
  seen: number;
  size: number;
  tiles: number;
}

export interface Stats {
  correct: number;
  incorrect: number;
  attempts: number;
  /** 0 to 100. */
  accuracy: number;
  averageResponse: number | null;
  fastestCorrect: number | null;
  /** Total response time of correct answers: the last leaderboard tie-break. */
  correctTime: number;
  highestSize: number;
  maxStreak: number;
  tiles: number;
}

export type Replay = { ok: true; attempts: Attempt[]; stats: Stats } | { ok: false; reason: string };

/** Timer rounding between the browser and the replay. */
const SLACK_MS = 5;
/** More than fit in a run: each takes a preview and a flight. */
const MAX_ANSWERS = 30;

export function replay(seed: number, answers: readonly Answer[]): Replay {
  if (!Array.isArray(answers) || answers.length > MAX_ANSWERS) return { ok: false, reason: 'count' };

  const attempts: Attempt[] = [];
  const dealt: Puzzle[] = [];
  let solved = 0;
  let shownAt = 0;
  let size = TIERS[0].size;

  for (let index = 0; index < answers.length; index++) {
    const tier = TIERS[tierFor(solved)];
    const current = deal(seed, index, tier, dealt);
    dealt.push(current);
    const { port, at } = answers[index] ?? {};
    if (!Number.isInteger(port) || port < 0 || port >= tier.size * 4 || port === current.entry) return { ok: false, reason: 'port' };

    const open = shownAt + PREVIEW_MS;
    if (!Number.isFinite(at) || at < open - SLACK_MS) return { ok: false, reason: 'too early' };
    if (at > GAME_MS) return { ok: false, reason: 'too late' };

    const correct = port === current.exit;
    attempts.push({ port, at, correct, response: Math.max(0, Math.round(at - open)), seen: Math.round(at - shownAt), size: tier.size, tiles: current.trace.length });
    if (correct) solved++;
    size = tier.size;
    shownAt = at + feedbackMs(correct, current.trace.path.length + 1);
  }

  return { ok: true, attempts, stats: summarise(attempts, size) };
}

function summarise(attempts: Attempt[], highestSize: number): Stats {
  const right = attempts.filter((a) => a.correct);
  let streak = 0;
  let maxStreak = 0;
  for (const a of attempts) {
    streak = a.correct ? streak + 1 : 0;
    maxStreak = Math.max(maxStreak, streak);
  }
  const sum = (list: Attempt[], key: 'response' | 'tiles') => list.reduce((n, a) => n + a[key], 0);
  return {
    correct: right.length,
    incorrect: attempts.length - right.length,
    attempts: attempts.length,
    accuracy: attempts.length ? Math.round((right.length / attempts.length) * 1000) / 10 : 0,
    averageResponse: attempts.length ? Math.round(sum(attempts, 'response') / attempts.length) : null,
    fastestCorrect: right.length ? Math.min(...right.map((a) => a.response)) : null,
    correctTime: sum(right, 'response'),
    highestSize,
    maxStreak,
    tiles: sum(right, 'tiles'),
  };
}

/** Correct answers quicker than a person can act once the mirrors are gone mark a run as unverified. */
export function suspicious(attempts: readonly Attempt[]): boolean {
  // The opening board is on screen before the run, so a quick answer to it is honest.
  const times = attempts.slice(1).filter((a) => a.correct).map((a) => a.seen).sort((a, b) => a - b);
  if (times.filter((t) => t < PREVIEW_MS + 20).length >= 3) return true;
  return times.length >= 5 && times[Math.floor(times.length / 2)] < PREVIEW_MS + 150;
}
