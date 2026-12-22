# AGENTS.md — etapp-site

> **Shared rules:** this repo follows the tor2dbear shared rules, vendored in
> [`.shared/`](.shared/AGENTS.md). Read `.shared/AGENTS.md` first; this file adds what is
> particular to etapp-site, and `## Local deviations` at the end says where it differs.

The landing page and live demo for [Etapp](https://github.com/tor2dbear/etapp), at
etapp.tor2dbear.com. Read [`README.md`](README.md) first. Marketing and demo only — the tool
itself is `tor2dbear/etapp`. The plan lives as pucks in [`roadmap/`](roadmap/).

## What is served — the guard

The Worker serves the repo root minus `.assetsignore`, and an exclusion list fails silently: a
file nobody thought about is published (it happened — `node_modules/` was live). So
`scripts/check-bundle.mjs` turns it around: every file is either listed in its `SERVED` patterns
or excluded, or the check fails. It runs in CI and before every deploy (`predeploy`,
`preversions:upload`). A new file that should ship goes into `SERVED`; anything else goes into
`.assetsignore`. Never weaken the guard to make a file pass. The guard is two files:
`scripts/check-bundle.mjs` holds `SERVED`, this repo's own list, and is edited here;
`scripts/lib/bundle-guard.mjs` holds the rules and is mirrored from `tor2dbear/roadmap` like the
demo — change the rules there, never here.

## The demo

`/demo` is a live Etapp board on **fictional** data. `tor2dbear/roadmap`'s product sync
(`sync-product.yml`) mirrors the board into this repo — `demo/index.html`, `demo/app.js`, `demo/format.js`,
`demo/styles.css` and `demo/fonts/` — and regenerates `demo/data/roadmap.{json,js}` from the
fixture in `demo/data/fixture/` with `demo/data/build.mjs` (commits "refresh demo board from
tool"). None of those files is edited here: the next run overwrites them. Change the board in
`tor2dbear/roadmap`, and the fixture here. Running `build.mjs` by hand needs a checkout of
`tor2dbear/roadmap` beside this one and `ROADMAP_HARVEST=../roadmap/scripts/harvest.mjs`.

## Security boundaries

What is served is the boundary: a change to `.assetsignore`, to `SERVED` in
`scripts/check-bundle.mjs` or to `wrangler.jsonc` gets a security review here. The guard's
*rules* (`scripts/lib/bundle-guard.mjs`) are not changed here: they are reviewed — security review
included — in `tor2dbear/roadmap`, where they live, and arrive with the mirror.

## Tests

`npm test` (Node's own runner, no install) and `npm run check` (the guard).

## Local deviations

- **No changelog or version** (`.shared/rules/versioning.md`): a marketing site with no
  releases; the fleet check runs without its changelog part.
- **A bot pushes to `main`** (`.shared/rules/git-and-pr.md`): the demo mirror commits straight to
  `main`, without a PR — the board's files and the guard's rulebook. What protects those pushes is
  the review they had in `tor2dbear/roadmap`, the guard at deploy time (next point) and
  `check.yml`, which also runs on push to `main` — after the fact.
- **Workers Builds runs `npm run deploy` / `npm run versions:upload`** (`.shared/rules/cloudflare.md`
  says `npx wrangler …`): the npm scripts are how `predeploy` / `preversions:upload` reach the
  guard before every deploy. Don't "align" the dashboard with the shared table.
- **No dry-run deploy in the gate** (`.shared/rules/git-and-pr.md`): nothing to build; the guard
  checks what would be uploaded.
- **Puck frontmatter** (`.shared/rules/roadmap.md`): not validated in the gate yet.
