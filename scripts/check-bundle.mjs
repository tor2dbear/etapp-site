#!/usr/bin/env node
// Would anything unintended be published?
//
// The served bundle *is* the repo root — wrangler uploads the directory and
// `.assetsignore` names what to leave out. That makes it an exclusion list, which
// fails in the one direction nobody notices: a file nobody thought about is not
// left out, it is published. It did: node_modules/ (113 tracked files, playwright-core
// included) and package.json were both live on etapp.tor2dbear.com, verified 200, until
// this started running.
//
// So this turns the exclusion list around: every file has to be *either* something
// the board serves on purpose, or excluded. Anything else is reported.
//
// A plain script, not a test, on purpose. It runs from `predeploy` and from CI. Node
// builtins only; nothing to install.
//
// This file is the site's half: what *this* repo serves on purpose, which is its own
// statement and is written here. The rules — the matcher, the walk, the three readings,
// the report — are `scripts/lib/bundle-guard.mjs`, which is not edited here: it is copied
// from tor2dbear/roadmap by its mirror, beside the demo. A copy kept by hand drifted twice.
import { bundleGuard, runGuard, matcher, lines, report } from "./lib/bundle-guard.mjs";

// What the board serves, and what may live inside each of it. Patterns over *paths*,
// not a set of top-level names: `data` and `fonts` are directories, and a name-only
// rule passes anything dropped inside them — `data/notes.txt` publishes just as
// readily as a file in the root. Naming the contents is also the only way the list
// says what it means.
// Nothing here is required to exist: an instance without `_headers`, or a fresh
// checkout before the first harvest, is not broken. This asks what may ship, not
// what must.
export const SERVED = {
  "index.html": /^index\.html$/,
  "demo/index.html": /^demo\/index\.html$/,
  "demo/app.js": /^demo\/app\.js$/,
  // How a puck's frontmatter is spelled, shared by the board and the CLI. The board loads
  // it as a classic script before app.js, so the demo needs it beside app.js — the mirror
  // copies it from tor2dbear/roadmap along with the other board files.
  "demo/format.js": /^demo\/format\.js$/,
  "demo/styles.css": /^demo\/styles\.css$/,
  "demo/data": /^demo\/data\/roadmap\.(json|js)$/,
  // LICENSE.md belongs in the bundle and is not an oversight: Geist is OFL-1.1, which
  // requires the licence to travel with the font files.
  "demo/fonts": /^demo\/fonts\/([\w.-]+\.woff2|LICENSE\.md)$/,
};
const guard = bundleGuard(SERVED);
export const served = guard.served;
export const auditBundle = guard.auditBundle;
export { matcher, lines, report };

await runGuard(import.meta.url, guard);
