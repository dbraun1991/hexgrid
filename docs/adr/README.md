# Architecture Decision Records

This directory records the architecturally significant decisions behind
Hex Grid Mirror, in [MADR](https://adr.github.io/madr/)-style format.

These ADRs are **retroactive**: the decisions were made during initial and
ongoing development (commits dated 2026-04-17, see the repo's git history
and `Changelog.md`) and are documented here after the fact, based on the
state of the code — and of `README.md`/`Agents.md`, which already captured
most of this reasoning inline — as of 2026-09-07. Dates on individual
records mark when the record was written, not when the decision was first
made.

## Index

| # | Title | Status |
|---|-------|--------|
| [0001](0001-zero-build-vanilla-architecture.md) | Zero-build, framework-free vanilla architecture | Accepted |
| [0002](0002-no-backend-no-persistence.md) | No backend, no persistence — render is a pure function of current inputs | Accepted |
| [0003](0003-cumulative-offset-parallelogram-grid.md) | Cumulative row-offset parallelogram grid, not alternating offset-row rectangle | Accepted |
| [0004](0004-cross-layout-shared-transforms-handedness.md) | Four-orientation cross layout via shared-geometry SVG transforms, paired for handedness | Accepted |
| [0005](0005-shared-generateregions-engine.md) | Shared `generateRegions(cols, rows, dfs)` engine for BFS/DFS region coloring | Accepted |
| [0006](0006-global-state-full-svg-rebuild.md) | Global mutable state with full SVG rebuild per render, no diffing | Accepted |
| [0007](0007-demo-scope-port-not-import.md) | Scope: visual/mathematical demo only — geometry is ported, not imported, into pot-dicewars | Accepted |

## Template

New records should follow this shape:

```markdown
# NNNN. Title

Date: YYYY-MM-DD

## Status
Proposed | Accepted | Deprecated | Superseded by [NNNN](NNNN-....md)

## Context
What forces (technical, product, constraints) led to this decision?

## Decision
What was decided, stated as a clear sentence.

## Consequences
What becomes easier or harder as a result? Include trade-offs, not just upside.
```
