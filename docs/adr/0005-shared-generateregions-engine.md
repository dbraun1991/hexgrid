# 0005. Shared `generateRegions(cols, rows, dfs)` engine for BFS/DFS region coloring

Date: 2026-09-07

## Status
Accepted

## Context
Tiles-BFS (v0.6.0) flood-fills the grid into contiguous colored regions
of at most `rows` tiles by growing each region from a queue. Tiles-DFS
(v0.7.0) needed the same partitioning behavior — same shuffle, same
palette, same region-size cap — but growing from a stack instead, to
produce elongated snake-like tendrils rather than compact blobs.

## Decision
Implement one `generateRegions(cols, rows, dfs)` function. The only
difference between the two traversal orders is `frontier.shift()`
(queue/BFS) vs `frontier.pop()` (stack/DFS) when pulling the next tile to
grow a region from. `generateBFS`/`generateDFS` are thin wrappers over
`generateRegions`.

## Consequences
- BFS and DFS can't drift apart in shuffle order, palette generation, or
  region-size handling, since they share every line except the one
  `shift`/`pop` call.
- Adding a third traversal order (e.g. random pick from the frontier) is
  a one-line change to the existing function rather than a new
  copy-pasted implementation.
- `generateRegions` carries a boolean `dfs` flag selecting internal
  behavior rather than being two clearly separate algorithms — a minor
  readability cost accepted in exchange for eliminating duplication
  between two modes that are otherwise identical.
