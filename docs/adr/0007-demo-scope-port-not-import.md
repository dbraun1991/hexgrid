# 0007. Scope: visual/mathematical demo only — geometry is ported, not imported, into pot-dicewars

Date: 2026-09-07

## Status
Accepted

## Context
Hex Grid Mirror's hex coordinate math, SVG polygon construction, neighbor
topology, and BFS/DFS region coloring are directly reusable building
blocks for a hex-based dice game (`../pot-dicewars`). But this repo has
none of a game's other requirements: no territory/ownership concept, no
game state, no click/hit-testing interaction, no turn system, no combat
logic, no win condition, no networking, no animations.

## Decision
Hex Grid Mirror stays a standalone visual/mathematical demo. Everything
game-related is explicitly out of scope here and must be built in
`../pot-dicewars` instead. The reusable parts of this codebase (hex
geometry, SVG construction, neighbor topology, region coloring) are meant
to be **ported** — copied and adapted — into `../pot-dicewars/src/hex/`,
not consumed as a runtime or build-time dependency of this repository.

## Consequences
- This repo can stay zero-dependency (see [0001](0001-zero-build-vanilla-architecture.md))
  and evolve its internals freely — rename functions, restructure files —
  without ever breaking a downstream `import` from another project.
- `pot-dicewars` accepts a one-time manual copy-and-adapt cost instead of
  an ongoing dependency relationship; the two codebases are free to
  diverge afterward with no coordination required between them.
- Any change here that starts to smell like game logic (state that
  outlives a single render, click handlers beyond the Render button,
  anything resembling turns or ownership) is a signal to stop and ask
  whether that logic belongs in this repo at all, rather than expanding
  Hex Grid Mirror's scope by default.
