// Siluet çizimleri: insanlar, yapılar, makineler, balık. Hepsi tek mürekkep rengiyle boyanır.
import { minare, agac, kemer, kayik, mobilya } from './siluet.js';
const TAU = Math.PI * 2;
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const line = (c, w, ...p) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const disc = (c, x, y, r, r2 = r) => { c.beginPath(); c.ellipse(x, y, r, r2, 0, 0, TAU); c.fill(); };

// Uzaktaki insan: eklemleri incelen kollar, bol şalvar ya da etek, omuz, kasket ya da yemeni
export function person(c, x, y, h, o = {}) {
  const { skirt, hat, lean = 0, a1 = [0.3, 0.9], a2 = [-0.25, 0.9], dir = 1, walk = 0, sit } = o;
  c.save(); c.translate(x, y); c.scale(dir * h / 40, h / 40); c.lineCap = c.lineJoin = 'round';
  const uzuv = (ax, ay, bx, by, w0, w1) => { const d = Math.hypot(bx - ax, by - ay) || 1, u = (by - ay) / d, v = (bx - ax) / d; c.beginPath(); c.moveTo(ax - u * w0, ay + v * w0); c.lineTo(bx - u * w1, by + v * w1); c.arc(bx, by, w1, Math.atan2(v, -u), Math.atan2(-v, u), false); c.lineTo(ax + u * w0, ay - v * w0); c.closePath(); c.fill(); disc(c, ax, ay, w0); disc(c, bx, by, w1); };
  c.translate(0, sit ? 14 : 0); const nx = Math.sin(lean) * 14, ny = -18 - Math.cos(lean) * 13.4, kol = ([p, q], on) => { const sx = nx + (on ? 1.6 : -1.8), sy = ny + 2.6, hx = sx + p * 13.4, hy = sy + q * 13.4, ex = (sx + hx) / 2 - q * 2.2, ey = (sy + hy) / 2 + Math.abs(p) * 2.2; uzuv(sx, sy, ex, ey, 1.7, 1.25); uzuv(ex, ey, hx, hy, 1.25, 0.85); disc(c, hx, hy, 1.15); };
  kol(a2, 0);
  if (sit) { uzuv(-1, -17, 9, -19.4, 2.7, 2); uzuv(9, -19.4, 9.6, -14.6, 1.9, 1.3); } else for (const k of [Math.PI, 0]) { const s1 = Math.sin(walk + k), sw = walk ? Math.max(0, Math.cos(walk + k)) : 0, fx = s1 * 5.5 + (k ? -1.7 : 1.7), fy = -1.2 - sw * 3.2, kx = fx * 0.5 + 1.2 + sw * 2.6, ky = -9.6 - sw * 1.1; uzuv(k ? -1 : 1, -18, kx, ky, 2.5, 1.75); uzuv(kx, ky, fx, fy, 1.7, 1); c.beginPath(); c.moveTo(fx - 1.5, fy + 1.2); c.lineTo(fx - 1.2, fy - 1.1); c.quadraticCurveTo(fx + 2, fy - 0.6, fx + 3.6, fy + 1.2); c.fill(); }
  c.beginPath(); c.moveTo(nx - 3.9, ny + 2.4); c.quadraticCurveTo(nx - 3.4, ny + 0.2, nx - 0.6, ny - 0.4); c.quadraticCurveTo(nx + 3.2, ny, nx + 3.9, ny + 3); if (skirt) { c.quadraticCurveTo(3, -19, 3.8, -16); c.quadraticCurveTo(6.4, -9, 7.2, -4.2); c.quadraticCurveTo(0, -2.6, -7, -4.4); c.quadraticCurveTo(-5.6, -10, -3.4, -16); } else { c.quadraticCurveTo(4, -20, 3.9, -15); c.lineTo(-3.5, -15); } c.quadraticCurveTo(-3.4, -20, nx - 3.9, ny + 2.4); c.fill();
  c.fillRect(nx - 1.1, ny - 2, 2.4, 3); c.beginPath(); c.ellipse(nx + 0.7, ny - 4.8, 3.1, 3.9, 0.12, 0, TAU); c.fill(); c.beginPath(); c.moveTo(nx + 3.3, ny - 5.6); c.lineTo(nx + 4.6, ny - 4.2); c.lineTo(nx + 3.2, ny - 3.6); c.fill();
  if (hat) { c.beginPath(); c.moveTo(nx - 2.9, ny - 6); c.quadraticCurveTo(nx - 3.4, ny - 10, nx + 0.8, ny - 9.9); c.quadraticCurveTo(nx + 3.8, ny - 9.6, nx + 4, ny - 7.3); c.lineTo(nx + 6.2, ny - 6.3); c.lineTo(nx + 3.4, ny - 6.2); c.closePath(); c.fill(); } else if (skirt) { c.beginPath(); c.moveTo(nx + 2.6, ny - 8.6); c.quadraticCurveTo(nx - 4.4, ny - 10.6, nx - 4, ny - 3.6); c.quadraticCurveTo(nx - 4.6, ny + 1, nx - 5.4, ny + 4.6); c.quadraticCurveTo(nx - 1, ny + 3.6, nx + 2, ny); c.fill(); } else { c.beginPath(); c.ellipse(nx, ny - 6.2, 3.4, 3.2, 0, 0, TAU); c.fill(); }
  kol(a1, 1); c.restore();
}

