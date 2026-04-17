# Hex Grid Mirror — Agent Reference

## Purpose

Browser-based visual/mathematical tech demo (no framework, no build tool). Renders a pointy-top parallelogram hex grid in four orientations arranged in a cross, demonstrating rotation and reflection symmetry. All logic is in `js/main.js`.

## Architecture

All logic lives in `js/main.js`. No module system; all functions are globally scoped. `index.html` is a thin shell. `css/style.css` handles layout only.

### Rendering pipeline

```
render()
  ├── clamp + swap cols/rows (enforce cols ≥ rows)
  ├── hexRadius()              → r fitting grid into ~480px
  ├── compute gridW, gridH, innerW, svgW, svgH
  ├── generate color map       → generateIslands / generateBFS / generateDFS / null
  ├── draw 4 background rects  → behind all grids
  ├── buildGridGroup()         → Left Horizontal  → rotate(180) transform
  ├── buildGridGroup()         → Right Upright    → translate+rotate(90) transform
  ├── buildGridGroup()         → Left Upright     → matrix(0,1,1,0,e,f) transform
  └── buildGridGroup()         → Right Horizontal → translate+scale(1,−1) transform
```

### Key functions

| Function | Signature | Role |
|---|---|---|
| `hexRadius` | `(cols, rows) → r` | Fits grid into ~480px; clamps to [8, 20] |
| `hexCornerPoints` | `(cx, cy, r) → string` | Returns SVG `points` for a pointy-top hex |
| `sumToColor` | `(t) → hsl string` | Maps t∈[0,1] to hue in [0°, 270°] (red→blue) |
| `islandColors` | `(count) → string[]` | `count` evenly-spaced hues around the full color wheel |
| `createHexElement` | `(cx, cy, r, label, rotateTile, fill, labelTransform) → SVGElement` | Builds one `<g>` with polygon + labeled text |
| `buildGridGroup` | `(cols, rows, r, offsetX, offsetY, rotateTiles, colorMode, islands, makeLabelTransform) → SVGElement` | Builds a full parallelogram grid as SVG `<g>` |
| `generateIslands` | `(cols, rows) → Map` | `cols` randomly placed tiles with unique colors |
| `generateRegions` | `(cols, rows, dfs) → Map` | Shared BFS/DFS partition engine |
| `generateBFS` | `(cols, rows) → Map` | Flood-fill via queue → compact blobs |
| `generateDFS` | `(cols, rows) → Map` | Flood-fill via stack → elongated tendrils |
| `render` | `() → void` | Full render cycle: reads UI, builds all four grids |

## Hex geometry

**Orientation:** pointy-top. Top vertex at −90°.

```
Corner i: angle = (π/3 · i) − π/2
x = cx + r · cos(angle)
y = cy + r · sin(angle)
```

**Dimensions (pointy-top):**
- Width:  `w = √3 · r`
- Height: `h = 2r`
- Horizontal step (same row): `w`
- Vertical step between rows: `1.5r`

## Grid layout (parallelogram)

Every row shifts cumulatively right by `w/2` — not alternating. This produces an approximate parallelogram shape (the right edge is not perfectly straight at hex resolution, by design).

```
cx(col, row) = offsetX + w/2 + col·w + row·(w/2)
cy(col, row) = offsetY + r   + row·1.5r
```

**Bounding box:**
```
gridW = cols·w + (rows−1)·(w/2)
gridH = r · (0.5 + 1.5·rows)
```

## SVG layout (cross arrangement)

```
         ┌──────────────────┐         y = P
         │  Left Horizontal │         h = gridH
         └──────────────────┘         y = P + gridH
                  [gap]
┌──────────────┐       ┌─────────────┐  y = P + gridH + gap
│ Right Upright│ blank │ Left Upright│  h = gridW (taller)
└──────────────┘       └─────────────┘
                  [gap]
         ┌──────────────────┐         y = P + gridH + gridW + 2·gap
         │ Right Horizontal │         h = gridH
         └──────────────────┘         y = P + 2·gridH + gridW + 2·gap
```

**Key layout variables:**
- `innerW = max(gridW, 2·gridH)` — prevents upright overlap on square-ish grids
- `lscapeOffset = (innerW − gridW) / 2` — centers horizontals when uprights are wider
- `svgW = innerW + 2·PADDING`
- `svgH = 2·PADDING + 2·gridH + 2·gap + gridW`

## Handedness

The cumulative row offset that produces the parallelogram shape also creates two empty triangular corners inside each grid's bounding rectangle. On a mobile touch screen these corners are ergonomic thumb-rest zones: the lower corner is the natural action area (end-turn button etc.), the diagonally opposite upper corner is the stats area.

### Corner geometry

Base grid (landscape, right-leaning):
- Top-left: FILLED — bottom-right: FILLED
- Top-right: EMPTY (gap) — bottom-left: EMPTY (gap)

Each SVG transform changes which corner holds the lower gap, determining handedness:

| View name | Transform | Lower gap | Handedness | Button area | Stats area |
|---|---|---|---|---|---|
| Left Horizontal | rotate(180) — preserves right-lean | Bottom-left | **Left-handed** | Lower-left | Upper-right |
| Left Upright | matrix(0,1,1,0) — axis-swap preserves lean diag | Bottom-left | **Left-handed** | Lower-left | Upper-right |
| Right Upright | rotate(90) CW — cumulative shift becomes vertical | Bottom-right | **Right-handed** | Lower-right | Upper-left |
| Right Horizontal | scale(1,−1) — row reversal flips lean | Bottom-right | **Right-handed** | Lower-right | Upper-left |

