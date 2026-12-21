# Source of the page

This folder builds `../public/`, the site that `buildmore.pingai.eu` serves. Edit here, never in `public/`.

## Build

You need Node 22 (see `.nvmrc`), Python 3.12 (see `.python-version`) and the Python packages in `requirements.txt`.

```sh
cd source
npm ci
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
npm run build
```

`npm run build` bundles the 3D scene with esbuild, composes the page from the fragments in `spoj/`, and writes `../public/`. A second build gives byte-identical files. Then deploy from the repository root with `npx wrangler deploy`.

The build runs Stylelint first (`npx stylelint@16.26.1`, so it needs the network or a warm npm cache) and stops when a stylesheet uses a raw size instead of a token from `spoj/tokens.css`.

## Folders

- `spoj/`: the page that is live: HTML fragments, CSS, scripts, the form (`ui/`), the map (`maps/`), the 3D scene (`main.js` and the files it imports) and the legal documents (`docs/`).
- `share/`: turns the page into the production site (`production.py`: head tags, icons, the 404 page, `robots.txt`, `sitemap.xml`, `_headers`).
- `prelet/`, `tlocrt/`, `boje/`, `zvijezde/`, `atlas/`, `ping/`, `maketa/`: earlier design variants. Spoj still imports code, copy and the form markup from them, so they stay. The other variants that were tried are only on the `feat/landing-previews` branch.

## Not in git

- `spoj/orbit-576.webm` and `spoj/orbit-1344.webm` (38 MB). Put them in `spoj/` and the build copies them into `public/spoj/`. Without them the page falls back to still images.
- `share/key`, an optional secret for the preview build.

## Rarely needed

- `npm run pdf` reprints the rules, the privacy notice and the judges' sheet from `spoj/docs/`. Set `CHROME` to a Chromium or chrome-headless-shell binary first. Printing is not byte-identical, so commit the PDFs only when their text changed.
- `spoj/render-orbit.cjs <width> <height>` renders an orbit video after a build (set `CHROME`, have FFmpeg).
- `spoj/region.py` rebuilds `spoj/region.json.gz`. It needs map tiles (see its first lines), `STORE_DATA_DIR` and `mapbox-vector-tile`; the committed file is the current result.
- `prelet/`, `tlocrt/` and `boje/` have READMEs and helper scripts from when they were separate pages. Only the build above is kept working.
