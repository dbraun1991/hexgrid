// Hex Grid — main.js
// Renders a pointy-top parallelogram hex grid in portrait and mirrored-landscape views.
// No dependencies.

const PADDING = 20;

function hexRadius(cols, rows) {
  const maxW = 560;
  const r = Math.floor(maxW / (Math.sqrt(3) * (cols + (rows - 1) / 2)));
  return Math.max(8, Math.min(30, r));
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
      } else if (colorMode === 'islands') {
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

  const r     = hexRadius(cols, rows);
  const w     = Math.sqrt(3) * r;
  const gap   = 40;
  const gridW = cols * w + (rows - 1) * (w / 2);
  const gridH = r * (0.5 + 1.5 * rows);

  const svgW = gridW + 2 * PADDING;
  const svgH = 2 * PADDING + gridW + gap + gridH;

  const colorMode = document.getElementById('colormode').value;
  const islands   = colorMode === 'islands' ? generateIslands(cols, rows) : null;

  const svg = document.getElementById('canvas');
  svg.innerHTML = '';
  svg.setAttribute('viewBox', `0 0 ${svgW.toFixed(2)} ${svgH.toFixed(2)}`);
  svg.style.maxWidth = `${svgW}px`;

  // Portrait (90° CW): label counter-rotate −90° per tile
  const portrait = buildGridGroup(cols, rows, r, PADDING, PADDING, false, colorMode, islands,
    (cx, cy) => `rotate(-90, ${cx.toFixed(2)}, ${cy.toFixed(2)})`);
  portrait.setAttribute('transform',
    `translate(0, ${(2 * PADDING + gridW).toFixed(2)}) rotate(90)`);
  svg.appendChild(portrait);

  // Mirror landscape (vertical flip): per-tile y-flip keeps labels upright
  const mirror = buildGridGroup(cols, rows, r, PADDING, PADDING, true, colorMode, islands);
  mirror.setAttribute('transform',
    `translate(0, ${(2 * PADDING + gridW + gap + gridH).toFixed(2)}) scale(1, -1)`);
  svg.appendChild(mirror);

  const swapped = cols !== parseInt(document.getElementById('cols').value, 10);
  document.getElementById('info').textContent =
    `${cols} × ${rows} Felder${swapped ? '  (Spalten/Zeilen getauscht)' : ''}  —  r = ${r}px`;
}

document.getElementById('render-btn').addEventListener('click', render);
render();
