// Run with: npm test (in this folder). Uses real SQL through node:sqlite in place of D1.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import worker, { type Env } from '../src/index.ts';

const ORIGIN = 'https://datafolio.me';

function env(): Env {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const prepare = (sql: string) => {
    let values: never[] = [];
    const statement = {
      bind: (...v: unknown[]) => ((values = v as never[]), statement),
      first: async () => db.prepare(sql).get(...values) ?? null,
      run: async () => db.prepare(sql).run(...values),
    };
    return statement;
  };
  return { ALLOWED_ORIGINS: ORIGIN, IP_SALT: 'salt', DB: { prepare } };
}

const read = async (response: Response) => ({ status: response.status, body: await response.json() });

const get = (e: Env, slug: string, ip = '1.1.1.1') =>
  worker.fetch(new Request(`https://w/stats?slug=${slug}`, { headers: { 'CF-Connecting-IP': ip } }), e).then(read);

const vote = (e: Env, slug: unknown, voted: unknown, ip = '1.1.1.1', origin = ORIGIN) =>
  worker
    .fetch(
      new Request('https://w/vote', {
        method: 'POST',
        headers: { Origin: origin, 'CF-Connecting-IP': ip },
        body: JSON.stringify({ slug, voted }),
      }),
      e
    )
    .then(read);

test('one IP counts once however often it votes', async () => {
  const e = env();
  await vote(e, 'post', true);
  assert.deepEqual((await vote(e, 'post', true)).body, { count: 1, voted: true, reads: 0 });
});

test('different IPs add up, and each sees its own state', async () => {
  const e = env();
  await vote(e, 'post', true, '1.1.1.1');
  await vote(e, 'post', true, '2.2.2.2');
  assert.deepEqual((await get(e, 'post', '2.2.2.2')).body, { count: 2, voted: true, reads: 0 });
  assert.deepEqual((await get(e, 'post', '3.3.3.3')).body, { count: 2, voted: false, reads: 0 });
});

test('a vote can be taken back, and posts are counted apart', async () => {
  const e = env();
  await vote(e, 'post', true);
  await vote(e, 'other', true);
  assert.deepEqual((await vote(e, 'post', false)).body, { count: 0, voted: false, reads: 0 });
  assert.deepEqual((await get(e, 'other')).body, { count: 1, voted: true, reads: 0 });
});

test('IPv6 addresses in one /64 are one voter', async () => {
  const e = env();
  await vote(e, 'post', true, '2401:4900:1c5a:1::1');
  assert.deepEqual((await vote(e, 'post', true, '2401:4900:1c5a:1:abcd:ef01:2345:6789')).body, { count: 1, voted: true, reads: 0 });
  assert.equal((await vote(e, 'post', true, '2401:4900:1c5a:2::1')).body.count, 2);
});

test('refuses other sites, bad input and vote floods', async () => {
  const e = env();
  assert.equal((await vote(e, 'post', true, '1.1.1.1', 'https://evil.example')).status, 403);
  assert.equal((await vote(e, 'Bad Slug!', true)).status, 400);
  assert.equal((await vote(e, 'post', 'yes')).status, 400);
  for (let i = 0; i < 50; i++) await vote(e, `post-${i}`, true);
  assert.equal((await vote(e, 'one-more', true)).status, 429);
});

const BROWSER = { 'User-Agent': 'Mozilla/5.0 Chrome/140', 'Accept-Language': 'en' };

const readPost = (e: Env, slug: string, ip = '1.1.1.1', headers: Record<string, string> = BROWSER, origin = ORIGIN) =>
  worker
    .fetch(
      new Request('https://w/read', {
        method: 'POST',
        headers: { Origin: origin, 'CF-Connecting-IP': ip, ...headers },
        body: JSON.stringify({ slug }),
      }),
      e
    )
    .then(read);

test('each reader counts once per post', async () => {
  const e = env();
  await readPost(e, 'post');
  await readPost(e, 'post');
  await readPost(e, 'post', '2.2.2.2');
  await readPost(e, 'other');
  assert.equal((await get(e, 'post')).body.reads, 2);
});

test('bots, scripts and other sites are not readers', async () => {
  const e = env();
  await readPost(e, 'post', '1.1.1.1', { ...BROWSER, 'User-Agent': 'GPTBot/1.0' });
  await readPost(e, 'post', '2.2.2.2', { 'User-Agent': BROWSER['User-Agent'] });
  assert.equal((await readPost(e, 'post', '3.3.3.3', BROWSER, 'https://evil.example')).status, 403);
  assert.equal((await get(e, 'post')).body.reads, 0);
});

test('an address over its rate limit gets 429 and never reaches the database', async () => {
  const e: Env = {
    ...env(),
    DB: { prepare: () => assert.fail('the database was queried') },
    LIMITER: { limit: async () => ({ success: false }) },
  };
  assert.equal((await get(e, 'post')).status, 429);
  assert.equal((await vote(e, 'post', true)).status, 429);
});
