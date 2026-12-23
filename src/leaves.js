// Painted leaf atlas: one card carries a whole twig, so plants get richer while using fewer triangles.
import * as THREE from 'three';
const C = 256, COLS = 4, ROWS = 2;
export const CELL = { sprig: 0, blade: 1, needle: 2, leaf: 3, snow: 4, grass: 5, bloom: 6, frond: 7 };
export const cellUV = (k, x, y) => [(k % COLS + .04 + x * .92) / COLS, (Math.floor(k / COLS) + .03 + y * .94) / ROWS];
let tex; export function leafAtlas() {
  if (tex) return tex;
  let s = 11; const r = (a = 0, b = 1) => { s = s * 16807 % 2147483647; return a + s / 2147483647 * (b - a); }, W = C * COLS, H = C * ROWS;
  const mk = bg => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = bg; x.fillRect(0, 0, W, H); return x; }, L = mk('#9a9a9a'), M = mk('#000');
  const g = v => { v = Math.round(Math.max(0, Math.min(255, v))); return `rgb(${v},${v},${v})`; };
  // y grows upward from the bottom edge of a cell
  const at = (k, f) => { for (const x of [L, M]) { x.save(); x.beginPath(); x.rect(k % COLS * C, Math.floor(k / COLS) * C, C, C); x.clip(); x.translate(k % COLS * C, Math.floor(k / COLS) * C); } f(); L.restore(); M.restore(); };
  const both = f => { f(L, false); f(M, true); };
  const leaf = (x, y, a, len, w, v, veins = true) => both((c, m) => { c.save(); c.translate(x, y); c.rotate(a); const p = () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w * 1.15, len * .22, w * .95, len * .68, 0, len); c.bezierCurveTo(-w * .95, len * .68, -w * 1.15, len * .22, 0, 0); };
    p(); if (m) { c.fillStyle = '#fff'; c.fill(); } else { const q = c.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, g(v - 34)); q.addColorStop(.49, g(v - 4)); q.addColorStop(.51, g(v + 22)); q.addColorStop(1, g(v + 4)); c.fillStyle = q; c.fill(); c.lineWidth = 2; c.strokeStyle = g(v - 58); c.stroke();
      if (veins) { p(); c.clip(); c.strokeStyle = g(v + 44); c.lineWidth = Math.max(1.5, w * .1); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke(); c.lineWidth = Math.max(1, w * .045); c.globalAlpha = .7; for (let i = 1; i < 6; i++) { const t = i / 6.5 * len; c.beginPath(); c.moveTo(0, t); c.lineTo(w, t + w * .75); c.moveTo(0, t); c.lineTo(-w, t + w * .75); c.stroke(); } } } c.restore(); });
  const line = (pts, w, v) => both((c, m) => { c.strokeStyle = m ? '#fff' : g(v); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); });
  at(0, () => { line([[128, 0], [128, 200]], 5, 110); for (let i = 0; i < 5; i++) { const y = 14 + i * 36, l = 104 - i * 10; for (const q of [-1, 1]) leaf(128, y + r(-6, 6), -q * (1.02 - i * .1 + r(-.12, .12)), l + r(-8, 8), 25 - i * 1.5, 176 + r(-26, 26)); } leaf(128, 170, 0, 82, 23, 206); });
  at(1, () => { L.fillStyle = g(168); L.fillRect(0, 0, C, C); M.fillStyle = '#fff'; M.fillRect(0, 0, C, C); for (let i = -8; i < 26; i++) for (const q of [-1, 1]) { L.strokeStyle = g(i % 2 ? 196 : 146); L.lineWidth = 5; L.beginPath(); L.moveTo(128, i * 13); L.quadraticCurveTo(128 + q * 70, i * 13 + 22, 128 + q * 130, i * 13 + 66); L.stroke(); } const e = L.createLinearGradient(0, 0, C, 0); e.addColorStop(0, 'rgba(0,0,0,.3)'); e.addColorStop(.12, 'rgba(0,0,0,0)'); e.addColorStop(.88, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.3)'); L.fillStyle = e; L.fillRect(0, 0, C, C); line([[128, 0], [128, 256]], 11, 226); });
  at(2, () => { const twig = (x, y, a, len, w) => { const dx = -Math.sin(a), dy = Math.cos(a); for (let t = 0; t < len; t += 2.6) for (const q of [-1, 1]) { const k = 1 - t / len, n = w * (.45 + .55 * k) * r(.75, 1.1), b = a - q * r(.62, .95), o = [x + dx * t, y + dy * t]; line([o, [o[0] - Math.sin(b) * n, o[1] + Math.cos(b) * n]], 2.6, 120 + r(0, 105)); } line([[x, y], [x + dx * len, y + dy * len]], 4, 104); };
    twig(128, 2, 0, 244, 40); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) twig(128, 14 + i * 38, -q * (.98 - i * .06), 118 - i * 18, 26); });
  at(3, () => leaf(128, 2, 0, 250, 84, 186));
  at(4, () => { for (let i = 0; i < 60; i++) { const t = r(), w = 88 * (1 - t * .72), x = 128 + r(-w, w), y = 8 + t * 226, q = r(9, 21) * (1 - t * .35), v = 205 + r(0, 50); both((c, m) => { c.fillStyle = m ? '#fff' : g(v); c.beginPath(); c.ellipse(x, y, q * 1.25, q, 0, 0, 7); c.fill(); }); } });
  at(5, () => { for (let i = 0; i < 30; i++) { const x = 128 + r(-92, 92), h = r(110, 246), b = (x - 128) * .28 + r(-34, 34), w = r(5, 9), v = 118 + r(0, 105); both((c, m) => { c.fillStyle = m ? '#fff' : g(v); c.beginPath(); c.moveTo(x - w, 0); c.quadraticCurveTo(x - w * .6 + b * .25, h * .6, x + b, h); c.quadraticCurveTo(x + w * .9 + b * .25, h * .55, x + w, 0); c.fill(); }); } });
  at(6, () => { line([[128, 0], [128, 150]], 5, 90); for (let i = 0; i < 15; i++) { const a = i * 2.4, d = 15 * Math.sqrt(i) * 1.55, x = 128 + Math.cos(a) * d, y = 134 + Math.sin(a) * d, v = 190 + r(-20, 45); for (let k = 0; k < 5; k++) leaf(x, y, k * 1.257 + i, 27, 12, v, false); both((c, m) => { c.fillStyle = m ? '#fff' : g(120); c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }); } });
  at(7, () => { line([[128, 0], [128, 246]], 6, 214); for (let i = 0; i < 17; i++) { const t = i / 17; for (const q of [-1, 1]) leaf(128, 8 + t * 226, -q * (1.25 - t * .55), 122 * Math.sin(Math.PI * (t * .82 + .14)), 11, 170 + r(-22, 30)); } });
  const a = L.getImageData(0, 0, W, H).data, b = M.getImageData(0, 0, W, H).data, d = new Uint8Array(W * H * 2); for (let i = 0; i < W * H; i++) { d[i * 2] = a[i * 4]; d[i * 2 + 1] = b[i * 4]; }
  tex = new THREE.DataTexture(d, W, H, THREE.RGFormat); tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4; tex.unpackAlignment = 1; tex.needsUpdate = true; return tex;
}
export const uLf = { get value() { return leafAtlas(); }, set value(v) { /* fixed */ } };
