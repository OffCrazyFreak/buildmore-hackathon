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

Once enabled, the teaser sends one page view per load with the page path, referring site, browser, operating system and device type, along with PostHog's reporting identifiers. It drops query strings and fragments and skips interaction capture. PostHog uses the connection IP and the browser's full user-agent string to count unique visitors per day. It removes both inputs from the event before storage. Its server discards the IP before looking up location, so country and city reports will be empty. See [PostHog's cookieless tracking documentation](https://posthog.com/tutorials/cookieless-tracking).

To activate visit counting:

1. In a dedicated [PostHog EU project](https://eu.posthog.com/) on the free plan, open Settings > Project > Web analytics, turn on "Enable cookieless tracking", and save.
2. Publish the privacy notice for the visit counting, then set `PROJECT_TOKEN` to the project's public token beginning with `phc_`. This token only sends events.
3. After publishing, open `https://buildmore.pingai.eu/` and check for a page view from that hostname in PostHog Web Analytics. Repeat with Global Privacy Control enabled and verify that the browser sends no analytics request.

[Published with GitHub Pages](https://offcrazyfreak.github.io/buildmore-hackathon/) from the `main` branch.
