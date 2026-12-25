/**
 * Calls to the score Worker in `workers/ricochet`. Without its URL at build
 * time there are no ranked runs and no global best.
 */

import { RULESET_VERSION } from './config.ts';
import type { Answer } from './score.ts';
import { getPlayer, setPlayer, update, type Scores } from './storage.ts';

const URL_BASE = (process.env.NEXT_PUBLIC_RICOCHET_API_URL || '').replace(/\/$/, '');

export const rankedEnabled = URL_BASE !== '';

export interface Verdict extends Scores {
  status: 'ranked' | 'unverified';
  newPersonal: boolean;
  newGlobal: boolean;
}

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function call<T>(path: string, body: object, timeout = 6000): Promise<T> {
  const response = await fetch(`${URL_BASE}${path}`, {
    method: 'POST',
    // A plain string body keeps the request simple, with no preflight.
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) throw new ApiError(response.status, (await response.json().catch(() => null))?.error ?? 'unavailable');
  return response.json() as Promise<T>;
}

const credentials = () => {
  const player = getPlayer();
  return player ? { playerId: player.id, secret: player.secret } : {};
};

const remember = ({ personal, global, players, name }: Scores) => update((d) => ({ ...d, server: { personal, global, players, name } }));

/** Reading never creates a player. */
export async function loadBest(): Promise<Scores> {
  const scores = await call<Scores>('/best', { version: RULESET_VERSION, ...credentials() });
  remember(scores);
  return scores;
}

/** Starts a ranked run. A first-time player gets their identity with it. */
export async function startSession(): Promise<{ sessionId: string; seed: number }> {
  interface Started { sessionId: string; seed: number; player?: { id: string; secret: string } }
  const start = () => call<Started>('/sessions', { version: RULESET_VERSION, ...credentials() }, 2500);
  let session: Started;
  try {
    session = await start();
  } catch (error) {
    // The server no longer knows this guest: become a new one, once.
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    setPlayer(null);
    session = await start();
  }
  if (session.player) setPlayer(session.player);
  return session;
}

export async function submitRun(sessionId: string, answers: Answer[]): Promise<Verdict> {
  const verdict = await call<Verdict>('/submit', { ...credentials(), sessionId, answers });
  remember(verdict);
  return verdict;
}

export async function saveName(name: string): Promise<'saved' | 'taken' | 'wait' | 'failed'> {
  try {
    remember(await call<Scores>('/name', { ...credentials(), name }));
    return 'saved';
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 0;
    return status === 409 ? 'taken' : status === 429 ? 'wait' : 'failed';
  }
}

export interface Entry { rank: number; name: string; score: number; you: boolean }
export interface Board { entries: Entry[]; you: { rank: number; score: number } | null }

export const loadLeaderboard = () => call<Board>('/leaderboard', { version: RULESET_VERSION, ...credentials() });
