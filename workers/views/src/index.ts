/**
 * Portfolio view counter: a Cloudflare Worker backed by a D1 (SQLite) database.
 *
 * A view counts once per new session per visitor IP:
 * - A refresh, a new tab or browsing within 30 minutes of the last request
 *   from that IP adds nothing.
 * - The same IP returning after 30+ minutes of no activity adds 1.
 *
 * Only real people count: a hit from a known bot, AI agent or script, or one
 * not sent from the portfolio itself, is ignored. The site also sends a hit
 * only after the visitor interacts with the page.
 *
 * IPs are never stored. Each one is hashed with a secret salt (IP_SALT), so
 * the database can recognise a returning visitor without holding the address.
 * Country, region and city come from Cloudflare's own lookup of the request.
 *
 * Routes:
 *   POST /hit    record this visit, return the total
 *   GET  /count  return the total without recording anything
 */

// Minimal D1 types, so the Worker builds without extra packages.
interface D1Result<T> {
  results: T[];
}
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
  all<T>(): Promise<D1Result<T>>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB: D1Database;
  /** Secret, set with `npx wrangler secret put IP_SALT`. */
  IP_SALT: string;
  /** Comma-separated origins allowed to call the Worker. */
  ALLOWED_ORIGINS: string;
  /** Views counted before this Worker existed, added to the total. */
  BASE_COUNT?: string;
}

interface CfProperties {
  country?: string;
  region?: string;
  city?: string;
}

// Idle time after which the same IP starts a new session.
const SESSION_MS = 30 * 60 * 1000;

// Search engines, AI crawlers and agents, and scripted HTTP clients.
// Keep in step with BOT_UA in src/lib/viewsClient.ts.
const BOT_UA =
  /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|pagespeed|gptbot|chatgpt|oai-searchbot|claude|anthropic|perplexity|bytespider|ccbot|google-extended|googleother|bingpreview|applebot|facebookexternalhit|meta-externalagent|amazonbot|cohere|youbot|duckassist|diffbot|python|curl|wget|axios|node-fetch|undici|go-http|puppeteer|playwright|phantom|selenium/i;

/**
 * A hit counts only if it looks like a real browser on the portfolio:
 * sent from an allowed origin, with a browser's Accept-Language header,
 * and not from a known bot, AI agent or script.
 */
function isHumanBrowser(request: Request, env: Env): boolean {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
  if (!allowed.includes(origin)) return false;
  const ua = request.headers.get('User-Agent') ?? '';
  if (!ua || BOT_UA.test(ua)) return false;
  if (!request.headers.get('Accept-Language')) return false;
  return true;
}

async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function totalViews(env: Env): Promise<number> {
  const row = await env.DB.prepare('SELECT COALESCE(SUM(sessions), 0) AS total FROM visitors').first<{
    total: number;
  }>();
  return (row?.total ?? 0) + (Number(env.BASE_COUNT) || 0);
}

async function recordVisit(request: Request, env: Env): Promise<void> {
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return;
  const cf = ((request as Request & { cf?: CfProperties }).cf ?? {}) as CfProperties;
  const now = Date.now();

  // New IP: insert with one session. Known IP: add a session only if it was
  // idle for longer than SESSION_MS, and always refresh last_seen so an
  // active visit keeps extending its session.
  await env.DB.prepare(
    `INSERT INTO visitors (ip_hash, first_seen, last_seen, sessions, country, region, city)
     VALUES (?1, ?2, ?2, 1, ?3, ?4, ?5)
     ON CONFLICT (ip_hash) DO UPDATE SET
       sessions  = sessions + CASE WHEN ?2 - last_seen > ?6 THEN 1 ELSE 0 END,
       last_seen = ?2,
       country   = COALESCE(?3, country),
       region    = COALESCE(?4, region),
       city      = COALESCE(?5, city)`
  )
    .bind(await hashIp(ip, env.IP_SALT), now, cf.country ?? null, cf.region ?? null, cf.city ?? null, SESSION_MS)
    .run();
}

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
  return {
    'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const cors = corsHeaders(request, env);
    const { pathname } = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      });

    try {
      if (pathname === '/hit' && request.method === 'POST') {
        // Bots and agents get the total back but are never counted.
        // Without the salt the stored hashes could be reversed to addresses.
        if (env.IP_SALT && isHumanBrowser(request, env)) await recordVisit(request, env);
        return json({ count: await totalViews(env) });
      }
      if (pathname === '/count' && request.method === 'GET') {
        return json({ count: await totalViews(env) });
      }
      return json({ error: 'not found' }, 404);
    } catch {
      return json({ error: 'unavailable' }, 500);
    }
  },
};
