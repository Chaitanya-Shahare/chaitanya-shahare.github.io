// Splits a drawing across sheets the way the app does (app/TraceTrue/Output/PrintLayout.swift). All lengths in inches.
const MARGIN = 0.4, FOOTER = 0.45, OVERLAP = 0.5;
const ASPECT = 995 / 946; // the inked rose, height over width
const CARD = [3.37, 2.125]; // a bank card, for scale
const $ = (id) => document.getElementById(id);

function split(length, room) {
  const step = room - OVERLAP;
  const count = length <= room + 0.0002 ? 1 : Math.ceil((length - OVERLAP - 0.0002) / step);
  return { count, step, start: (length - room - (count - 1) * step) / 2 };
}
function layout(w, h, [pw, ph]) {
  const x = split(w, pw - 2 * MARGIN), y = split(h, ph - 2 * MARGIN - FOOTER);
  return { x, y, pw, ph, pages: x.count * y.count };
}
function best(w, h, [a, b]) { // turns the paper sideways only when that saves pages
  const tall = layout(w, h, [a, b]), wide = layout(w, h, [b, a]);
  return wide.pages < tall.pages ? wide : tall;
}

function draw() {
  const w = Number($('w').value), h = w * ASPECT;
  const paper = $('paper').value.split(',').map(Number);
  const { x, y, pw, ph, pages } = best(w, h, paper);
  const left = x.start - MARGIN, top = y.start - MARGIN;
  const allW = pw + (x.count - 1) * x.step, allH = ph + (y.count - 1) * y.step;
  // Leaves room for the card, and never zooms in closer than two letter sheets, so small drawings look small.
  const boxW = Math.max(allW + 1, 15), boxH = Math.max(allH + 1 + CARD[1] + 0.6, 17);
  const t = Math.max(boxW, boxH) / 40; // text and line size
  const rows = [];
  rows.push(`<rect class="sheet-bg" x="${left}" y="${top}" width="${allW}" height="${allH}"/>`);
  const flip = $('mirror').checked ? `transform="translate(${w} 0) scale(-1 1)"` : '';
  rows.push(`<image href="/tracetrue/assets/rose-ink.webp" width="${w}" height="${h}" ${flip}/>`);
  for (let r = 0; r < y.count; r++) for (let c = 0; c < x.count; c++) {
    const px = x.start + c * x.step, py = y.start + r * y.step;
    if (pages > 1) rows.push(`<rect class="edge" x="${px}" y="${py}" width="${pw - 2 * MARGIN}" height="${ph - 2 * MARGIN - FOOTER}" stroke-width="${t / 10}" stroke-dasharray="${t / 2.5} ${t / 4}"/><circle class="dot" cx="${px + t}" cy="${py + t}" r="${t * 0.8}"/><text class="num" x="${px + t}" y="${py + t * 1.35}" font-size="${t}">${r * x.count + c + 1}</text>`);
  }
  const cy = top + allH + 0.6;
  rows.push(`<rect class="card" x="${left}" y="${cy}" width="${CARD[0]}" height="${CARD[1]}" rx=".12" stroke-width="${t / 14}"/><text class="cap" x="${left + CARD[0] + t * 0.6}" y="${cy + CARD[1] / 2 + t * 0.35}" font-size="${t * 1.15}">Bank card, for scale</text>`);
  const svg = $('sheets');
  svg.setAttribute('viewBox', `${left - (boxW - allW) / 2} ${top - 0.5} ${boxW} ${boxH}`);
  svg.innerHTML = rows.join('');
  $('w-out').textContent = `${w} in (${(w * 2.54).toFixed(1)} cm)`;
  const text = pages === 1 ? 'Fits on 1 page.' : `${pages} pages, ${x.count} across and ${y.count} down. Line up the edge marks and tape them together.`;
  if ($('answer').textContent !== text) $('answer').textContent = text;
}
$('demo').addEventListener('input', draw);
$('demo').addEventListener('submit', (e) => e.preventDefault());
draw();
