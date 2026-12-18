# BuildMore previews

Run `sh landing-five/cjelina/pokreni.sh` from this folder to serve the saved gallery on http://127.0.0.1:8743/. Only the gallery's public folder is served. The archived experiments and their screenshots are in landing-five. The public site and the earlier teaser are snapshots only.

Run `sh snapshot.sh` in the local landing-history worktree to copy the current scratch files before a commit. Review the diff before committing. Local access keys, redirects containing them, Python caches and Wrangler state stay outside Git.

## Zagreb flight

The Spoj camera uses the same campus, entrance and landmark geometry at every distance. The hall groups identical static shapes for rendering and keeps the video wall independent. From landing-five/cjelina, run `python3 tlocrt/build.py` and `node spoj/fidelity.cjs` to rebuild and test ten camera positions. To refresh the software playback files, run `node spoj/render-orbit.cjs 1344 840` and `node spoj/render-orbit.cjs 576 1024` before `node qa.cjs spoj` and `python3 share/build.py`. These generation scripts use local fonts, the existing graphics toolchain and FFmpeg. The saved gallery runs without rebuilding.
