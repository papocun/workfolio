/**
 * RICOCHET scores: a Cloudflare Worker backed by D1.
 *
 * The browser never sends a score. It starts a session (the server picks the
 * seed and notes the time), then submits its answers; the Worker replays the
 * puzzles with the same code as the game and computes the result itself.
 *
 * This stops edited totals and replayed submissions. It cannot stop a program
 * that solves the puzzles: the browser has to know the board to draw it.
 *
 * Routes, all POST:
 *   /best         this guest's best and name, the global record, the player count
 *   /sessions     start a ranked run, creating the guest if there is none
 *   /submit       hand in its answers
 *   /name         the guest names themselves
 *   /leaderboard  each guest's best, highest first
 */

import { voterAddress } from '../../../src/lib/ipBlock.ts';
import { GAME_MS, RULESET_VERSION } from '../../../src/lib/ricochet/config.ts';
import { freshSeed } from '../../../src/lib/ricochet/generator.ts';
import { replay, suspicious } from '../../../src/lib/ricochet/score.ts';

// Minimal D1 types, so the Worker builds without extra packages.
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
  all<T>(): Promise<{ results: T[] }>;
}
export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  /** Runs the statements in one transaction. */
  batch(statements: D1PreparedStatement[]): Promise<unknown>;
}

export interface Env {
  DB: D1Database;
  /** Secret, set with `npx wrangler secret put IP_SALT`. */
  IP_SALT: string;
  /** Comma-separated origins allowed to call the Worker. */
  ALLOWED_ORIGINS: string;
  /** Cloudflare rate limit per address. Absent in tests. */
  LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

/** Time allowed after a run ends for its submission to arrive. */
const GRACE_MS = 10_000;
/** The browser's clock starts after ours, but its last timestamp may be rounded up. */
const CLOCK_SLACK_MS = 250;
const MAX_BODY = 16_000;
const MAX_NAME = 24;
const LIMITS = { playersPerHour: 20, sessionsPerMinute: 30 };
const NAME_COOLDOWN_MS = 10_000;
const BOARD_SIZE = 100;
/** What others see: the chosen name, or a stable anonymous one. Expects `players p`. */
const SHOWN_NAME = "COALESCE(p.name, 'anon-' || substr(p.id, 1, 4))";

class Refusal extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const hex = (buffer: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');

const sha256 = async (text: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

async function keyedHash(secret: string, text: string): Promise<string> {
  const bytes = (value: string) => new TextEncoder().encode(value);
  const key = await crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, bytes(text)));
}

const randomHex = (bytes: number) => hex(crypto.getRandomValues(new Uint8Array(bytes)));

/** Null when nothing is left: the record then shows as anonymous. */
export function cleanName(raw: unknown): string | null {
  const name = String(raw ?? '')
    .normalize('NFKC')
    .replace(/[^\p{L}\p{M}\p{N} _.-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  // Cut by code points, which is how SQLite's length() counts.
  return [...name].slice(0, MAX_NAME).join('').trim() || null;
}

async function count(env: Env, sql: string, ...values: unknown[]): Promise<number> {
  return (await env.DB.prepare(sql).bind(...values).first<{ n: number }>())?.n ?? 0;
}

async function identify(env: Env, body: Record<string, unknown>): Promise<string | null> {
  const { playerId, secret } = body;
  if (typeof playerId !== 'string' || typeof secret !== 'string') return null;
  const row = await env.DB.prepare('SELECT secret_hash FROM players WHERE id = ?').bind(playerId).first<{ secret_hash: string }>();
  return row && row.secret_hash === (await sha256(secret)) ? playerId : null;
}

async function authenticate(env: Env, body: Record<string, unknown>): Promise<string> {
  const playerId = await identify(env, body);
  if (!playerId) throw new Refusal(401, 'unknown player');
  return playerId;
}

async function createPlayer(env: Env, ip: string, now: number) {
  const recent = await count(env, 'SELECT COUNT(*) AS n FROM players WHERE ip_hash = ? AND created_at > ?', ip, now - 3_600_000);
  if (recent >= LIMITS.playersPerHour) throw new Refusal(429, 'too many new players');
  const id = crypto.randomUUID();
  const secret = randomHex(32);
  await env.DB.prepare('INSERT INTO players (id, secret_hash, ip_hash, created_at) VALUES (?, ?, ?, ?)')
    .bind(id, await sha256(secret), ip, now)
    .run();
  return { id, secret };
}

/** The record holder is named, never identified. */
async function globalBest(env: Env) {
  const row = await env.DB.prepare(`SELECT r.correct, ${SHOWN_NAME} AS name FROM records r JOIN players p ON p.id = r.player_id WHERE r.version = ?`)
    .bind(RULESET_VERSION)
    .first<{ correct: number; name: string }>();
  return row ? { score: row.correct, name: row.name } : null;
}

const personalRow = (env: Env, playerId: string) =>
  env.DB.prepare('SELECT correct, session_id FROM personal_bests WHERE player_id = ? AND version = ?')
    .bind(playerId, RULESET_VERSION)
    .first<{ correct: number; session_id: string }>();

const ownName = async (env: Env, playerId: string) =>
  (await env.DB.prepare('SELECT name FROM players WHERE id = ?').bind(playerId).first<{ name: string | null }>())?.name ?? null;

/** What every reply about a guest carries. */
async function standing(env: Env, playerId: string | null) {
  const own = playerId ? await personalRow(env, playerId) : null;
  return {
    personal: own?.correct ?? null,
    global: await globalBest(env),
    // One per network address, so a cleared cookie is not a new player.
    players: await count(env, 'SELECT COUNT(DISTINCT ip_hash) AS n FROM players'),
    name: playerId ? await ownName(env, playerId) : null,
  };
}

/** Reads only: a visitor who never plays gets no identity. */
async function best(env: Env, body: Record<string, unknown>) {
  return standing(env, await identify(env, body));
}

/** Stores a cleaned name, unless someone else has it. */
async function setName(env: Env, playerId: string, name: string | null, now: number) {
  // The anonymous names are the server's to give out.
  if (name && /^anon-/i.test(name)) throw new Refusal(409, 'name taken');
  try {
    await env.DB.prepare('UPDATE players SET name = ?, name_at = ? WHERE id = ?').bind(name, now, playerId).run();
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new Refusal(409, 'name taken');
    throw error;
  }
}

async function changeName(env: Env, body: Record<string, unknown>, now: number) {
  const playerId = await authenticate(env, body);
  const name = cleanName(body.name);
  const row = await env.DB.prepare('SELECT name, name_at FROM players WHERE id = ?')
    .bind(playerId)
    .first<{ name: string | null; name_at: number | null }>();
  if (name !== row?.name) {
    if (row?.name_at && now - row.name_at < NAME_COOLDOWN_MS) throw new Refusal(429, 'too soon');
    await setName(env, playerId, name, now);
  }
  return standing(env, playerId);
}

async function leaderboard(env: Env, body: Record<string, unknown>) {
  const playerId = await identify(env, body);
  const { results } = await env.DB.prepare(
    `SELECT b.player_id AS id, ${SHOWN_NAME} AS name, b.correct AS score
     FROM personal_bests b JOIN players p ON p.id = b.player_id
     WHERE b.version = ? ORDER BY b.correct DESC, b.achieved_at, b.player_id LIMIT ${BOARD_SIZE}`,
  ).bind(RULESET_VERSION).all<{ id: string; name: string; score: number }>();
  // The guest's own place, which may be below the rows sent.
  const own = playerId
    ? await env.DB.prepare('SELECT correct, achieved_at FROM personal_bests WHERE player_id = ? AND version = ?')
        .bind(playerId, RULESET_VERSION)
        .first<{ correct: number; achieved_at: number }>()
    : null;
  const above = own
    ? await count(env,
        'SELECT COUNT(*) AS n FROM personal_bests WHERE version = ? AND (correct > ? OR (correct = ? AND (achieved_at < ? OR (achieved_at = ? AND player_id < ?))))',
        RULESET_VERSION, own.correct, own.correct, own.achieved_at, own.achieved_at, playerId)
    : 0;
  return {
    entries: results.map(({ id, name, score }, i) => ({ rank: i + 1, name, score, you: id === playerId })),
    you: own ? { rank: above + 1, score: own.correct } : null,
  };
}

async function startSession(env: Env, body: Record<string, unknown>, ip: string, now: number) {
  if (body.version !== RULESET_VERSION) throw new Refusal(409, 'ruleset version mismatch');
  const recent = await count(env, 'SELECT COUNT(*) AS n FROM sessions WHERE ip_hash = ? AND started_at > ?', ip, now - 60_000);
  if (recent >= LIMITS.sessionsPerMinute) throw new Refusal(429, 'too many games');

  const known = body.playerId === undefined ? null : await authenticate(env, body);
  const player = known ? undefined : await createPlayer(env, ip, now);
  const sessionId = crypto.randomUUID();
  // Not a seed this guest has just had.
  const { results } = await env.DB.prepare('SELECT seed FROM sessions WHERE player_id = ? ORDER BY started_at DESC LIMIT 8')
    .bind(known ?? player!.id)
    .all<{ seed: number }>();
  const seed = freshSeed(results.map((row) => row.seed));
  await env.DB.prepare('INSERT INTO sessions (id, player_id, version, seed, started_at, expires_at, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(sessionId, known ?? player!.id, RULESET_VERSION, seed, now, now + GAME_MS + GRACE_MS, ip)
    .run();
  return { sessionId, seed, player };
}

interface SessionRow { version: string; seed: number; started_at: number; expires_at: number }

const storedStatus = (env: Env, sessionId: string) =>
  env.DB.prepare('SELECT status FROM scores WHERE session_id = ?').bind(sessionId).first<{ status: string }>();

/** Read back after the write, so concurrent runs and retries agree on who holds what. */
async function verdict(env: Env, playerId: string, sessionId: string, status: string) {
  const own = await personalRow(env, playerId);
  const record = await env.DB.prepare('SELECT session_id FROM records WHERE version = ?')
    .bind(RULESET_VERSION)
    .first<{ session_id: string }>();
  return {
    status,
    ...(await standing(env, playerId)),
    newPersonal: own?.session_id === sessionId,
    newGlobal: record?.session_id === sessionId,
  };
}

async function submit(env: Env, body: Record<string, unknown>, now: number) {
  const playerId = await authenticate(env, body);
  const { sessionId, answers } = body;
  if (typeof sessionId !== 'string' || !Array.isArray(answers)) throw new Refusal(400, 'bad request');
  const session = await env.DB.prepare('SELECT version, seed, started_at, expires_at FROM sessions WHERE id = ? AND player_id = ?')
    .bind(sessionId, playerId)
    .first<SessionRow>();
  if (!session) throw new Refusal(404, 'unknown session');

  // A retry of a submission that already landed gets the same answer.
  const previous = await storedStatus(env, sessionId);
  if (previous) return verdict(env, playerId, sessionId, previous.status);

  if (session.version !== RULESET_VERSION) throw new Refusal(409, 'ruleset version mismatch');
  if (now > session.expires_at) throw new Refusal(410, 'session expired');

  const run = replay(session.seed, answers as { port: number; at: number }[]);
  if (!run.ok) throw new Refusal(422, run.reason);
  const last = run.attempts.at(-1)?.at ?? 0;
  if (last > now - session.started_at + CLOCK_SLACK_MS) throw new Refusal(422, 'faster than real time');

  const status = suspicious(run.attempts) ? 'unverified' : 'ranked';
  const { correct } = run.stats;
  const records =
    status === 'ranked' && correct > 0
      ? [
          env.DB.prepare(
            `INSERT INTO personal_bests (player_id, version, correct, session_id, achieved_at) VALUES (?, ?, ?, ?, ?)
             ON CONFLICT (player_id, version) DO UPDATE
             SET correct = excluded.correct, session_id = excluded.session_id, achieved_at = excluded.achieved_at
             WHERE excluded.correct > personal_bests.correct`,
          ).bind(playerId, RULESET_VERSION, correct, sessionId, now),
          // The holder's name is read from their player row.
          env.DB.prepare(
            `INSERT INTO records (version, player_id, correct, session_id, achieved_at) VALUES (?, ?, ?, ?, ?)
             ON CONFLICT (version) DO UPDATE
             SET player_id = excluded.player_id, correct = excluded.correct,
                 session_id = excluded.session_id, achieved_at = excluded.achieved_at
             WHERE excluded.correct > records.correct`,
          ).bind(RULESET_VERSION, playerId, correct, sessionId, now),
        ]
      : [];
  try {
    // The score goes first: a second submission fails on its key and rolls everything back.
    await env.DB.batch([
      env.DB.prepare('INSERT INTO scores (session_id, player_id, version, correct, completed_at, status) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(sessionId, playerId, RULESET_VERSION, correct, now, status),
      ...records,
    ]);
  } catch (error) {
    const winner = await storedStatus(env, sessionId);
    if (winner) return verdict(env, playerId, sessionId, winner.status);
    throw error;
  }
  return verdict(env, playerId, sessionId, status);
}

export async function handle(request: Request, env: Env, now = Date.now()): Promise<Response> {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  const { pathname } = new URL(request.url);

  try {
    if (request.method !== 'POST') throw new Refusal(404, 'not found');
    if (!allowed.includes(origin)) throw new Refusal(403, 'origin not allowed');
    if (!env.IP_SALT) throw new Refusal(503, 'not configured');
    const address = voterAddress(request.headers.get('CF-Connecting-IP') ?? '');
    if (env.LIMITER) {
      // Submits are counted apart, so other calls cannot use up the room for a real score.
      const { success } = await env.LIMITER.limit({ key: pathname === '/submit' ? `submit:${address}` : address });
      if (!success) throw new Refusal(429, 'too many requests');
    }

    const text = await request.text();
    if (text.length > MAX_BODY) throw new Refusal(413, 'too large');
    let body: Record<string, unknown>;
    try {
      body = JSON.parse(text);
    } catch {
      throw new Refusal(400, 'bad request');
    }
    if (!body || typeof body !== 'object') throw new Refusal(400, 'bad request');
    const ip = await keyedHash(env.IP_SALT, address);

    if (pathname === '/best') return json(await best(env, body));
    if (pathname === '/sessions') return json(await startSession(env, body, ip, now));
    if (pathname === '/submit') return json(await submit(env, body, now));
    if (pathname === '/name') return json(await changeName(env, body, now));
    if (pathname === '/leaderboard') return json(await leaderboard(env, body));
    throw new Refusal(404, 'not found');
  } catch (error) {
    if (error instanceof Refusal) return json({ error: error.message }, error.status);
    console.error(error);
    return json({ error: 'unavailable' }, 500);
  }
}

const worker = { fetch: (request: Request, env: Env) => handle(request, env) };
export default worker;
