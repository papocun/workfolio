// GitHub Pages cannot send response headers, so after the build each page gets its
// Content-Security-Policy as a <meta> tag. Inline scripts are allowed by hash only:
// injected ones do not run.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const origin = (url) => (url ? [new URL(url).origin] : []);

// Every host the browser fetches from. A new one must be added here, or the CSP blocks it.
const connect = [
  "'self'",
  'https://github-contributions-api.jogruber.de',
  'https://leetcode-api-faisalshohag.vercel.app',
  'https://countapi.mileshilliard.com',
  ...origin(process.env.NEXT_PUBLIC_VIEWS_API_URL),
  ...origin(process.env.NEXT_PUBLIC_RICOCHET_API_URL),
  ...origin(process.env.NEXT_PUBLIC_UPVOTES_API_URL),
  // posthog-js also loads its config and helper scripts from the assets host.
  ...(process.env.NEXT_PUBLIC_POSTHOG_KEY ? ['https://*.posthog.com'] : []),
];
const posthog = process.env.NEXT_PUBLIC_POSTHOG_KEY ? ['https://*.posthog.com'] : [];

/** Scripts the browser would run from the page itself. JSON data blocks are not run. */
function hashes(html) {
  const found = new Set();
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attributes) || /type="application\/(ld\+)?json"/.test(attributes) || !body) continue;
    found.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
  return [...found];
}

function policy(html) {
  return [
    "default-src 'self'",
    ['script-src', "'self'", ...hashes(html), ...posthog].join(' '),
    // Style attributes are used throughout.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    ['connect-src', ...connect].join(' '),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

let pages = 0;
for (const name of fs.readdirSync('out', { recursive: true })) {
  if (!name.endsWith('.html')) continue;
  const file = path.join('out', name);
  const html = fs.readFileSync(file, 'utf8');
  // After the charset tag, which must stay near the top; before any script.
  const at = html.match(/<head>(<meta charSet="[^"]*"\/>)?/i);
  if (!at) throw new Error(`no <head> in ${file}`);
  const end = at.index + at[0].length;
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy(html)}"/>`;
  fs.writeFileSync(file, html.slice(0, end) + meta + html.slice(end));
  pages++;
}
console.log(`CSP added to ${pages} pages`);
