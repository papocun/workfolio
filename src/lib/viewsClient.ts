/**
 * Client for the portfolio view counter.
 *
 * Views are counted by the Cloudflare Worker in `workers/views`, which tracks
 * each visitor IP (as a salted hash) and adds 1 only for a new session from
 * that IP. On top of that, this module:
 * - sends at most one "hit" per browser session, so a refresh never even asks
 *   to be counted;
 * - sends it only after a real person interacts with the page (moves the
 *   mouse, scrolls, taps or presses a key), and never from automated
 *   browsers or known bots and AI agents. Crawlers that only fetch the HTML
 *   never run this code at all.
 *
 * The Worker URL is public by design (`NEXT_PUBLIC_*` is embedded in the
 * JavaScript sent to every visitor); never put credentials here.
 */

const VIEWS_API = (process.env.NEXT_PUBLIC_VIEWS_API_URL || '').replace(/\/$/, '');
// Set once this browser session has been counted; survives refreshes, cleared when the browser closes.
const SESSION_KEY = 'views-counted';

// Until the Worker is deployed, a public counter stands in. It counts from 0 on top of STARTING_COUNT and
// gets the same real-person-only, once-per-session hits, but cannot de-duplicate
// by IP or filter bots on the server. Its key was created fresh, so no old
// page-load counts are in it.
const FALLBACK_API = 'https://countapi.mileshilliard.com/api/v1';
const FALLBACK_KEY = 'datafolio_real_visits_v2';
// The count shown on the site before this counter started; must match BASE_COUNT in workers/views/wrangler.toml.
const STARTING_COUNT = 128;

// Search engines, AI crawlers and agents, and scripted HTTP clients.
// Keep in step with BOT_UA in workers/views/src/index.ts.
const BOT_UA =
  /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|pagespeed|gptbot|chatgpt|oai-searchbot|claude|anthropic|perplexity|bytespider|ccbot|google-extended|googleother|bingpreview|applebot|facebookexternalhit|meta-externalagent|amazonbot|cohere|youbot|duckassist|diffbot|python|curl|wget|axios|node-fetch|undici|go-http|puppeteer|playwright|phantom|selenium/i;

const INTERACTIONS = ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'] as const;

function alreadyCountedThisSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markCountedThisSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Storage blocked: the Worker's per-IP session rule still prevents double counts.
  }
}

/** Automated browsers set navigator.webdriver; bots and agents name themselves in the UA. */
function looksAutomated(): boolean {
  return navigator.webdriver === true || BOT_UA.test(navigator.userAgent);
}

/** Resolves on the first real (isTrusted) interaction with the page. */
function firstInteraction(): Promise<void> {
  return new Promise((resolve) => {
    const done = (e: Event) => {
      if (!e.isTrusted) return;
      INTERACTIONS.forEach((t) => window.removeEventListener(t, done, true));
      resolve();
    };
    INTERACTIONS.forEach((t) => window.addEventListener(t, done, { capture: true, passive: true }));
  });
}

async function request(path: 'hit' | 'count'): Promise<number | null> {
  try {
    if (!VIEWS_API) {
      const res = await fetch(`${FALLBACK_API}/${path === 'hit' ? 'hit' : 'get'}/${FALLBACK_KEY}`, { cache: 'no-store' });
      // The key does not exist until the first real visit is counted.
      if (res.status === 404) return STARTING_COUNT;
      if (!res.ok) return null;
      const value = Number((await res.json())?.value);
      return Number.isFinite(value) && value >= 0 ? STARTING_COUNT + value : null;
    }
    const res = await fetch(`${VIEWS_API}/${path}`, {
      method: path === 'hit' ? 'POST' : 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const count = Number((await res.json())?.count);
    return Number.isFinite(count) && count >= 0 ? count : null;
  } catch {
    return null;
  }
}

// One count request and at most one hit per page load, shared by every counter on the page.
let started = false;
const listeners = new Set<(count: number) => void>();
let latest: number | null = null;

function publish(count: number | null) {
  if (count === null) return;
  latest = count;
  listeners.forEach((l) => l(count));
}

/**
 * Subscribes to the view count. Shows the current total straight away, and
 * records this visit once a person interacts with the page.
 * Returns an unsubscribe function.
 */
export function subscribeToViews(onCount: (count: number) => void): () => void {
  listeners.add(onCount);
  if (latest !== null) onCount(latest);

  if (!started) {
    started = true;
    request('count').then(publish);
    if (!alreadyCountedThisSession() && !looksAutomated()) {
      firstInteraction().then(async () => {
        const count = await request('hit');
        if (count !== null) markCountedThisSession();
        publish(count);
      });
    }
  }

  return () => {
    listeners.delete(onCount);
  };
}
