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

function createHexElement(cx, cy, r, label, fill = '#fff') {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');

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
  text.setAttribute('pointer-events', 'none');
  text.textContent = label;
  g.appendChild(text);

  return g;
}

function buildGridGroup(cols, rows, r, offsetX, offsetY) {
  const w      = Math.sqrt(3) * r;
  const maxSum = (cols - 1) + (rows - 1);
  const g      = document.createElementNS('http://www.w3.org/2000/svg', 'g');

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx  = offsetX + w / 2 + col * w + row * (w / 2);
      const cy  = offsetY + r + row * 1.5 * r;
      const key = `${col},${row}`;
      const t   = maxSum === 0 ? 0 : (col + row) / maxSum;
      g.appendChild(createHexElement(cx, cy, r, key, sumToColor(t)));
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

  const svg = document.getElementById('canvas');
  svg.innerHTML = '';
  svg.setAttribute('viewBox', `0 0 ${svgW.toFixed(2)} ${svgH.toFixed(2)}`);
  svg.style.maxWidth = `${svgW}px`;

  // Portrait (90° CW rotation of the base grid)
  const portrait = buildGridGroup(cols, rows, r, PADDING, PADDING);
  portrait.setAttribute('transform',
    `translate(0, ${(2 * PADDING + gridW).toFixed(2)}) rotate(90)`);
  svg.appendChild(portrait);

  // Mirror (vertical flip, landscape)
  const mirror = buildGridGroup(cols, rows, r, PADDING, PADDING);
  mirror.setAttribute('transform',
    `translate(0, ${(2 * PADDING + gridW + gap + gridH).toFixed(2)}) scale(1, -1)`);
  svg.appendChild(mirror);

  const swapped = cols !== parseInt(document.getElementById('cols').value, 10);
  document.getElementById('info').textContent =
    `${cols} × ${rows} Felder${swapped ? '  (Spalten/Zeilen getauscht)' : ''}  —  r = ${r}px`;
}

document.getElementById('render-btn').addEventListener('click', render);
render();
