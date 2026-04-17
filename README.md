# Hex Grid Mirror

A browser-based tech demo that renders a pointy-top parallelogram hex grid in four orientations, arranged in a cross/circle layout.

## Usage

Open `index.html` in any modern browser. No build step, no dependencies.

1. Set **Columns** and **Rows** — both between 3 and 99.
2. Choose a **Color** mode from the dropdown.
3. Click **Render**.
4. If columns < rows, the values are swapped automatically so the wider side is always horizontal.

## Layout

```
         [ Left Horizontal  ]    180° rotation of base
[ Right Upright ]  [ Left Upright ]  outer sides, blank middle
         [ Right Horizontal ]    vertical flip of base
```

Each of the four maps shows the same grid in a different orientation — four steps of 90° rotations / reflections forming a symmetric cross.

## Handedness

The parallelogram shape leaves two empty triangular corners inside its bounding rectangle — one near the top, one near the bottom. On a mobile screen these corners are natural thumb-rest zones; the lower corner is the action/button area and the opposite upper corner is the stats area.

| View name | Position in cross | Handedness | Button gap | Stats |
|---|---|---|---|---|
| Left Horizontal | Top center | Left-handed | Lower-left | Upper-right |
| Left Upright | Mid-right | Left-handed | Lower-left | Upper-right |
| Right Upright | Mid-left | Right-handed | Lower-right | Upper-left |
| Right Horizontal | Bottom center | Right-handed | Lower-right | Upper-left |

The cross layout therefore always pairs one left-handed and one right-handed view on each axis, so both players in a two-player game see an ergonomically correct orientation.

## Color modes

| Mode | Description |
|---|---|
| White | All tiles white |
| Rainbow | Diagonal gradient blue→red based on `col + row` sum |
| Islands | `cols` randomly placed colored tiles, rest white |
| Tiles-BFS | BFS flood-fill regions, max size = rows, full color spectrum |
| Tiles-DFS | DFS flood-fill regions, max size = rows, full color spectrum |

Re-clicking **Render** randomizes Islands / BFS / DFS placements.

## File structure

```
hexgrid/
├── index.html        Entry point
├── css/style.css     Layout and UI styles
└── js/main.js        All rendering logic
```