The cross layout pairs one left-handed and one right-handed view on each axis.

## SVG transforms (all groups built at offsetX=P, offsetY=P)

### Left Horizontal — 180° rotation `[left-handed]`

Maps `(x,y) → (tx−x, ty−y)` where `tx = 2P+lscapeOffset+gridW`, `ty = 2P+gridH`.

```
transform="translate(tx, ty) rotate(180)"
```

Occupies `x:[P+lscapeOffset, P+lscapeOffset+gridW]`, `y:[P, P+gridH]`.
Label counter: `rotate(180, cx, cy)` per tile. Determinant = +1 (pure rotation, no mirror). ✓

### Right Upright — 90° CW rotation `[right-handed]`

`rotate(90)` maps `(x,y) → (−y, x)`. Translation corrects into position:

```
transform="translate(2P+gridH, gridH+gap) rotate(90)"
```

Occupies `x:[P, P+gridH]`, `y:[P+gridH+gap, P+gridH+gap+gridW]`.
Label counter: `rotate(−90, cx, cy)` per tile. ✓

### Left Upright — axis-swap reflection `[left-handed]`

`matrix(0,1,1,0,e,f)` maps `(x,y) → (y+e, x+f)` where `e = innerW−gridH`, `f = gridH+gap`.

```
transform="matrix(0, 1, 1, 0, e, f)"
```

Occupies `x:[P+innerW−gridH, P+innerW]`, `y:[P+gridH+gap, P+gridH+gap+gridW]`.
Determinant = −1 (reflection). Label counter: `matrix(0,1,1,0, cx−cy, cy−cx)` — the matrix is its own inverse, so applying it twice = identity. ✓

### Right Horizontal — vertical flip `[right-handed]`

`scale(1,−1)` maps `y → −y`. Translation places group below uprights:

```
transform="translate(lscapeOffset, svgH) scale(1, −1)"
```

`ty = svgH` (satisfying coincidence: the bottom-most `ty` equals total SVG height).
Occupies `x:[P+lscapeOffset, P+lscapeOffset+gridW]`, `y:[P+gridH+gridW+2·gap, P+2·gridH+gridW+2·gap]`.
Label counter: `translate(0, 2·cy) scale(1,−1)` per tile — pure y-flip, no mirror. ✓

## Color modes

| Mode | Key | Description |
|---|---|---|
| White | `'white'` | All tiles `#fff` |
| Rainbow | `'rainbow'` | `col+row` sum → hue; t=0→blue, t=1→red |
| Islands | `'islands'` | `cols` random tiles colored; rest white |
| Tiles-BFS | `'bfs'` | BFS regions, max `rows` tiles each, full spectrum palette |
| Tiles-DFS | `'dfs'` | DFS regions, max `rows` tiles each, full spectrum palette |

### BFS / DFS shared algorithm (`generateRegions`)

1. Fisher-Yates shuffle all tiles → O(n) random seed order.
2. For each unclaimed tile (in shuffled order): grow a region up to `rows` tiles.
   - BFS: `frontier.shift()` → compact, roughly circular blobs.
   - DFS: `frontier.pop()` → elongated snake-like tendrils.
3. Tiles queued but not consumed remain unclaimed for future regions.
4. Palette: `cols + 5` hues evenly spread over 360°, then shuffled to separate adjacent regions visually.

### Hex neighbors (axial coords, used in BFS/DFS)

```
(col±1, row)          — same row
(col, row−1)          — upper-left
(col+1, row−1)        — upper-right
(col−1, row+1)        — lower-left
(col, row+1)          — lower-right
```

## Label rendering

Each tile has a centered SVG `<text>` at `(cx, cy)` with:
- White stroke outline (`paint-order: stroke`) for readability on any fill color
- A `labelTransform` that counter-rotates the text to keep it upright after the group transform

The `makeLabelTransform(cx, cy)` callback is passed per grid and returns the correct counter-transform for that grid's orientation.

## Constraints

- Min grid: 3×3, Max: 99×99
- `cols ≥ rows` enforced; swap reported in info line
- Default: 16×9
- Hex radius recomputed on every render; SVG fully rebuilt (`innerHTML = ''`)

## What is missing for game use

This project is a **visual/mathematical demo only**. Everything below is absent and must be built in `../pot-dicewars`:

| Missing | Notes |
|---------|-------|
| Territory concept | Hexes have no grouping, ownership, or adjacency graph |
| Game state | No player data, dice counts, or turn tracking |
| Click / interaction | No hit-testing on hex polygons; no event handlers beyond the render button |
| Turn system | No turn order, no Leading Node integration |
| Combat logic | No dice rolling, attack resolution, or capture |
| End-turn bonus | No connected-region calculation |
| Win condition | No termination check |
| Network / PoT | No WebSocket, no block submission, no consensus |
| Animations | Static render only; no transitions or dice-roll effects |

The hex geometry (coordinate math, SVG polygon construction, neighbor topology, BFS region
coloring) is correct and reusable. Port those functions into `../pot-dicewars/src/hex/`
rather than importing this project as a dependency.
