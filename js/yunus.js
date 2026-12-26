// Yunus: gölün derinindeki. Uzaktan canavar sanılır; yutar ama öğütmez, taşır
import { heykel, hacimVar, EN, BOYU, SX } from './hacim.js';
import { catfish } from './art.js';
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const KK = [0, 0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92, 1], UST = [17, 23, 28.5, 31, 28, 20.5, 12, 6, 4.4], ALT = [15, 22, 28, 31, 27.5, 19, 10.5, 5.6, 4.2];
const ara = (A, k) => { let i = 0; while (i < KK.length - 2 && KK[i + 1] < k) i++; const u = (k - KK[i]) / (KK[i + 1] - KK[i]); return lerp(A[i], A[i + 1], u * u * (3 - 2 * u) * 0.5 + u * 0.5); };
const omur = (k, t) => { const y = (u) => Math.sin(t * 4 - u * 3.1) * (1.4 + u * u * 15), x = 92 - k * 200; return [x, y(k), Math.atan2(y(k + 0.02) - y(k - 0.02), 0.04 * 200)]; };
const egri = (c, P) => { c.beginPath(); const n = P.length, at = (i) => P[(i + n) % n]; c.moveTo(P[0][0], P[0][1]); for (let i = 0; i < n; i++) { const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } c.fill(); };
const UC = [84, 6]; const uste = (m) => -m * 0.3, alta = (m) => m * 0.82;
function maske(c, t, m) {
  const [hx, hy] = [0, omur(0, t)[1]]; const yuzgec = (k, s, col, w) => { const [x, y] = omur(k, t); c.save(); c.translate(x, y + s); c.rotate(w); c.fillStyle = col; egri(c, [[9, -5], [4, 4], [-10, 20], [-27, 38], [-34, 43], [-31, 34], [-22, 14], [-11, -3]]); c.restore(); };
  yuzgec(0.17, 18, '#f00', 0.35 + Math.sin(t * 2.1 + 0.6) * 0.16);
  { const [x, y, a] = omur(1, t), lob = (s, col) => { c.save(); c.translate(x + 4, y); c.rotate(-a + Math.sin(t * 4 - 3.6) * 0.32); c.fillStyle = col; egri(c, [[10, 0], [-4, s * 3], [-17, s * 17], [-33, s * 29], [-41, s * 31], [-36, s * 21], [-28, s * 8], [-25, 0]]); c.restore(); }; lob(-0.72, '#f00'); lob(0.8, '#0f0'); }
  c.fillStyle = '#0f0'; const A = [], B = []; for (let i = 0; i <= 15; i++) { const k = i / 15, [x, y, a] = omur(k, t); A.push([x + Math.sin(a) * ara(UST, k), y - Math.cos(a) * ara(UST, k)]); B.push([x - Math.sin(a) * ara(ALT, k), y + Math.cos(a) * ara(ALT, k)]); } egri(c, [...A.reverse(), ...B]);
  { const [x, y] = omur(0.43, t); egri(c, [[x + 20, y - 25], [x + 9, y - 36], [x - 5, y - 51], [x - 19, y - 58], [x - 23, y - 56], [x - 18, y - 45], [x - 17, y - 34], [x - 20, y - 24]]); }
  c.save(); c.translate(hx, hy); c.save(); c.translate(...UC); c.rotate(uste(m)); c.translate(-UC[0], -UC[1]); egri(c, [[76, -19], [93, -16], [104, -8.6], [109, -3.4], [122, -1.6], [139, 0.6], [150, 3.6], [151, 7], [138, 8.4], [110, 8.6], [88, 9], [74, 8]]); c.restore();
  c.save(); c.translate(...UC); c.rotate(alta(m)); c.translate(-UC[0], -UC[1]); egri(c, [[74, 5], [92, 9.4], [118, 10], [142, 9.6], [149, 11.4], [146, 14.6], [124, 17.6], [102, 20.6], [84, 23], [68, 22]]); c.restore(); c.beginPath(); c.arc(76, 7, 17, 0, TAU); c.fill(); c.restore();
  yuzgec(0.15, 20, '#00f', 0.05 + Math.sin(t * 2.1) * 0.2);
}
function madde(c, t, m) { // karnı ve alt çenesi açık renk
  c.globalCompositeOperation = 'lighten'; const b = (x, y, r, q) => { const v = c.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(0,0,${q * 255 | 0},1)`); v.addColorStop(0.55, `rgba(0,0,${q * 255 | 0},.85)`); v.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  c.lineCap = 'round'; for (const [w, q] of [[30, 90], [22, 150], [13, 255]]) { c.strokeStyle = `rgb(0,0,${q})`; for (let i = 0; i < 20; i++) { const k = i / 21, A = omur(k, t), B = omur(k + 0.05, t); c.lineWidth = w * (1 - k * 0.72); c.beginPath(); c.moveTo(A[0], A[1] + ara(ALT, k)); c.lineTo(B[0], B[1] + ara(ALT, k + 0.05)); c.stroke(); } } const y0 = omur(0, t)[1], a = alta(m); for (const u of [6, 22, 40, 56]) b(UC[0] + Math.cos(a) * u - Math.sin(a) * 11, y0 + UC[1] + Math.sin(a) * u + Math.cos(a) * 11, 13, 1);
}
// catfish ile aynı çağrı: x, y ağzın gerisindeki baş noktasıdır
export function yunus(c, x, y, t, o = {}) {
  if (!hacimVar()) return catfish(c, x, y, t, o); const { scale = 1, mouth = 0, dir = 1, rot = 0 } = o, m = clamp(mouth, 0, 1.35), k = 1.18 * scale, ink = String(c.fillStyle), y0 = omur(0, t)[1];
  c.save(); c.translate(x, y); c.scale(dir * k, k); c.rotate(rot); c.translate(-88, 0);
  if (m > 0.05 && o.kat !== 'dis') { // ağzın içi: dil, küt dişler, karanlık boğaz
    c.save(); c.translate(0, y0); const U = (d, h) => [UC[0] + Math.cos(uste(m)) * d - Math.sin(uste(m)) * h, UC[1] + Math.sin(uste(m)) * d + Math.cos(uste(m)) * h], A = (d, h) => [UC[0] + Math.cos(alta(m)) * d - Math.sin(alta(m)) * h, UC[1] + Math.sin(alta(m)) * d + Math.cos(alta(m)) * h], g = c.createRadialGradient(80, 8, 4, 80, 8, 62); g.addColorStop(0, '#020101'); g.addColorStop(0.45, '#1c0706'); g.addColorStop(1, '#5a221c'); c.fillStyle = g; c.beginPath(); c.moveTo(68, 0); c.lineTo(...U(62, 1)); c.quadraticCurveTo(...U(34, 6), ...U(22, 10)); c.quadraticCurveTo(...A(30, -4), ...A(60, 5)); c.lineTo(...A(0, 10)); c.fill();
    c.fillStyle = '#7c3a30'; c.beginPath(); c.moveTo(...A(2, 6)); c.quadraticCurveTo(...A(24, -6), ...A(46, 3)); c.lineTo(...A(44, 7)); c.fill(); c.fillStyle = 'rgba(236,226,206,.85)'; for (let i = 0; i < 12; i++) { const d = 22 + i * 3.2; for (const [F, s] of [[U, 1], [A, -1]]) { const a = F(d, s > 0 ? 1.5 : 5), b = F(d + 1.5, (s > 0 ? 1.5 : 5) + s * 3.2), e = F(d + 2.6, s > 0 ? 1.5 : 5); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...e); c.fill(); } } c.restore();
  }
  if (o.kat === 'ic') { c.restore(); return; }
  const isik = o.isik || 'rgb(178,196,204)', h = heykel((q) => maske(q, t, m), (q) => madde(q, t, m), { ink, uzak: ink, isik, gok: o.gok || isik, L: [0.35 * dir * (o.yon || 1), -0.95], T: t, islak: 1, yer: false, sy: 100, guc: o.guc ?? 0.62, px: Math.abs(c.getTransform().d || 1) + Math.abs(c.getTransform().b || 0) });
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(h.cv, 0, 0, h.w, h.b, -SX, -100, EN, BOYU);
  if (o.eye !== null) { c.translate(0, y0); c.fillStyle = '#050608'; c.beginPath(); c.ellipse(80, -3.4, 2.5, 2, 0.1, 0, TAU); c.fill(); c.fillStyle = o.eye || 'rgba(255,246,226,.75)'; c.beginPath(); c.arc(80.8, -4.2, 0.75, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 0.7; c.beginPath(); c.arc(80, -2.6, 4, -2.7, -0.4); c.stroke(); }
  c.restore();
}
