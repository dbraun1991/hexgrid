# 0003. Cumulative row-offset parallelogram grid, not alternating offset-row rectangle

Date: 2026-09-07

## Status
Accepted

## Context
The common "offset coordinate" approach to hex grids alternates the
horizontal shift direction every other row, producing a rectangular
bounding shape. Hex Grid Mirror instead shifts every row cumulatively
further right than the last:

```
cx(col, row) = offsetX + w/2 + col·w + row·(w/2)
cy(col, row) = offsetY + r   + row·1.5r
```

## Decision
Use a cumulative per-row offset rather than alternating rows. This is an
explicit, accepted trade-off, documented in `Agents.md`: "This produces
an approximate parallelogram shape (the right edge is not perfectly
straight at hex resolution, by design)."

## Consequences
- The grid reads visually as a parallelogram/rhombus, not a rectangle —
  which leaves two empty triangular corners inside the bounding box (one
  near the top, one near the bottom).
- Those two empty corners are what make the cross layout's handedness
  property possible at all (see [0004](0004-cross-layout-shared-transforms-handedness.md)):
  a rectangular offset grid wouldn't have a natural thumb-rest gap to
  place a button/stats area into.
- Trade-off: by rectangular-grid standards, two triangular regions of
  the bounding box are always "wasted" empty space. This is treated as a
  feature (mobile ergonomics), not a rendering inefficiency to fix.
- `hexNeighbors` (used by the BFS/DFS color modes, see
  [0005](0005-shared-generateregions-engine.md)) must use this grid's
  specific adjacency pattern rather than a textbook offset-coordinate
  neighbor table, since the two aren't topologically identical.
