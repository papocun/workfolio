/**
 * Upvotes and reader counts on writing posts: a Cloudflare Worker backed by a D1 (SQLite) database.
 *
 * One upvote and one read per post per IP. The IP is stored only as a salted hash. IPv6
 * addresses are cut to their /64, since one device changes the rest at will.
 *
 * Routes:
 *   GET  /stats?slug=x          -> { count, voted, reads }
 *   POST /vote {slug, voted}    -> the same, after adding or taking back the upvote
 *   POST /read {slug}           -> the same, after counting this reader
 */

import { voterAddress } from '../../../src/lib/ipBlock.ts';

// Minimal D1 types, so the Worker builds without extra packages.
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
}

export interface Env {
  DB: { prepare(query: string): D1PreparedStatement };
  /** Secret, set with `npx wrangler secret put IP_SALT`. */
  IP_SALT: string;
  /** Comma-separated origins allowed to call the Worker. */
  ALLOWED_ORIGINS: string;
  /** Cloudflare rate limit per address. Absent in tests. */
  LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

const SLUG = /^[a-z0-9-]{1,100}$/;
// The Worker cannot see the post list, so this stops one visitor filling the table with made-up slugs.
const MAX_VOTES_PER_IP = 50;
const MAX_READS_PER_IP = 200;
// Keep in step with BOT_UA in src/lib/viewsClient.ts.
const BOT_UA =
  /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|pagespeed|gptbot|chatgpt|oai-searchbot|claude|anthropic|perplexity|bytespider|ccbot|google-extended|googleother|bingpreview|applebot|facebookexternalhit|meta-externalagent|amazonbot|cohere|youbot|duckassist|diffbot|python|curl|wget|axios|node-fetch|undici|go-http|puppeteer|playwright|phantom|selenium/i;

async function readBody(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 1000) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${voterAddress(ip)}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function state(env: Env, slug: string, voter: string) {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS count, COALESCE(SUM(ip_hash = ?2), 0) AS mine,
       (SELECT COUNT(*) FROM reads WHERE slug = ?1) AS reads
     FROM votes WHERE slug = ?1`
  )
    .bind(slug, voter)
    .first<{ count: number; mine: number; reads: number }>();
  return { count: row?.count ?? 0, voted: (row?.mine ?? 0) > 0, reads: row?.reads ?? 0 };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
    const origin = request.headers.get('Origin') ?? '';
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    };
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    try {
      const url = new URL(request.url);
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip || !env.IP_SALT) return json({ error: 'unavailable' }, 500);
      if (env.LIMITER && !(await env.LIMITER.limit({ key: voterAddress(ip) })).success) {
        return json({ error: 'too many requests' }, 429);
      }

      if (url.pathname === '/stats' && request.method === 'GET') {
        const slug = url.searchParams.get('slug') ?? '';
        if (!SLUG.test(slug)) return json({ error: 'bad slug' }, 400);
        return json(await state(env, slug, await hashIp(ip, env.IP_SALT)));
      }

      if (url.pathname === '/vote' && request.method === 'POST') {
        if (!allowed.includes(origin)) return json({ error: 'origin not allowed' }, 403);
        const body = (await readBody(request)) as { slug?: unknown; voted?: unknown } | null;
        const { slug, voted } = body ?? {};
        if (typeof slug !== 'string' || !SLUG.test(slug) || typeof voted !== 'boolean') {
          return json({ error: 'bad request' }, 400);
        }
        const voter = await hashIp(ip, env.IP_SALT);
        if (voted) {
          const mine = await env.DB.prepare('SELECT COUNT(*) AS n FROM votes WHERE ip_hash = ?')
            .bind(voter)
            .first<{ n: number }>();
          if ((mine?.n ?? 0) >= MAX_VOTES_PER_IP && !(await state(env, slug, voter)).voted) {
            return json({ error: 'too many votes' }, 429);
          }
          await env.DB.prepare('INSERT OR IGNORE INTO votes (slug, ip_hash, created_at) VALUES (?, ?, ?)')
            .bind(slug, voter, Date.now())
            .run();
        } else {
          await env.DB.prepare('DELETE FROM votes WHERE slug = ? AND ip_hash = ?').bind(slug, voter).run();
        }
        return json(await state(env, slug, voter));
      }

      if (url.pathname === '/read' && request.method === 'POST') {
        if (!allowed.includes(origin)) return json({ error: 'origin not allowed' }, 403);
        const body = (await readBody(request)) as { slug?: unknown } | null;
        const slug = body?.slug;
        if (typeof slug !== 'string' || !SLUG.test(slug)) return json({ error: 'bad request' }, 400);
        const reader = await hashIp(ip, env.IP_SALT);
        const ua = request.headers.get('User-Agent') ?? '';
        // Bots and scripts see the numbers but are never counted.
        if (ua && !BOT_UA.test(ua) && request.headers.get('Accept-Language')) {
          await env.DB.prepare(
            `INSERT OR IGNORE INTO reads (slug, ip_hash, created_at)
             SELECT ?1, ?2, ?3 WHERE (SELECT COUNT(*) FROM reads WHERE ip_hash = ?2) < ?4`
          )
            .bind(slug, reader, Date.now(), MAX_READS_PER_IP)
            .run();
        }
        return json(await state(env, slug, reader));
      }

      return json({ error: 'not found' }, 404);
    } catch {
      return json({ error: 'unavailable' }, 500);
    }
  },
};
