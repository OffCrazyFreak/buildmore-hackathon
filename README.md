# BuildMore

Website of the BuildMore student hackathon, 15 to 17 January 2027 at FER Zagreb: [buildmore.pingai.eu](https://buildmore.pingai.eu).

## Layout

- `public/`: the published site, static files only.
- `wrangler.json`: Cloudflare Workers config that serves `public/` on `buildmore.pingai.eu`.
- `src/`: the Worker. It saves applications from the form (`POST /api/prijava`), lists registered team names for the team field (`GET /api/timovi`) and shows the applications on `/admin` to the organiser signed in through Cloudflare Access (an emailed one-time code; the application is "BuildMore prijave" in Zero Trust, and `ACCESS_TEAM` and `ACCESS_AUD` in `wrangler.json` must match it), with a CSV export at `/admin/prijave.csv`. Everything else is served from `public/`.
- `src/analytics.js`: a same-origin proxy from `/e/*` to PostHog EU, plus `/e/country`, which answers with the visitor's two-letter country and never the IP address.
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

## Analytics

The page counts visits with PostHog EU in cookieless mode: no cookies, nothing stored in the browser and no consent banner, the same setup as Kormilo. The page script comes from the design source (`spoj/ui/analytics.js`), not from this repository. It records a page view for every tour stop with how the visitor got there (wheel, touch, key, arrow, header, wall tab or the scroll cue), clicks, rage and dead clicks, heatmaps, web vitals, and its own form events: `form_started`, `form_field_filled`, `form_field_cleared`, `form_field_error`, `form_submit_attempted`, `form_submitted`, `form_submit_failed` and `scroll_hint_shown`. Events carry field names only, never what anyone typed. Addresses lose their query and fragment, because the CV link holds a secret key.

Session replay and surveys are off, because PostHog cannot run them in cookieless mode and they would need consent. Croatian law (ZEK article 43(4)) and AZOP read analytics as needing consent; the owner accepted running cookieless without a banner, and the privacy notice says what is measured.

The script runs only on `https://buildmore.pingai.eu`. Its public project token belongs to the BuildMore organisation in PostHog EU. It skips browsers that send Global Privacy Control. Visitors switch it off with `?analitika=ne`, which the browser remembers, and back on with `?analitika=da`.

The PostHog project must have "Enable cookieless tracking" switched on (Settings, Web analytics), or PostHog drops every event. PostHog's data processing agreement covers the free plan, and it is signed in the project settings.

## Missing from this repository

- The two orbit videos (`public/spoj/orbit-576.webm` and `public/spoj/orbit-1344.webm`, about 38 MB) are not committed. The page checks that the browser can play them and falls back to still images, so the site works without them.
- `public/` is generated output. The sources of the current design live outside this repository for now.