export function lantern(c, x, y, r, col = '255,196,110') {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(0.12, `rgba(${col},.42)`); g.addColorStop(1, `rgba(${col},0)`);
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}

export function minaret(c, x, y, h, w = 13) { minare(c, x, y, h, w); }

export function poplar(c, x, y, h, r, bare) {
  c.save(); c.translate(x, y); c.lineCap = 'round';
  if (bare) { agac(c, 0, 2, h, r, { kat: 6 }); }
  else { // kavak: ince alev biçimi
    line(c, h * 0.022, 0, 0, 0, -h * 0.4); const n = 30, L = [], R = [];
    for (let i = 0; i <= n; i++) { const k = i / n, w = h * 0.085 * Math.sin(Math.PI * k ** 0.62) ** 0.8; L.push([-w * (0.82 + r() * 0.36), -h * (0.13 + k * 0.87)]); R.push([w * (0.82 + r() * 0.36), -h * (0.13 + k * 0.87)]); }
    c.beginPath(); L.concat(R.reverse()).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill();
  }
  c.restore();
}

export function cart(c, x, y, t) {
  c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
  for (const k of [-24, 22]) { c.lineWidth = 2.6; c.beginPath(); c.arc(k, -11, 11, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; line(c, 1.2, k - Math.cos(a) * 10, -11 - Math.sin(a) * 10, k + Math.cos(a) * 10, -11 + Math.sin(a) * 10); } }
  c.fillRect(-42, -26, 84, 7); c.fillRect(-36, -44, 26, 19); c.fillRect(-12, -39, 20, 14);
  disc(c, 20, -33, 14, 9); disc(c, -20, -49, 13, 7); line(c, 2, -4, -39, -4, -62, 14, -62, 14, -40);
  line(c, 3, 42, -22, 78, -24);
  // eşek
  c.translate(92, 0); const n = Math.sin(t * 1.3) * 1.5; disc(c, 0, -24, 16, 8); for (const k of [-11, -8, 9, 12]) line(c, 2.8, k, -20, k, 0); line(c, 6.5, 12, -27, 22, -37 + n); disc(c, 27, -36 + n, 7, 3.8); line(c, 2, 22, -40 + n, 20, -48 + n); line(c, 2, 24, -40 + n, 24, -48 + n);
  c.restore();
}

export function wreck(c, x, y) { c.save(); c.translate(x, y); kayik(c, 0, 4, 1.7, -0.14, 1); line(c, 2.6, 12, 0, 26, -66); c.restore(); }

// ── Yeni bölümlerin eşyaları
export function hoard(c, x, y, r) { c.save(); c.translate(x, y); mobilya(c, r, 86); c.restore(); }
export function arches(c, x, y, w, h, n) { kemer(c, x, y, w, h, n, rng(n), { ac: 0.34, orgu: 1 }); }
export { line, disc };
