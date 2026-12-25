Portfolio -- 


## RICOCHET scores

The game is a homepage widget for computers: windows 1024px and wider with a mouse or trackpad. Without a backend it keeps each browser's own best and shows no global best or leaderboard. Verified scores, the leaderboard and the global record need the Cloudflare Worker in `workers/ricochet` (D1 database). One-time setup:

```sh
cd workers/ricochet
npm install
npx wrangler login
npx wrangler d1 create workfolio-ricochet   # paste the printed id into wrangler.toml
npm run db:init                             # applies schema.sql
npx wrangler secret put IP_SALT             # any long random string
npm run deploy
```

A database created before player names needs `npm run db:migrate` once, before deploying the Worker.

Then add the Worker URL as the repository variable `RICOCHET_API_URL` (Settings > Secrets and variables > Actions > Variables) and re-run the deploy workflow.

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_RICOCHET_API_URL` | site build | Worker URL. Unset disables verified scores. |
| `IP_SALT` | Worker secret | Key for the IP hashes used for rate limits. |
| `ALLOWED_ORIGINS` | `wrangler.toml` | Sites allowed to call the Worker. |

A guest is an id the server issues, kept in a first-party cookie (`ricochet_player`) set by the page, with a localStorage copy. Safari may drop script-set cookies and storage after seven days without a visit.

Local run: `npm run db:init:local`, then `npx wrangler dev --port 8787 --var IP_SALT:dev` in `workers/ricochet`, and `NEXT_PUBLIC_RICOCHET_API_URL=http://localhost:8787 npm run dev` in the root (PowerShell: `$env:NEXT_PUBLIC_RICOCHET_API_URL='http://localhost:8787'; npm run dev`).

Scores are replayed by the server, which stops edited totals and resubmissions. It cannot stop a program that solves the puzzles, because the browser must know the board to draw it. Record names are not profanity filtered; clear one with:

```sh
npx wrangler d1 execute workfolio-ricochet --remote --command "UPDATE records SET name = NULL"
```

Tests: `npm run test:ricochet`. Change `RULESET_VERSION` in `src/lib/ricochet/config.ts` when a rule changes, then redeploy the Worker: records are kept per version.
