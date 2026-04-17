// Hex Grid — main.js
// Renders a pointy-top parallelogram hex grid as SVG.
// No dependencies.

const PADDING = 20;
const HEX_RADIUS = 24;

function hexCornerPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

function buildGridGroup(cols, rows, r, offsetX, offsetY) {
  const w = Math.sqrt(3) * r;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = offsetX + w / 2 + col * w + row * (w / 2);
      const cy = offsetY + r + row * 1.5 * r;

      const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      poly.setAttribute('points', hexCornerPoints(cx, cy, r));
      poly.setAttribute('fill', '#fff');
      poly.setAttribute('stroke', '#000');
      poly.setAttribute('stroke-width', '1.5');
      poly.setAttribute('stroke-linejoin', 'round');
      g.appendChild(poly);
    }
  }
  return g;
}

function render() {
  let cols = parseInt(document.getElementById('cols').value, 10);
  let rows = parseInt(document.getElementById('rows').value, 10);

  cols = Math.max(3, Math.min(15, cols));
  rows = Math.max(3, Math.min(15, rows));

  const r    = HEX_RADIUS;
  const w    = Math.sqrt(3) * r;
  const gridW = cols * w + (rows - 1) * (w / 2);
  const gridH = r * (0.5 + 1.5 * rows);
  const svgW  = gridW + 2 * PADDING;
  const svgH  = gridH + 2 * PADDING;

  const svg = document.getElementById('canvas');
  svg.innerHTML = '';
  svg.setAttribute('viewBox', `0 0 ${svgW.toFixed(2)} ${svgH.toFixed(2)}`);
  svg.style.maxWidth = `${svgW}px`;

  svg.appendChild(buildGridGroup(cols, rows, r, PADDING, PADDING));
}

document.getElementById('render-btn').addEventListener('click', render);
render();
