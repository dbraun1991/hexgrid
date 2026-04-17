// Hex Grid Mirror — main.js
// Renders a pointy-top parallelogram hex grid in three orientations as SVG.
// No dependencies.

const PADDING = 20;

function hexRadius(cols, rows) {
  const maxW = 480;
  const r = Math.floor(maxW / (Math.sqrt(3) * (cols + (rows - 1) / 2)));
  return Math.max(8, Math.min(20, r));
}

function hexCornerPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

function sumToColor(t) {
  const hue = (1 - t) * 270;
  return `hsl(${hue.toFixed(1)}, 85%, 58%)`;
}

function islandColors(count) {
  return Array.from({ length: count }, (_, i) =>
    `hsl(${Math.round((360 / count) * i)}, 85%, 58%)`
  );
}

function generateIslands(cols, rows) {
  const all = [];
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++)
      all.push(`${col},${row}`);

  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }

  const colors = islandColors(cols);
  const map = new Map();
  for (let i = 0; i < cols; i++) map.set(all[i], colors[i]);
  return map;
}

function generateRegions(cols, rows, dfs) {
  const maxSize = rows;

  const tiles = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      tiles.push(`${c},${r}`);

  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  const unclaimed = new Set(tiles);

  function hexNeighbors(col, row) {
    return [
      [col + 1, row], [col - 1, row],
      [col,     row - 1], [col + 1, row - 1],
      [col - 1, row + 1], [col,     row + 1],
    ].filter(([c, r]) => c >= 0 && c < cols && r >= 0 && r < rows);
  }

  const regions = [];

  for (const seed of tiles) {
    if (!unclaimed.has(seed)) continue;

    const region   = [];
    const frontier = [seed];
    const seen     = new Set([seed]);

    while (frontier.length > 0 && region.length < maxSize) {
      const tile = dfs ? frontier.pop() : frontier.shift();
      region.push(tile);
      unclaimed.delete(tile);

      const [c, r] = tile.split(',').map(Number);
      for (const [nc, nr] of hexNeighbors(c, r)) {
        const key = `${nc},${nr}`;
        if (unclaimed.has(key) && !seen.has(key)) {
          seen.add(key);
          frontier.push(key);
        }
      }
    }

    regions.push(region);
  }

  const paletteSize = cols + 5;
  const palette = islandColors(paletteSize);
  for (let i = palette.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [palette[i], palette[j]] = [palette[j], palette[i]];
  }

  const map = new Map();
  regions.forEach((region, i) => region.forEach(key => map.set(key, palette[i % paletteSize])));
  return map;
}

const generateBFS = (cols, rows) => generateRegions(cols, rows, false);
const generateDFS = (cols, rows) => generateRegions(cols, rows, true);

function createHexElement(cx, cy, r, label, rotateTile = false, fill = '#fff', labelTransform = null) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  if (rotateTile) g.setAttribute('transform', `translate(0, ${(2 * cy).toFixed(2)}) scale(1, -1)`);

  const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
  poly.setAttribute('points', hexCornerPoints(cx, cy, r));
  poly.setAttribute('fill', fill);
  poly.setAttribute('stroke', '#000');
  poly.setAttribute('stroke-width', '1.5');
  poly.setAttribute('stroke-linejoin', 'round');
  g.appendChild(poly);

  const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  text.setAttribute('x', cx.toFixed(2));
  text.setAttribute('y', cy.toFixed(2));
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('dominant-baseline', 'central');
  text.setAttribute('font-family', 'monospace');
  text.setAttribute('font-size', `${Math.max(6, Math.floor(r * 0.45))}px`);
  text.setAttribute('fill', '#000');
  text.setAttribute('stroke', '#fff');
  text.setAttribute('stroke-width', `${Math.max(1.5, r * 0.12).toFixed(1)}px`);
  text.setAttribute('stroke-linejoin', 'round');
  text.setAttribute('paint-order', 'stroke');
  text.setAttribute('pointer-events', 'none');
  if (labelTransform) text.setAttribute('transform', labelTransform);
  text.textContent = label;
  g.appendChild(text);

  return g;
}

