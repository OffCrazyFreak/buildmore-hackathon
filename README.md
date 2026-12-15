# BuildMore Hackathon

A single animated hero for the BuildMore Hackathon: the letters are the only light source, embers stream out of them across the screen, letters spring away from the pointer and spray sparks when they move fast, and a press pulls every ember inward.

## Structure

- `index.html`: markup, Google Fonts link and the concept comment on line 2.
- `style.css`: palette (including the ember colours and trail fade the canvas reads at startup), fonts and the glow on the headline.
- `main.js`: reads the palette and wires the shared modules together.
- `shared/`: ES modules and `hero.css`, one concern per file: the frame loop, canvas sizing, pointer state, text splitting, spring letters, the flow field, the ember field and trail drawing.

## Running locally

The page loads `main.js` as a native ES module, which browsers refuse over `file://`, so serve the folder over HTTP: `python3 -m http.server`, then open `http://localhost:8000/`. No build step, no bundler, no npm packages.

## Visit counting

`visit-count.js` prepares PostHog EU web analytics for the live site. It loads a fixed SDK version verified by the browser against a checksum. The public project token is blank until the privacy notice is published and a dedicated EU project with "Enable cookieless tracking" is ready. Both the developer preview and browsers with Global Privacy Control enabled skip analytics.

Once enabled, the teaser sends one page view per load with the page path, referring site, browser, operating system and device type, along with PostHog's reporting identifiers. It drops query strings and fragments and skips interaction capture. PostHog uses the connection IP and the browser's full user-agent string to count unique visitors per day. It removes both inputs from the event before storage. Its server discards the IP before its own location lookup ([PostHog's cookieless tracking documentation](https://posthog.com/tutorials/cookieless-tracking); upstream issue [PostHog/posthog#48660](https://github.com/PostHog/posthog/issues/48660), GeoIP returns null for cookieless events), so the page asks the Cloudflare Worker in `worker/visitor-country.js` for the visitor's country and adds it to the page view as `$geoip_country_code`. That fills the Countries table and the world map in Web analytics. The Worker answers with a two-letter code (or `null`), never returns or stores the IP, and allows only this site's origin. If the answer is blocked or takes longer than 1 second, the page view is sent without a country. There is no city or region.

The Worker is deployed on Cloudflare's free plan (100,000 requests a day, then page views carry no country) as `buildmore-visitor-country` with the custom domain `buildmore-geo.pingai.eu`. To redeploy it, upload `worker/visitor-country.js` as an ES module and attach the domain. If PostHog fixes #48660, delete the Worker, `COUNTRY_URL`, `lookUpCountry` and the `$geoip_country_code` line.

To activate visit counting:

1. In a dedicated [PostHog EU project](https://eu.posthog.com/) on the free plan, open Settings > Project > Web analytics, turn on "Enable cookieless tracking", and save.
2. Publish the privacy notice for the visit counting (it must say that Cloudflare works out the country from the IP address and that the IP address is not stored), then set `PROJECT_TOKEN` to the project's public token beginning with `phc_`. This token only sends events.
3. After publishing, open `https://buildmore.pingai.eu/` and check for a page view from that hostname in PostHog Web Analytics. Repeat with Global Privacy Control enabled and verify that the browser sends no analytics request.

[Published with GitHub Pages](https://offcrazyfreak.github.io/buildmore-hackathon/) from the `main` branch.
