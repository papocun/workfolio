/**
 * One run as an explicit state machine. It holds no timers: callers pass `at`,
 * the milliseconds since the run started, so every transition can be tested.
 */

import { GAME_MS, PREVIEW_MS, TIERS, tierFor } from './config.ts';
import { deal, type Puzzle } from './generator.ts';
import type { Answer } from './score.ts';

/** previewing: mirrors showing. predicting: mirrors hidden, answering. feedback: the shot and its result. */
export type Phase = 'idle' | 'starting' | 'previewing' | 'predicting' | 'feedback' | 'completed';

export interface State {
  phase: Phase;
  /** Counts runs, so timers know a new one has begun even when nothing else differs. */
  run: number;
  seed: number;
  /** Set when the run is ranked. */
  sessionId: string | null;
  puzzle: Puzzle | null;
  /** Every board shown this run, which the next one has to differ from. */
  dealt: readonly Puzzle[];
  /** The next board, dealt while the shot flies. */
  queued: Puzzle | null;
  index: number;
  solved: number;
  shownAt: number;
  answers: Answer[];
  last: { port: number; correct: boolean } | null;
}

export const idle: State = {
  phase: 'idle', run: 0, seed: 0, sessionId: null, puzzle: null, dealt: [], queued: null, index: 0, solved: 0, shownAt: 0, answers: [], last: null,
};

export type Event =
  | { type: 'request' }
  | { type: 'begin'; seed: number; sessionId: string | null }
  /** The preview window has passed. */
  | { type: 'hide' }
  | { type: 'answer'; port: number; at: number }
  /** Feedback is over. */
  | { type: 'next'; at: number }
  | { type: 'expire' };

const nextBoard = (state: State, index: number, solved: number) =>
  deal(state.seed, index, TIERS[tierFor(solved)], state.dealt);

function show(state: State, index: number, at: number): State {
  const current = state.queued ?? nextBoard(state, index, state.solved);
  return {
    ...state,
    phase: 'previewing',
    index,
    shownAt: at,
    puzzle: current,
    dealt: [...state.dealt, current],
    queued: null,
    last: null,
  };
}

export function reduce(state: State, event: Event): State {
  const running = state.phase === 'previewing' || state.phase === 'predicting' || state.phase === 'feedback';
  switch (event.type) {
    case 'request':
      return { ...idle, run: state.run + 1, phase: 'starting' };
    case 'begin':
      if (state.phase !== 'starting') return state;
      return show({ ...state, seed: event.seed, sessionId: event.sessionId }, 0, 0);
    case 'hide':
      return state.phase === 'previewing' ? { ...state, phase: 'predicting' } : state;
    case 'answer': {
      const current = state.puzzle;
      // `previewing` is accepted once the time is up, in case the hide timer is late.
      if ((state.phase !== 'predicting' && state.phase !== 'previewing') || !current) return state;
      if (event.at < state.shownAt + PREVIEW_MS || event.at > GAME_MS) return state;
      if (event.port === current.entry || event.port < 0 || event.port >= current.size * 4) return state;
      const correct = event.port === current.exit;
      const solved = state.solved + (correct ? 1 : 0);
      return {
        ...state,
        phase: 'feedback',
        solved,
        queued: nextBoard(state, state.index + 1, solved),
        answers: [...state.answers, { port: event.port, at: Math.round(event.at) }],
        last: { port: event.port, correct },
      };
    }
    case 'next':
      if (state.phase !== 'feedback') return state;
      // A board whose mirrors could not finish showing is not dealt.
      if (event.at + PREVIEW_MS >= GAME_MS) return { ...state, phase: 'completed' };
      return show(state, state.index + 1, event.at);
    case 'expire':
      return running ? { ...state, phase: 'completed' } : state;
  }
}
