# 0004. Four-orientation cross layout via shared-geometry SVG transforms, paired for handedness

Date: 2026-09-07

## Status
Accepted

## Context
The demo's purpose is to show the same grid in four orientations —
rotations and reflections — arranged in a symmetric cross with a blank
center. Beyond the visual/mathematical demonstration, the README and
`Agents.md` document a product reason for this specific arrangement: on
a mobile screen, the parallelogram grid's two empty triangular corners
(see [0003](0003-cumulative-offset-parallelogram-grid.md)) are natural
thumb-rest zones, and a future two-player game needs each player's view
to put the action/button area in their own lower-thumb corner regardless
of which side of the cross they're looking at.

## Decision
`buildGridGroup()` computes the grid's coordinate geometry once. All
four orientations are produced by wrapping that same output in four
different SVG group `transform`s, not by computing four independent
coordinate sets:

| View | Transform | Handedness |
|---|---|---|
| Left Horizontal | `translate(tx,ty) rotate(180)` | Left-handed |
| Right Upright | `translate(...) rotate(90)` | Right-handed |
| Left Upright | `matrix(0,1,1,0,e,f)` (axis-swap) | Left-handed |
| Right Horizontal | `translate(...) scale(1,-1)` | Right-handed |

Each transform is deliberately chosen so the arrangement alternates
left-handed and right-handed views around the cross — verified in
`Agents.md` by checking each transform's determinant (`+1` = pure
rotation, `-1` = reflection). Every transform is paired with a matching
per-tile label counter-transform (e.g. `rotate(180, cx, cy)`, or
`matrix(0,1,1,0, cx-cy, cy-cx)` for the self-inverse axis-swap) so text
labels stay upright.

## Consequences
- Changing the base grid math (`hexRadius`, the `cx`/`cy` formulas)
  propagates to all four views automatically — no per-orientation
  geometry duplication.
- The cross always pairs one left-handed and one right-handed view on
  each axis, so a two-player game built on this geometry gives both
  players an ergonomically correct button/stats layout without either
  view needing special-cased game logic.
- Each transform needed its own hand-derived translation offset (`tx`,
  `ty`, or `e`, `f`) to land in the correct cross position, and its own
  label counter-transform — these are non-obvious to re-derive and are
  therefore spelled out per-view in `Agents.md` rather than left
  implicit in the code.
- `innerW = max(gridW, 2·gridH)` and `lscapeOffset` exist specifically to
  keep the two upright views from overlapping and to keep landscape
  views centered against them — added complexity that only exists
  because of the shared-transform approach, not the underlying grid math.
