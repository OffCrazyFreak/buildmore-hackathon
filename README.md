# BuildMore

Website of the BuildMore student hackathon, 15 to 17 January 2027 at FER Zagreb: [buildmore.pingai.eu](https://buildmore.pingai.eu).

## Layout

- `public/`: the published site, static files only.
- `wrangler.json`: Cloudflare Workers config that serves `public/` on `buildmore.pingai.eu`.
- `src/`: the Worker. It saves applications from the form (`POST /api/prijava`), lists registered team names for the team field (`GET /api/timovi`) and shows the applications on `/admin` to the organiser signed in through Cloudflare Access (an emailed one-time code; the application is "BuildMore prijave" in Zero Trust, and `ACCESS_TEAM` and `ACCESS_AUD` in `wrangler.json` must match it), with a CSV export at `/admin/prijave.csv`. Everything else is served from `public/`.
- `db/schema.sql`: the `applications` table in the Turso database.
- `archive/teaser/`: the first animated teaser page that GitHub Pages used to serve.

## Deploying

From the repository root: `npx wrangler deploy`. The Cloudflare account is the one `wrangler login` is signed in to.

The Worker needs three secrets, set once with `npx wrangler secret put <NAME>`:

- `TURSO_URL`: the database's HTTP address, `https://<database>-<organization>.<region>.turso.io` (the `libsql://` address with `https://` in front).
- `TURSO_TOKEN`: a read and write token for that database.
- `ACCESS_EMAILS`: comma separated, lowercase emails of the organisers allowed on `/admin`. Keep it in step with the Access policy.

For `npx wrangler dev`, put the same three in `.dev.vars`, which git ignores. That talks to the real database, so delete test rows afterwards.

A new database gets its table by running `db/schema.sql` once, for example in the Turso web shell.

The database is on Turso's free plan. Supabase, which owns Turso, excludes the free plan from its data processing agreement (https://supabase.com/terms), and Turso is not on the EU-US Data Privacy Framework list. The privacy notice says so. Any paid Turso plan gets the agreement, with the EU standard contractual clauses, automatically (https://turso.tech/dpa).

The form also has a hidden field that only bots fill, and each IP may send 10 requests a minute to `/api` and `/admin`.

## Missing from this repository

- The two orbit videos (`public/spoj/orbit-576.webm` and `public/spoj/orbit-1344.webm`, about 38 MB) are not committed. The page checks that the browser can play them and falls back to still images, so the site works without them.
- `public/` is generated output. The sources of the current design live outside this repository for now.