function buildGridGroup(cols, rows, r, offsetX, offsetY, rotateTiles = false, colorMode = 'rainbow', islands = null, makeLabelTransform = null) {
  const w      = Math.sqrt(3) * r;
  const maxSum = (cols - 1) + (rows - 1);
  const g      = document.createElementNS('http://www.w3.org/2000/svg', 'g');

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx  = offsetX + w / 2 + col * w + row * (w / 2);
      const cy  = offsetY + r + row * 1.5 * r;
      const key = `${col},${row}`;
      let fill  = '#fff';

      if (colorMode === 'rainbow') {
        const t = maxSum === 0 ? 0 : (col + row) / maxSum;
        fill = sumToColor(t);
      } else if (colorMode === 'islands' || colorMode === 'bfs' || colorMode === 'dfs') {
        fill = islands.get(key) ?? '#fff';
      }

      const lt = makeLabelTransform ? makeLabelTransform(cx, cy) : null;
      g.appendChild(createHexElement(cx, cy, r, key, rotateTiles, fill, lt));
    }
  }
  return g;
}

function render() {
  let cols = parseInt(document.getElementById('cols').value, 10);
  let rows = parseInt(document.getElementById('rows').value, 10);

  cols = Math.max(3, Math.min(99, cols));
  rows = Math.max(3, Math.min(99, rows));

  if (cols < rows) [cols, rows] = [rows, cols];

  const r   = hexRadius(cols, rows);
  const w   = Math.sqrt(3) * r;
  const BP  = 10;
  const gap = Math.max(Math.round(r * 1.5), 4 * BP);

  const gridW = cols * w + (rows - 1) * (w / 2);
  const gridH = r * (0.5 + 1.5 * rows);

  const innerW       = Math.max(gridW, 2 * gridH);
  const lscapeOffset = (innerW - gridW) / 2;
  const svgW = innerW + 2 * PADDING;
  const svgH = 2 * PADDING + gridW + gap + gridH;

  const colorMode = document.getElementById('colormode').value;
  const islands   = colorMode === 'islands' ? generateIslands(cols, rows)
                  : colorMode === 'bfs'     ? generateBFS(cols, rows)
                  : colorMode === 'dfs'     ? generateDFS(cols, rows)
                  : null;

  const svg = document.getElementById('canvas');
  svg.innerHTML = '';
  svg.setAttribute('viewBox', `0 0 ${svgW.toFixed(2)} ${svgH.toFixed(2)}`);
  svg.style.maxWidth = `${svgW}px`;

  const BP_val = BP;
  const rectsData = [
    [PADDING,                  PADDING,          gridH, gridW],
    [PADDING + innerW - gridH, PADDING,          gridH, gridW],
    [PADDING + lscapeOffset,   PADDING + gridW + gap, gridW, gridH],
  ];
  for (const [x, y, bw, bh] of rectsData) {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x',      (x  - BP_val).toFixed(2));
    rect.setAttribute('y',      (y  - BP_val).toFixed(2));
    rect.setAttribute('width',  (bw + 2 * BP_val).toFixed(2));
    rect.setAttribute('height', (bh + 2 * BP_val).toFixed(2));
    rect.setAttribute('fill',   '#fff');
    rect.setAttribute('stroke', '#000');
    rect.setAttribute('stroke-width', '1.5');
    svg.appendChild(rect);
  }

  const rightUpright = buildGridGroup(cols, rows, r, PADDING, PADDING, false, colorMode, islands,
    (cx, cy) => `rotate(-90, ${cx.toFixed(2)}, ${cy.toFixed(2)})`);
  rightUpright.setAttribute('transform',
    `translate(${(2 * PADDING + gridH).toFixed(2)}, ${(2 * PADDING + gridW).toFixed(2)}) rotate(90)`);
  svg.appendChild(rightUpright);

  const eRight = (innerW - gridH).toFixed(2);
  const leftUpright = buildGridGroup(cols, rows, r, PADDING, PADDING, false, colorMode, islands,
    (cx, cy) => `matrix(0, 1, 1, 0, ${(cx - cy).toFixed(2)}, ${(cy - cx).toFixed(2)})`);
  leftUpright.setAttribute('transform', `matrix(0, 1, 1, 0, ${eRight}, 0)`);
  svg.appendChild(leftUpright);

  const rightHorizontal = buildGridGroup(cols, rows, r, PADDING, PADDING, true, colorMode, islands);
  rightHorizontal.setAttribute('transform',
    `translate(${lscapeOffset.toFixed(2)}, ${svgH.toFixed(2)}) scale(1, -1)`);
  svg.appendChild(rightHorizontal);

  const swapped = cols !== parseInt(document.getElementById('cols').value, 10);
  document.getElementById('info').textContent =
    `${cols} × ${rows} hexagons${swapped ? '  (cols/rows swapped)' : ''}  —  r = ${r}px`;
}

document.getElementById('render-btn').addEventListener('click', render);
render();
