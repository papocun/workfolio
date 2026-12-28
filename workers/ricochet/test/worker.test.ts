// Run with: npm test (in this folder). Uses real SQL through node:sqlite in place of D1.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { feedbackMs, GAME_MS, PREVIEW_MS, RULESET_VERSION, TIERS, tierFor } from '../../../src/lib/ricochet/config.ts';
import { deal } from '../../../src/lib/ricochet/generator.ts';
import { cleanName, handle, type Env } from '../src/index.ts';

const ORIGIN = 'https://datafolio.me';
const T0 = Date.UTC(2026, 11, 23, 12); // a Wednesday

function database() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const prepare = (sql: string) => {
    let values: never[] = [];
    const statement = {
      bind: (...v: unknown[]) => ((values = v as never[]), statement),
      first: async () => db.prepare(sql).get(...values) ?? null,
      run: async () => db.prepare(sql).run(...values),
      all: async () => ({ results: db.prepare(sql).all(...values) }),
      sync: () => db.prepare(sql).run(...values),
    };
    return statement;
  };
  const env = {
    ALLOWED_ORIGINS: ORIGIN,
    IP_SALT: 'salt',
    DB: {
      prepare,
      batch: async (list: { sync(): unknown }[]) => {
        db.exec('BEGIN');
        try {
          for (const s of list) s.sync();
          db.exec('COMMIT');
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      },
    },
  } as unknown as Env;
  return { env, db };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

async function call(env: Env, path: string, body: unknown, now = T0, origin = ORIGIN): Promise<{ status: number; body: Json }> {
  const request = new Request(`https://w${path}`, {
    method: 'POST', headers: { Origin: origin }, body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const response = await handle(request, env, now);
  return { status: response.status, body: (await response.json()) as Json };
}

const version = RULESET_VERSION;
type Who = { playerId?: string; secret?: string };

const open = async (env: Env, who: Who = {}, now = T0) => (await call(env, '/sessions', { ...who, version }, now)).body;

async function guest(env: Env): Promise<Required<Who>> {
  const { player } = await open(env, {}, T0 - 60_000);
  return { playerId: player.id, secret: player.secret };
}

/** Builds the answers a person would send, `think` ms after the mirrors vanish. */
function answers(seed: number, right: boolean[], think = 400) {
  let shown = 0;
  let solved = 0;
  const dealt: ReturnType<typeof deal>[] = [];
  return right.map((good, index) => {
    const p = deal(seed, index, TIERS[tierFor(solved)], dealt);
    dealt.push(p);
    const at = shown + PREVIEW_MS + think;
    const port = good ? p.exit : [0, 1, 2, 3].find((n) => n !== p.exit && n !== p.entry)!;
    if (good) solved++;
    shown = at + feedbackMs(good, p.trace.path.length + 1);
    return { port, at };
  });
}

/** Starts a run and submits it once its own timestamps have passed. */
async function run(env: Env, who: Who, right: boolean[], { think = 400, start = T0 } = {}) {
  const session = await open(env, who, start);
  const list = answers(session.seed, right, think);
  const body = { ...who, sessionId: session.sessionId as string, answers: list };
  const done = start + (list.at(-1)?.at ?? 0) + 200;
  return { ...(await call(env, '/submit', body, done)), sent: body, done };
}

const yes = (n: number) => Array<boolean>(n).fill(true);
const bestOf = async (env: Env, who: Who = {}) => (await call(env, '/best', { ...who, version })).body;
const total = (db: DatabaseSync, table: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n;

test('a first run creates the guest, and the server computes the score', async () => {
  const { env, db } = database();
  assert.deepEqual(await bestOf(env), { personal: null, global: null, players: 0, name: null });
  assert.equal(total(db, 'players'), 0, 'reading creates nobody');

  const ada = await guest(env);
  const { status, body } = await run(env, ada, [true, true, false, true]);
  assert.equal(status, 200);
  const anon = `anon-${ada.playerId.slice(0, 4)}`;
  assert.deepEqual(body, { status: 'ranked', personal: 3, global: { score: 3, name: anon }, players: 1, name: null, newPersonal: true, newGlobal: true });
  assert.deepEqual(await bestOf(env, ada), { personal: 3, global: { score: 3, name: anon }, players: 1, name: null });
  assert.ok(!JSON.stringify(body).includes(ada.playerId), 'player ids are not published');
  assert.equal((await open(env, ada)).player, undefined, 'a known guest keeps their identity');
});

test('forged totals are ignored and forged answers are refused', async () => {
  const { env } = database();
  const ada = await guest(env);
  const submit = async (session: Json, list: unknown, extra: Json = {}, now = T0 + GAME_MS - 1000) =>
    call(env, '/submit', { ...ada, sessionId: session.sessionId, answers: list, ...extra }, now);

  const honest = await open(env, ada);
  const forged = await submit(honest, answers(honest.seed, [false]), { score: 999, correct: 999 });
  assert.deepEqual([forged.body.personal, forged.body.global], [null, null]);

  const s = await open(env, ada);
  assert.equal((await submit(s, [{ port: 500, at: 900 }])).status, 422);
  assert.equal((await submit(s, [{ port: 'x', at: 900 }])).status, 422);
  assert.equal((await submit(s, [null])).status, 422);
  const good = answers(s.seed, [true, true]);
  assert.equal((await submit(s, [{ ...good[0], at: PREVIEW_MS - 100 }])).body.error, 'too early');
  assert.equal((await submit(s, [{ ...good[0], at: GAME_MS + 1 }], {}, T0 + GAME_MS + 500)).body.error, 'too late');
  assert.equal((await submit(s, good, {}, T0 + 100)).body.error, 'faster than real time');
  assert.equal((await submit(s, good)).status, 200, 'refusals do not burn the session');
});

test('invalid, foreign and expired sessions, and old rules', async () => {
  const { env, db } = database();
  const ada = await guest(env);
  const eve = await guest(env);
  const s = await open(env, ada);
  const send = (who: Who, sessionId: string, now = T0) => call(env, '/submit', { ...who, sessionId, answers: [] }, now);
  assert.equal((await send(eve, s.sessionId)).status, 404);
  assert.equal((await send(ada, 'nope')).status, 404);
  assert.equal((await send({ ...ada, secret: eve.secret }, s.sessionId)).status, 401);
  assert.equal((await send(ada, s.sessionId, T0 + GAME_MS + 10_001)).status, 410);
  assert.equal((await call(env, '/sessions', { ...ada, version: 'r2' })).status, 409);
  db.prepare("UPDATE sessions SET version = 'r2' WHERE id = ?").run(s.sessionId);
  assert.equal((await send(ada, s.sessionId)).status, 409);

  db.prepare("INSERT INTO records VALUES ('r2', ?, 99, 'old', ?, 0)").run(ada.playerId, s.sessionId);
  assert.equal((await bestOf(env)).global, null, 'a record from other rules is not inherited');
});

test('duplicate and concurrent submissions store one score', async () => {
  const { env, db } = database();
  const ada = await guest(env);
  const s = await open(env, ada);
  const body = { ...ada, sessionId: s.sessionId, answers: answers(s.seed, [true, true]) };
  const both = await Promise.all([call(env, '/submit', body, T0 + 9000), call(env, '/submit', body, T0 + 9000)]);
  assert.deepEqual(both.map((r) => r.status), [200, 200]);
  assert.deepEqual(both[0].body, both[1].body);
  const again = await call(env, '/submit', { ...body, answers: [] }, T0 + 99_000);
  assert.deepEqual(again.body, both[0].body, 'a replay returns the stored result');
  assert.deepEqual([total(db, 'scores'), total(db, 'attempts')], [1, 0], 'per-answer rows are not written');
});

test('records only move upwards, and a tie keeps the first holder', async () => {
  const { env } = database();
  const [ada, bob] = [await guest(env), await guest(env)];
  await run(env, ada, yes(3));
  const tie = (await run(env, bob, yes(3))).body;
  assert.deepEqual([tie.newPersonal, tie.newGlobal], [true, false]);
  const lower = (await run(env, ada, yes(2))).body;
  assert.deepEqual([lower.personal, lower.newPersonal, lower.newGlobal], [3, false, false]);

  // Two better runs arriving together: the higher one holds the record.
  await Promise.all([run(env, ada, yes(5)), run(env, bob, yes(4))]);
  assert.equal((await bestOf(env)).global.score, 5);
});

const nameAs = (env: Env, who: Who, value: string, now = T0) => call(env, '/name', { ...who, name: value }, now);
const boardOf = async (env: Env, who: Who = {}) => (await call(env, '/leaderboard', { ...who, version })).body;

test('one name per guest, shown with the record; taken and reserved names are refused', async () => {
  const { env } = database();
  const [ada, bob] = [await guest(env), await guest(env)];
  await run(env, ada, yes(2));
  assert.equal((await nameAs(env, ada, ' <Ada> ')).body.global.name, 'Ada');
  assert.equal((await nameAs(env, bob, 'ADA')).status, 409);
  assert.equal((await nameAs(env, bob, 'anon-1234')).status, 409);
  assert.equal((await nameAs(env, { playerId: ada.playerId, secret: bob.secret }, 'x')).status, 401);
  assert.equal((await nameAs(env, ada, 'Ada2', T0 + 1000)).status, 429, 'cooldown');
  assert.equal((await nameAs(env, ada, 'Ada', T0 + 1000)).status, 200, 'unchanged is not a change');
  assert.equal((await nameAs(env, ada, '', T0 + 20_000)).body.name, null);
});

test('the board has one row per guest, highest first, and a tie goes to the earlier one', async () => {
  const { env, db } = database();
  const [ada, bob, cyd] = [await guest(env), await guest(env), await guest(env)];
  await run(env, ada, yes(3));
  await run(env, bob, yes(3), { start: T0 + 60_000 });
  await run(env, cyd, yes(4));
  await run(env, ada, yes(2), { start: T0 + 120_000 });
  const board = await boardOf(env, bob);
  assert.deepEqual(board.entries.map((e: Json) => [e.rank, e.score, e.you]), [[1, 4, false], [2, 3, false], [3, 3, true]]);
  assert.deepEqual(board.you, { rank: 3, score: 3 });
  assert.equal(board.entries[1].name, `anon-${ada.playerId.slice(0, 4)}`);
  assert.ok(![ada, bob, cyd].some((w) => JSON.stringify(board).includes(w.playerId)), 'player ids are not published');
  assert.equal(total(db, 'personal_bests'), 3);
  assert.equal((await bestOf(env)).players, 1, 'addresses, not games or guests');
  assert.equal((await boardOf(env)).you, null);
});

test('players are counted by network address', async () => {
  const { env, db } = database();
  await guest(env);
  await guest(env);
  assert.equal((await bestOf(env)).players, 1, 'two guests, one address');
  db.prepare("UPDATE players SET ip_hash = 'other' WHERE rowid = 1").run();
  assert.equal((await bestOf(env)).players, 2);
});

test('unverified runs set no record', async () => {
  const { env } = database();
  const bot = await guest(env);
  const { body } = await run(env, bot, yes(6), { think: 0 });
  assert.deepEqual(body, { status: 'unverified', personal: null, global: null, players: 1, name: null, newPersonal: false, newGlobal: false });
});

test('access control, name cleaning and rate limits', async () => {
  const { env } = database();
  assert.equal((await call(env, '/best', {}, T0, 'https://evil.example')).status, 403);
  assert.equal((await call(env, '/best', '{')).status, 400);
  assert.equal((await call(env, '/best', 'x'.repeat(20_000))).status, 413);
  assert.equal((await call(env, '/record-name', {})).status, 404);
  assert.equal(cleanName('  <img src=x>   Ada\u0000 Lovelace the Countess '), 'img srcx Ada Lovelace th');
  assert.equal(cleanName('<>'), null);

  const ada = await guest(env);
  const statuses = [];
  for (let i = 0; i < 31; i++) statuses.push((await call(env, '/sessions', { ...ada, version })).status);
  assert.deepEqual([statuses[29], statuses[30]], [200, 429]);
});

test('the migration upgrades an older database', () => {
  const read = (name: string) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
  const db = new DatabaseSync(':memory:');
  db.exec(read('schema.sql').replace(/,\r?\n  -- Optional, chosen[\s\S]*?name_at     INTEGER/, '').replace(/CREATE (UNIQUE )?INDEX IF NOT EXISTS (players_name|personal_bests_rank)[^\n]*/g, ''));
  db.exec(read('migrations/001_player_names.sql'));
  db.prepare('SELECT name, name_at FROM players').all();
});

test('an address over its rate limit is refused before the database, with submits counted apart', async () => {
  const { env, db } = database();
  const ada = await guest(env);
  const session = await open(env, ada);
  env.LIMITER = { limit: async ({ key }) => ({ success: key.startsWith('submit:') }) };
  const players = total(db, 'players');
  for (const path of ['/best', '/sessions', '/name', '/leaderboard']) {
    assert.equal((await call(env, path, { version })).status, 429, path);
  }
  assert.equal(total(db, 'players'), players);
  const list = answers(session.seed, [true]);
  const sent = await call(env, '/submit', { ...ada, sessionId: session.sessionId, answers: list }, T0 + list[0].at + 200);
  assert.equal(sent.status, 200);
});
