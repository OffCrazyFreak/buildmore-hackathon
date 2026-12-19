# BuildMore

Website of the BuildMore student hackathon, 15 to 17 January 2027 at FER Zagreb: [buildmore.pingai.eu](https://buildmore.pingai.eu).

## Layout

- `public/`: the published site, static files only.
- `wrangler.json`: Cloudflare Workers config that serves `public/` on `buildmore.pingai.eu`.
- `archive/teaser/`: the first animated teaser page that GitHub Pages served until December 2026.

## Deploying

From the repository root: `npx wrangler deploy`. The Cloudflare account is the one `wrangler login` is signed in to.

## Missing from this repository

- The two orbit videos (`public/spoj/orbit-576.webm` and `public/spoj/orbit-1344.webm`, about 38 MB) are not committed. The page checks that the browser can play them and falls back to still images, so the site works without them.
- `public/` is generated output. The sources of the current design live outside this repository for now.
