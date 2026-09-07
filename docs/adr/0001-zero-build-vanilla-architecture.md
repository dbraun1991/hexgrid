# 0001. Zero-build, framework-free vanilla architecture

Date: 2026-09-07

## Status
Accepted

## Context
Hex Grid Mirror is a small browser-based tech demo: enter columns/rows,
pick a color mode, click Render, see a hex grid. The intended use case is
opening `index.html` directly — no install step, no server — matching how
the README documents usage ("Open `index.html` in any modern browser. No
build step, no dependencies.").

Introducing a bundler, a frontend framework (React/Vue/etc.), or a module
system would add a build step and a `node_modules` tree for an app whose
entire logic is a few hundred lines of coordinate math and SVG
construction.

## Decision
The app is split into three plain files with no build step and no
external dependencies: `index.html` (thin shell — inputs, dropdown,
button, SVG container), `css/style.css` (layout and UI styling only), and
`js/main.js` (all rendering logic). There is no module system — every
function in `main.js` is globally scoped and called directly from
`index.html`'s inline event handlers.

## Consequences
- Zero setup: cloning the repo and opening `index.html` works; nothing to
  `npm install`, nothing to compile.
- No dependency updates, no `package.json`/lockfile, no supply-chain
  surface from third-party packages.
- Works from `file://` as well as any static host.
- All rendering logic lives in one un-namespaced file; as features are
  added, `main.js` is the only place to look, but there's no module
  boundary between hex geometry, layout math, color modes, and DOM
  wiring — accepted while the file stays a few hundred lines.
- Rules out `import`/`export`, JSX, TypeScript, or any npm-only library
  without revisiting this decision first.
