const fs = require('fs');
const path = require('path');
const svg2ttf = require('svg2ttf');

const ROOT = path.join(__dirname, '..');
const EM = 1000;
const LEVELS = 10;
const PIE_STEPS = 20;
const r = (n) => Math.round(n * 10) / 10;

function arcPoints(cx, cy, rad, from, to, steps) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    pts.push([cx + rad * Math.sin(t), cy + rad * Math.cos(t)]);
  }
  return pts;
}

const poly = (pts) => 'M' + pts.map(([x, y]) => `${r(x)} ${r(y)}`).join(' L') + ' Z';

function capsule(x, y, w, h) {
  const rad = h / 2;
  if (w < h) w = h;
  const left = arcPoints(x + rad, y + rad, rad, Math.PI, 2 * Math.PI, 12);
  const right = arcPoints(x + w - rad, y + rad, rad, 0, Math.PI, 12);
  return poly([...right, ...left]);
}

function reverse(d) {
  const pts = d.slice(1, -2).split(' L').map((p) => p.split(' ').map(Number));
  return poly(pts.reverse());
}

const BAR_W = 1500;
const BAR_X = 60;
const BAR_LEN = BAR_W - 2 * BAR_X;
const BAR_H = 230;
const TRACK_H = 70;
const ROWS = [600, 170];

function bars(a, b) {
  const parts = [];
  [a, b].forEach((lvl, i) => {
    const y = ROWS[i];
    parts.push(capsule(BAR_X, y + (BAR_H - TRACK_H) / 2, BAR_LEN, TRACK_H));
    if (lvl > 0) parts.push(capsule(BAR_X, y, (BAR_LEN * lvl) / LEVELS, BAR_H));
  });
  return parts.join(' ');
}

const PIE_C = 500;
const PIE_R = 440;
const RING = 70;

function pie(step) {
  const outer = poly(arcPoints(PIE_C, PIE_C, PIE_R, 0, 2 * Math.PI, 96).slice(0, -1));
  const inner = reverse(poly(arcPoints(PIE_C, PIE_C, PIE_R - RING, 0, 2 * Math.PI, 96).slice(0, -1)));
  const parts = [outer, inner];
  const f = step / PIE_STEPS;
  if (f >= 1) parts.push(poly(arcPoints(PIE_C, PIE_C, PIE_R - RING, 0, 2 * Math.PI, 96).slice(0, -1)));
  else if (f > 0) parts.push(poly([[PIE_C, PIE_C], ...arcPoints(PIE_C, PIE_C, PIE_R - RING, 0, 2 * Math.PI * f, Math.max(4, Math.ceil(96 * f)))]));
  return parts.join(' ');
}

const LOGO_C = 500;
const LOGO_R = 480;
const RAYS = [1, 0.8, 0.94, 0.76, 0.98, 0.84, 0.9, 0.78, 1, 0.82, 0.92, 0.74];

function logo() {
  return RAYS.map((len, i) => {
    const a = (i / RAYS.length) * 2 * Math.PI + 0.12 * Math.sin(i * 2.3);
    const L = LOGO_R * len;
    const wb = 18;
    const wt = 46;
    const pts = [[-wb, 0]];
    for (let k = 0; k <= 10; k++) {
      const t = Math.PI + (Math.PI * k) / 10;
      pts.push([wt * Math.cos(t), L - wt - wt * Math.sin(t)]);
    }
    pts.push([wb, 0]);
    const cos = Math.cos(a), sin = Math.sin(a);
    return poly(pts.map(([x, y]) => [LOGO_C + x * cos + y * sin, LOGO_C - x * sin + y * cos]).reverse());
  }).join(' ');
}

const glyphs = [];
glyphs.push({ id: 'claude-usage-logo', code: 0xe0ff, adv: EM, d: logo() });
let code = 0xe000;
for (let a = 0; a <= LEVELS; a++) for (let b = 0; b <= LEVELS; b++) glyphs.push({ id: `claude-usage-bars-${a}-${b}`, code: code++, adv: BAR_W, d: bars(a, b) });
for (let s = 0; s <= PIE_STEPS; s++) glyphs.push({ id: `claude-usage-pie-${s}`, code: code++, adv: EM, d: pie(s) });

const svg = `<?xml version="1.0" standalone="no"?>
<svg xmlns="http://www.w3.org/2000/svg"><defs><font id="claude-usage" horiz-adv-x="${EM}">
<font-face font-family="claude-usage" units-per-em="${EM}" ascent="${EM}" descent="0"/>
<missing-glyph horiz-adv-x="0"/>
${glyphs.map((g) => `<glyph glyph-name="${g.id}" unicode="&#x${g.code.toString(16)};" horiz-adv-x="${g.adv}" d="${g.d}"/>`).join('\n')}
</font></defs></svg>`;

const ttf = svg2ttf(svg, { copyright: 'Claude Usage', ts: 0 });
fs.mkdirSync(path.join(ROOT, 'media'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'media', 'claude-usage.ttf'), Buffer.from(ttf.buffer));

const pkgFile = path.join(ROOT, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
pkg.contributes = pkg.contributes || {};
pkg.contributes.icons = Object.fromEntries(glyphs.map((g) => [g.id, {
  description: g.id === 'claude-usage-logo' ? 'Claude Usage spark' : g.id.startsWith('claude-usage-bars') ? 'Claude Usage bars' : 'Claude Usage pie',
  default: { fontPath: './media/claude-usage.ttf', fontCharacter: '\\' + g.code.toString(16) },
}]));
fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
console.log(`${glyphs.length} glyphs`);
