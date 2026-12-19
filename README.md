# BuildMore

Website of the BuildMore student hackathon, 15 to 17 January 2027 at FER Zagreb: [buildmore.pingai.eu](https://buildmore.pingai.eu).

## Layout

- `public/`: the published site, static files only.
- `wrangler.json`: Cloudflare Workers config that serves `public/` on `buildmore.pingai.eu`.
- `archive/teaser/`: the first animated teaser page that GitHub Pages used to serve.

## Deploying

From the repository root: `npx wrangler deploy`. The Cloudflare account is the one `wrangler login` is signed in to.

## Missing from this repository

- The two orbit videos (`public/spoj/orbit-576.webm` and `public/spoj/orbit-1344.webm`, about 38 MB) are not committed. The page checks that the browser can play them and falls back to still images, so the site works without them.
- `public/` is generated output. The sources of the current design live outside this repository for now.

## Visit counting

`public/visit-count.js` prepares PostHog EU web analytics for the live site. It is not loaded by any page yet, so nothing is counted. It loads a fixed SDK version verified by the browser against a checksum. The public project token is blank until the privacy notice is published and a dedicated EU project with "Enable cookieless tracking" is ready. Both the developer preview and browsers with Global Privacy Control enabled skip analytics.

Once enabled, the page sends one page view per load with the page path, referring site, browser, operating system and device type, along with PostHog's reporting identifiers. It drops query strings and fragments and skips interaction capture. PostHog uses the connection IP and the browser's full user-agent string to count unique visitors per day. It removes both inputs from the event before storage. Its server discards the IP before its own location lookup ([PostHog's cookieless tracking documentation](https://posthog.com/tutorials/cookieless-tracking); upstream issue [PostHog/posthog#48660](https://github.com/PostHog/posthog/issues/48660), GeoIP returns null for cookieless events), so the page asks the Cloudflare Worker in `worker/visitor-country.js` for the visitor's country and adds it to the page view as `$geoip_country_code`. That fills the Countries table and the world map in Web analytics. The Worker answers with a two-letter code (or `null`), never returns or stores the IP, and allows only this site's origin. If the answer is blocked or takes longer than 1 second, the page view is sent without a country. There is no city or region.

The Worker is deployed on Cloudflare's free plan (100,000 requests a day, then page views carry no country) as `buildmore-visitor-country` with the custom domain `buildmore-geo.pingai.eu`. To redeploy it, upload `worker/visitor-country.js` as an ES module and attach the domain. If PostHog fixes #48660, delete the Worker, `COUNTRY_URL`, `lookUpCountry`, the `visitorCountry = await lookUpCountry();` call and the `$geoip_country_code` line, and keep the `startVisitCount()` call.

To activate visit counting:

1. In a dedicated [PostHog EU project](https://eu.posthog.com/) on the free plan, open Settings > Project > Web analytics, turn on "Enable cookieless tracking", and save.
2. Publish the privacy notice for the visit counting (it must say that Cloudflare works out the country from the IP address and that the IP address is not stored), then set `PROJECT_TOKEN` to the project's public token beginning with `phc_`. This token only sends events.
3. Load the script from the page with `<script type="module" src="/visit-count.js"></script>`. After publishing, open `https://buildmore.pingai.eu/` and check for a page view from that hostname in PostHog Web Analytics. Repeat with Global Privacy Control enabled and verify that the browser sends no analytics request.
