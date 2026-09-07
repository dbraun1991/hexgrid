# 0002. No backend, no persistence — render is a pure function of current inputs

Date: 2026-09-07

## Status
Accepted

## Context
As a static demo, Hex Grid Mirror has no server-side component and no
need to remember anything between visits — the point is to explore
orientations and color modes interactively, not to save a particular
grid.

## Decision
There is no backend of any kind, and no persistence layer either:
no `localStorage`, no cookies, no URL query parameters, no server calls.
Every click of **Render** reads the current Columns/Rows/Color values
straight from the form and rebuilds the entire output from scratch;
nothing is written back anywhere.

## Consequences
- The app is trivially static-hostable (any file server, GitHub Pages,
  `file://`) with zero backend infrastructure to run or secure.
- No user data at rest, no privacy/consent surface.
- Columns, Rows, and Color mode selection reset on page reload, and
  Islands/BFS/DFS placements are freshly randomized every time —
  acceptable for a demo whose purpose is exploration, not saved state.
- If a future need arises to remember the last configuration (e.g. via
  `?cols=&rows=&color=` in the URL, following the pattern sibling
  projects use for view state), that's a deliberate addition, not
  something this architecture already supports.
