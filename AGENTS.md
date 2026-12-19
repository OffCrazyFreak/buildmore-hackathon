# AGENTS.md

Static site served by Cloudflare Workers from `public/`. No build step runs in this repository.

## Rules

- `public/` is generated output, so do not hand-edit it unless the source is missing; note the edit in the commit.
- Keep videos and other files over 5 MB out of git.
- Never deploy to `buildmore.pingai.eu` without the owner's go-ahead.
- `archive/teaser/` is the old GitHub Pages page. Leave it unchanged.
- No em dashes or en dashes anywhere: code, copy, commits.
- Commit message: `type(scope): Short summary in imperative mood`, with a `Changes:` list. No trailers.
