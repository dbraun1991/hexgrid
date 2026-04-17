# Changelog

## [Unreleased]

### Added
- Fourth map (top landscape): base grid rotated 180°, completing the four-orientation cross.  
  Previously a placeholder copy of the bottom; now a proper `translate+rotate(180)` transform with per-tile `rotate(180, cx, cy)` label correction.

## [0.8.0]

### Added
- Cross/circle layout: four maps arranged in a symmetric cross.
  - Top: base grid rotated 180° (left portrait + another 90° CW).
  - Left: portrait, 90° CW rotation.
  - Right: portrait, axis-swap reflection.
  - Bottom: landscape, vertical flip.
- `innerW = max(gridW, 2·gridH)` prevents portrait overlap on square-ish grids.
- `lscapeOffset` centers landscape grids when portraits are wider.

## [0.7.0]

### Added
- **Tiles-DFS** color mode: same flood-fill partition as BFS but using a stack (depth-first), producing elongated snake-like regions.
- Shared `generateRegions(cols, rows, dfs)` engine — BFS and DFS differ by one character (`shift` vs `pop`).

## [0.6.0]

### Added
- **Tiles-BFS** color mode: BFS flood-fill partitions the grid into contiguous regions of at most `rows` tiles. Each region gets a color from a `cols + 5` full-spectrum palette (shuffled to visually separate adjacent regions).
- `hexNeighbors` uses axial/cumulative-offset coordinates matching the parallelogram grid topology.

## [0.5.0]

### Added
- Third map (mirror-vertical): same grid with axis-swap reflection `matrix(0,1,1,0,e,f)`, placed to the right of the left portrait in the top row. Visually demonstrates the cumulative row-offset / parallelogram slant.
- Background rectangles (white fill, black stroke, 10px padding) behind each map.
- Horizontal centering: portrait pair and landscape grid always share the same center axis.
- Gap between maps enlarged to `max(r·1.5, 4·BP)` so rect borders never touch.

### Changed
- UI language changed to English (Columns, Rows, Color, Render).
- All form controls (input, select, button) normalized to the same height (`2.1rem`).
- Default grid changed to 16×9.
- Hex radius fitting reduced to 480px max / 20px cap for a smaller default render size.

## [0.4.0]

### Added
- **Islands** color mode: `cols` randomly selected tiles receive unique colors; rest white. Fisher-Yates shuffle; colors evenly spaced over 360°.
- **Color** dropdown with White, Rainbow, Islands options.
- All tile labels corrected to be upright in all three map orientations:
  - Left portrait: `rotate(−90, cx, cy)` per label.
  - Mirror-vertical: `matrix(0,1,1,0, cx−cy, cy−cx)` per label (matrix is its own inverse).
  - Mirrored-landscape: `translate(0, 2·cy) scale(1,−1)` per tile (pure y-flip, no mirror artifact).
- White stroke outline on all labels (`paint-order: stroke`) for readability on colored tiles.

## [0.3.0]

### Added
- Tile numbering: each hexagon displays its `col,row` coordinates as a centered SVG text label. Font size scales with hex radius (45% of r, min 6px).
- Rainbow color grading: `col + row` sum mapped to HSL hue (blue at 0, red at max).
- Original grid rotated 90° CW (portrait orientation, top of page).

### Changed
- Max grid size raised from 15 to 99 per axis.

## [0.2.0]

### Added
- Vertically mirrored copy of the grid placed below the original with a gap.
- Info line showing effective grid dimensions, radius, and swap notice.
- Auto-swap: if columns < rows, values are exchanged so the longer side is always horizontal.

### Changed
- Hex radius computed dynamically to fit grid width; clamped to [8, 30].

## [0.1.0]

### Added
- Initial page: column/row number inputs (min 3, max 15), Render button.
- Pointy-top hexagon grid rendered as SVG parallelogram.
- Black-and-white monospace UI, no external dependencies.
- Files split into `index.html`, `css/style.css`, `js/main.js`.
