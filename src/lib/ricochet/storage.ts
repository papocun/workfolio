/**
 * What this browser remembers: the guest identity (a first-party cookie, with a
 * localStorage copy), its own best score, and the last scores the server sent.
 */

import { RULESET_VERSION } from './config.ts';

// Keyed by ruleset version, so a best from older rules is not carried over.
const KEY = `datafolio-ricochet-${RULESET_VERSION}`;
const COOKIE = 'ricochet_player';
/** The longest lifetime browsers accept. */
const COOKIE_SECONDS = 400 * 24 * 60 * 60;

export interface Player { id: string; secret: string }
export interface Record { score: number; name: string }
export interface Scores { personal: number | null; global: Record | null; players: number | null; name: string | null }

export interface Data {
  /** Best score played here, used while the server cannot be reached. */
  best: number;
  /** The last scores the server reported. */
  server: Scores | null;
  player: Player | null;
}

export const EMPTY: Data = { best: 0, server: null, player: null };

const score = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;

export function parse(raw: string | null): Data {
  try {
    const d = JSON.parse(raw ?? 'null');
    if (!d || typeof d !== 'object') return EMPTY;
    const global = d.server?.global;
    return {
      best: score(d.best) ? d.best : 0,
      server: d.server
        ? {
            personal: score(d.server.personal) ? d.server.personal : null,
            global: score(global?.score) && typeof global.name === 'string' ? { score: global.score, name: global.name } : null,
            players: score(d.server.players) ? d.server.players : null,
            name: typeof d.server.name === 'string' ? d.server.name : null,
          }
        : null,
      player: typeof d.player?.id === 'string' && typeof d.player?.secret === 'string' ? d.player : null,
    };
  } catch {
    return EMPTY;
  }
}

/** The guest in a cookie header, or null. */
export function fromCookie(cookies: string): Player | null {
  const value = cookies.split('; ').find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [id, secret] = value?.split('.') ?? [];
  return id && secret ? { id, secret } : null;
}

/* ── Browser store ─────────────────────────────────────────── */

const listeners = new Set<() => void>();
let cache: { raw: string | null; data: Data } = { raw: null, data: EMPTY };
// Used when storage is blocked or full, so the current visit still works.
let fallback: string | null = null;

/** Returns the same object until the stored text changes, as useSyncExternalStore requires. */
export function getSnapshot(): Data {
  let raw = fallback;
  try {
    raw ??= localStorage.getItem(KEY);
  } catch {
    // Storage blocked: keep what is in memory.
  }
  if (raw !== cache.raw) cache = { raw, data: parse(raw) };
  return cache.data;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

export function update(change: (data: Data) => Data) {
  const raw = JSON.stringify(change(getSnapshot()));
  try {
    localStorage.setItem(KEY, raw);
    fallback = null;
  } catch {
    fallback = raw;
  }
  listeners.forEach((l) => l());
}

/** The cookie is the primary record of who is playing. */
export const getPlayer = (): Player | null => fromCookie(document.cookie) ?? getSnapshot().player;

export function setPlayer(player: Player | null) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  const age = player ? COOKIE_SECONDS : 0;
  document.cookie = `${COOKIE}=${player ? `${player.id}.${player.secret}` : ''}; Max-Age=${age}; Path=/; SameSite=Lax${secure}`;
  update((d) => ({ ...d, player }));
}
