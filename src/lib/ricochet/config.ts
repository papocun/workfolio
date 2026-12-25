/**
 * Every rule and balancing number. Shared by the browser and the Worker, so
 * change RULESET_VERSION whenever a value here would change a score. Records
 * are kept per version: an old one never carries into new rules.
 */

export const RULESET_VERSION = 'r6';

export interface Tier {
  /** Solved puzzles needed to reach this tier. */
  from: number;
  size: number;
  mirrors: number;
  minReflections: number;
}

export const TIERS: readonly Tier[] = [
  { from: 0, size: 3, mirrors: 3, minReflections: 1 },
  { from: 2, size: 4, mirrors: 5, minReflections: 2 },
  { from: 4, size: 5, mirrors: 8, minReflections: 2 },
  { from: 6, size: 6, mirrors: 12, minReflections: 3 },
  { from: 9, size: 7, mirrors: 16, minReflections: 4 },
  { from: 12, size: 8, mirrors: 21, minReflections: 4 },
];

export const tierFor = (solved: number) => TIERS.reduce((best, tier, i) => (solved >= tier.from ? i : best), 0);

/** The whole run, previews and feedback included. */
export const GAME_MS = 20_000;
/** The mirrors show this long, then vanish. Answers open when they have. */
export const PREVIEW_MS = 800;

/** How long the shot takes to fly: longer routes get longer, within limits, so it stays readable. */
export const flightMs = (steps: number) => Math.min(450, Math.max(240, steps * 22));
/** The result stays this long after a correct shot lands. */
export const HOLD_MS = 120;
/** A wrong answer costs a fixed, longer time, so tapping at random does not pay. */
export const FEEDBACK_WRONG_MS = 850;
/** Flight plus the held result, for a route of `steps` cell-to-cell moves. */
export const feedbackMs = (correct: boolean, steps: number) => (correct ? flightMs(steps) + HOLD_MS : FEEDBACK_WRONG_MS);
