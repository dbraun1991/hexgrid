# 0006. Global mutable state with full SVG rebuild per render, no diffing

Date: 2026-09-07

## Status
Accepted

## Context
Every interaction with this demo — clicking Render, or the implicit
re-randomization of Islands/BFS/DFS placements on re-click — needs to
produce a new grid. There is no component framework and no virtual DOM
(see [0001](0001-zero-build-vanilla-architecture.md)).

## Decision
`render()` reads the current Columns/Rows/Color values from the DOM,
recomputes hex radius and all layout dimensions from those inputs, clears
the SVG container (`innerHTML = ''`), and rebuilds all four grids from
scratch as new SVG elements. There is no incremental DOM patching and no
diffing against the previous render's output — output is a pure function
of current inputs, reconstructed in full every time.

## Consequences
- Rendering logic stays simple: one function, no diff bookkeeping, no
  stale-element cleanup logic beyond the single `innerHTML = ''`.
- Correctness is easy to reason about: what's on screen is always
  exactly what the current inputs produce, with no risk of leftover
  elements from a previous configuration.
- Cost: every click tears down and rebuilds potentially thousands of SVG
  elements (up to 99×99 tiles × 4 orientations). Acceptable at this
  demo's scale and click-triggered (not continuous) render cadence.
- This approach would need revisiting — partial updates, or a
  canvas/WebGL renderer — before adding real-time interaction such as
  click-to-select or animated turns, which `Agents.md` already flags as
  explicitly out of scope for this project (see
  [0007](0007-demo-scope-port-not-import.md)).
