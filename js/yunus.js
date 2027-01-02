// Derindeki: yaşlı, yara izli, koca bir gövde. Uzaktan canavar sanılır; yutar ama öğütmez, taşır
import { Et, etCiz } from './beden3.js';
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hash = (i) => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
const et = new Et(), ic = new Et();
// Gövdenin ekseni: omurga dikeyde salınır, genlik kuyruğa doğru büyür. k 0 alında, 1 kuyruk kökünde
const BOY = [[62, 20], [44, 28], [14, 34.5], [-22, 38], [-70, 39], [-120, 35], [-168, 27], [-212, 18], [-250, 11], [-284, 7.5]], dal = (x, t) => { const k = clamp((20 - x) / 300, 0, 1.1); return Math.sin(t * 1.9 - k * 2.5) * (1.2 + k * k * 27); }, egik = (x, t) => Math.atan2(dal(x - 3, t) - dal(x + 3, t), -6);
const DERI = [0, 0, 0.55, -1, 0], KARIN = [0, 0.1, 0.5, -1, 0], KOYU = [0, -0.35, 0.6, -1, 0], MID = [0, 0.3, 0.1, 0, 0], DIS = [0, 0.72, 0.7, 0, 0];
const M = [-20, 13]; // çene menteşesi
function kur(t, m) {
  const e = et.sil().don(0.16 + Math.sin(t * 0.35) * 0.05, -60, 0.05), ust = -m * 0.1, alt = m * 0.8, y0 = (x) => dal(x, t), D = (a, x, y, z = 0) => { const c = Math.cos(a), s = Math.sin(a), X = x - M[0], Y = y - M[1]; return [M[0] + X * c - Y * s, M[1] + X * s + Y * c + y0(0), z]; }, U = (x, y, z) => D(ust * clamp((x + 50) / 60, 0, 1), x, y, z), A = (x, y, z) => D(alt, x, y, z), G = (x, y, z = 0) => { const a = egik(x, t); return [x - Math.sin(a) * y * 0.9, y + y0(x), z]; };
  // alın kütlesi ve gövde: üstte balyoz gibi baş, altta karın
  e.zincir([U(56, -12), U(40, -12), U(12, -9), G(-22, -5), G(-70, -2), G(-120, -1), G(-168, -1), G(-212, 0), G(-250, 0), G(-284, 0)], [19.5, 24.5, 30, 34, 36, 32, 24, 15.6, 9.6, 6.6], DERI);
  for (const z of [-1, 1]) { e.zincir([U(61, -15, 7 * z), U(38, -17, 11 * z), U(4, -14, 15 * z)], [13.5, 17, 20], DERI); e.zincir([U(64, 4, 6 * z), U(30, 7, 9 * z), U(-10, 9, 14 * z)], [5.5, 8, 12], KOYU); }
  e.zincir([G(-26, 16), G(-70, 17), G(-120, 13), G(-168, 8)], [21, 24, 21, 14], KARIN);
  // sırt: alçak hörgüç, kuyruğa doğru boğumlar
  e.zincir([G(-96, -32), G(-122, -36), G(-140, -28)], [6, 7.5, 5], DERI); { const B = []; for (let i = 0; i < 9; i++) { const x = -146 - i * 15; B.push(G(x, -ara(x) * (i % 2 ? 0.74 : 0.9))); } e.zincir(B, [4.6, 4.4, 4.2, 4, 3.8, 3.5, 3.2, 2.9, 2.6], DERI); }
  // göğüs yüzgeçleri: kısa, küt, suyu kürer
  for (const z of [-1, 1]) { const q = 0.9 + Math.sin(t * 1.1 + (z < 0 ? 0.7 : 0)) * 0.22, c = Math.cos(q), s = Math.sin(q), P = (u, w) => { const p = G(-42, 22); return [p[0] - c * u + s * w, p[1] + s * u + c * w, z * (27 + u * 0.35)]; }; e.zincir([P(0, 0), P(16, 0), P(34, 1), P(46, 3)], [8, 7, 5.4, 2.6], KOYU); e.zincir([P(4, 6), P(20, 7), P(34, 6)], [5, 5, 3], KOYU); }
  // kuyruk: yatay iki lob, her çırpışta yüzünü gösterir
  { const a = egik(-284, t) + Math.cos(t * 1.9 - 2.9) * 0.6, p = G(-284, 0), L = (u, w, z) => [p[0] - Math.cos(a) * u, p[1] - Math.sin(a) * u + w, z]; for (const z of [-1, 1]) { e.zincir([L(-4, 0, 2 * z), L(12, 0, 16 * z), L(30, 1, 36 * z), L(44, 3, 52 * z)], [6.5, 5.4, 4, 1.4], DERI); e.zincir([L(8, 0, 4 * z), L(24, 0.6, 14 * z), L(36, 2, 30 * z)], [5, 3.6, 2], DERI); } }
  // alt çene: ince, uzun, tek sıra diş
  e.zincir([A(-20, 17), A(6, 21), A(34, 19), A(62, 15), A(71, 13)], [10.5, 8.5, 6.2, 4.6, 3.2], KOYU); e.kas(U(-24, 8), A(-10, 20), 15, 9, DERI);
  if (m > 0.06) for (let i = 0; i < 11; i++) { if (i === 3 || i === 8) continue; const x = 18 + i * 4.9, h = (7.4 - Math.abs(i - 6) * 0.4) * (0.75 + hash(i) * 0.4); e.kas(A(x, 13.4 - i * 0.35, 3.4), A(x - 0.8 + hash(i + 5), 13.4 - i * 0.35 - h, 3.8), 1.75, 0.4, DIS); }
  // yıllar: midyeler, sırtında kırık kalmış bir zıpkın
  for (let i = 0; i < 15; i++) { const u = hash(i + 40), P = i < 7 ? U(66 - u * 16, -24 + hash(i + 60) * 30, 15 + u * 6) : i < 11 ? A(20 + u * 46, 22 - u * 5, 5) : G(-60 - u * 90, -34 + hash(i + 70) * 20, 26); const r = 1 + hash(i + 80) * 1.1; e.kas([P[0], P[1], P[2] - r], [P[0] + 0.3, P[1] - 0.4, P[2] + 0.4], r * 1.3, r * 0.6, MID); }
  { const p = G(-84, -31, 14), b = [p[0] - 6, p[1] - 11, 16]; e.kas(p, b, 0.95, 0.8, [0, 0.16, 0.2, 0, 0]); }
  // yaralar: eski dişlerin taradığı açık çizgiler, halka izleri
  const ya = (a, b, r, tn = 0.34) => e.oyuk(a, b, r, r * 0.6, 0.5, tn, 0.25); for (let i = 0; i < 4; i++) ya(U(52 - i * 4, -30 + i * 4.6, 21), U(18 - i * 7, -22 + i * 5.4, 30), 1.25 - i * 0.12); for (let i = 0; i < 3; i++) ya(G(-58 - i * 8, -22 + i * 2, 33), G(-92 - i * 5, -2 + i * 4, 38), 1.5 - i * 0.2, 0.26); ya(U(58, -2, 20), U(44, 6, 20), 1.4); ya(G(-128, -14, 30), G(-158, -6, 27), 1.3, 0.24); for (let i = 0; i < 5; i++) { const p = U(48 - i * 9, -6 + Math.sin(i * 2.4) * 9, 28); ya(p, [p[0] + 1.6, p[1] + 1, p[2]], 2.1, 0.2); }
  for (let i = 0; i < 4; i++) e.oyuk(G(-6 - i * 3, 31 + i * 1.4, 12 - i * 4), G(-64 - i * 6, 37 + i, 16 - i * 4), 1.3, 1, 0.7, -0.3, 0.3); // gırtlak olukları
  e.oyuk(U(-14, 12, 27), U(58, 8, 13), 2, 1.3, 1, -0.6, 0.5); // ağız çizgisi
  const g = G(-31, 3.5, 32); e.oyuk([g[0] - 1, g[1], g[2] + 2], [g[0] + 1, g[1], g[2] + 2], 6, 5, 0.9, -0.45, 0.4); for (const [dy, r] of [[-6, 1.4], [6.4, 1.3], [9.6, 1]]) e.oyuk([g[0] - 7, g[1] + dy * 0.8, g[2]], [g[0] + 7, g[1] + dy, g[2]], r, r, 0.7, -0.3, 0.3);
  return { e, goz: e.yer([g[0], g[1], g[2]]), U, A };
}
const ara = (x) => { for (let i = 1; i < BOY.length; i++) if (x >= BOY[i][0]) { const [a, r] = BOY[i - 1], [b, q] = BOY[i]; return lerp(r, q, (x - a) / (b - a)); } return 7; };
// x, y ağzın gerisindeki baş noktasıdır; burun 75 birim öndedir. kat 'ic': ağzın içi, 'dis': geri kalanı (kız ikisinin arasındadır)
export function yunus(c, x, y, t, o = {}) {
  const { scale = 1, mouth = 0, dir = 1, rot = 0 } = o, m = clamp(mouth, 0, 1.35), ink = String(c.fillStyle), isik = o.isik || 'rgb(178,196,204)'; c.save(); c.translate(x, y); c.scale(dir * scale, scale); c.rotate(rot);
  const { e, goz, U, A } = kur(t, m), I = { ink, uzak: o.uzak || ink, isik, gok: o.gok || isik, kemik: '#b9b6a6', L: [Math.cos(rot) * 0.3 * dir * (o.yon || 1) - Math.sin(rot) * 0.95, -Math.sin(rot) * 0.3 * dir * (o.yon || 1) - Math.cos(rot) * 0.95], T: t * 0.6, su: 1, guc: o.guc ?? 0.95, cozum: o.cozum || 0.72, kay: 0.34, hat: o.suY !== undefined && [scale * Math.sin(rot), scale * Math.cos(rot), y - o.suY], sur: o.sur };
  if (m > 0.05 && o.kat !== 'dis') { // ağzın içi: dil, damak, karanlık boğaz
    const P = (a) => et.yer(a), B = [U(62, 8), U(30, 12), U(-6, 12), A(-8, 12), A(30, 15), A(60, 12)].map(P), g = c.createRadialGradient(-14, 16, 6, -6, 18, 74); g.addColorStop(0, '#010101'); g.addColorStop(0.5, '#150706'); g.addColorStop(1, '#4a201b'); c.fillStyle = g; c.beginPath(); c.moveTo(...B[0]); c.quadraticCurveTo(...B[1], ...B[2]); c.lineTo(...B[3]); c.quadraticCurveTo(...B[4], ...B[5]); c.quadraticCurveTo((B[0][0] + B[5][0]) / 2 - 26, (B[0][1] + B[5][1]) / 2, ...B[0]); c.fill();
    ic.sil().don(0.16, -60, 0.05); const dil = [0, 0, 0.9, 0, 0]; ic.zincir([A(-12, 14, -2), A(14, 9 - m * 2, -2), A(38, 11, -2), A(50, 14, -2)], [7, 6.5, 5, 2.4], dil); for (let i = 0; i < 11; i++) { if (i === 5) continue; const X = 19 + i * 4.9; ic.kas(A(X, 13, -4), A(X - 0.5, 8.6 + hash(i) * 1.5, -4.2), 1.3, 0.35, DIS); } for (let i = 0; i < 5; i++) ic.oyuk(U(6 + i * 9, 10, 4), U(10 + i * 9, 13, 4), 2, 1, 0.6, -0.3); etCiz(c, ic, { ...I, ink: '#2a0f0d', uzak: '#120605', isik: '#c98f80', gok: '#7a4038', guc: 0.7 });
  }
  if (o.kat !== 'ic') {
    etCiz(c, e, I);
    if (o.eye !== null) { const [X, Y] = goz, kap = (t * 0.11) % 1 < 0.03 ? 0.15 : 1; c.fillStyle = '#030405'; c.beginPath(); c.ellipse(X, Y, 3.5, 2.5 * kap, 0.08, 0, TAU); c.fill(); if (kap === 1) { c.fillStyle = o.eye || 'rgba(255,246,226,.85)'; c.beginPath(); c.arc(X + 1, Y - 0.9, 0.95, 0, TAU); c.fill(); c.globalAlpha *= 0.3; c.beginPath(); c.ellipse(X - 0.9, Y + 0.7, 1.5, 0.7, 0.3, 0, TAU); c.fill(); } }
  }
  c.restore();
}

// Karnın içi: kaburgalar soluk alır, etin kıvrımları ıslaktır. Duruldukça çene aralanır, denizin ışığı girer. v: görüş, sk: durulma 0..1, ac: ağzın açıklığı 0..1
const ka = new Et();
export function karinCiz(c, v, T, sk, ac, lit) {
  const cx = v.w / 2, so = Math.sin(T * 0.85) * (1 - 0.35 * sk), na = Math.max(0, Math.sin(T * 1.9)) ** 8 * (1 - 0.7 * sk), e = ka.sil(), KE = [0, 0.13, 0.35, 1, 0], ET = [0, -0.25, 0.75, 1, 0], son = ac > 0.02 ? v.w * 0.66 : v.w + 90, yu = (x) => v.h * (0.1 + 0.05 * ((x - cx) / cx) ** 2) - so * 5, al = (x) => v.h * (0.9 - 0.07 * ((x - cx) / cx) ** 2) + so * 4;
  for (let i = -6; i <= 6; i++) { const x = cx + i * 62 + Math.sin(T * 0.6 + i) * 2; if (x > son) continue; const a = yu(x), b = al(x), h = b - a, P = [], n = 9; for (let j = 0; j <= n; j++) { const u = j / n, g = Math.sin(Math.PI * (0.04 + u * 0.92)) ** 0.85; P.push([x + 16 - 40 * g - 4 * u, a - 12 + h * 0.97 * u, 8 - (64 + so * 5) * g - 30 * u]); } e.zincir(P, P.map((_, j) => lerp(10.5, 4.4, j / n)), KE); }
  { const P = [], Q = []; for (let i = 0; i <= 12; i++) { const x = -40 + i * (v.w + 80) / 12; if (x > son + 30) break; P.push([x, yu(x) - 13, 6]); Q.push([x, al(x) + 24 + 3 * Math.sin(i * 1.9) + na * 2, 10]); } if (ac > 0.02) { const h = v.h * 0.36 * ac; P.push([v.w * 0.72, v.h * 0.34 - h * 0.8 - 76, 10]); Q.push([v.w * 0.72, v.h * 0.34 + h * 0.8 + 84, 14]); } e.zincir(P, P.map((_, i) => 21 + (i % 2) * 3), ET); e.zincir(Q, Q.map((_, i) => 27 + (i % 2) * 3), ET); }
  for (let j = 0; j < 4; j++) { const P = []; for (let i = 0; i <= 9; i++) { const x = -30 + i * (v.w + 60) / 9; if (x > son - 24 - Math.abs(j - 1.3) * 14) break; P.push([x, v.h * (0.16 + j * 0.24) + Math.sin(i * 1.7 + j * 2.1) * 9, -122 + Math.sin(i * 2.9 + j) * 7 - so * 4]); } e.zincir(P, P.map((_, i) => 52 + 6 * Math.sin(i * 2.3 + j * 1.9)), [0, -0.2, 0.35, 1, 0]); } // arkadaki et
  for (let i = -3; i <= 3; i++) { const x = cx + i * 104 + 30; if (x > son) continue; const u = (T * 0.13 + i * 0.37) % 1, a = yu(x) + 4; e.zincir([[x, a, 8], [x + Math.sin(T * 0.7 + i) * 1.5, a + 10 + u * 22, 8]], [1.3, 0.4 + 0.9 * (1 - u)], [0, 0.05, 1, 0, 0]); } // süzülen salya
  if (ac > 0.02) { const ax = v.w * 1.04, ay = v.h * 0.34, h = v.h * 0.36 * ac; for (const d of [-1, 1]) { const A = [ax, ay + d * (h + 26)], B = [v.w * 0.86, ay + d * (h * 0.97 + 22)], C = [v.w * 0.74, ay + d * (h * 0.84 + 32)], D = [v.w * 0.64, ay + d * (h * 0.78 + 62)], F = [v.w * 0.55, d < 0 ? -12 : v.h + 16]; e.zincir([A, B, C, D, F].map((q) => [...q, 30]), [20, 20, 25, 30, 30], ET); e.zincir([[ax, A[1] + d * 34, 20], [v.w * 0.8, B[1] + d * 44, 20], [v.w * 0.68, D[1] + d * 44, 20]], [30, 34, 36], ET); if (d > 0) for (let i = 0; i < 9; i++) { const u = i / 8.4, q = [lerp(A[0], C[0], u) - 8, lerp(A[1], C[1], u) + (B[1] - (A[1] + C[1]) / 2) * 4 * u * (1 - u) - 20]; if (i === 3) continue; const l = 15 - Math.abs(i - 3) * 1.1; e.zincir([[q[0], q[1] + 5, 42], [q[0] - 1.5, q[1] - l * 0.6, 43], [q[0] - 4, q[1] - l, 43]], [4, 3, 0.7], [0, 0.45, 0.6, 0, 0]); } else for (let i = 0; i < 9; i++) { const u = i / 8.4; e.oyuk([lerp(A[0], C[0], u), lerp(A[1], C[1], u) + 15, 48], [lerp(A[0], C[0], u) + 1, lerp(A[1], C[1], u) + 18, 48], 5, 4, 0.9, -0.4); } } }
  const r = (a, b) => a.map((q, i) => lerp(q, b[i], sk) / 255), kis = Math.min(1, 0.35 + lit); etCiz(c, e, { ink: r([7, 3, 4], [22, 11, 10]), uzak: r([22, 8, 8], [74, 42, 36]), isik: r([150, 74, 62], [255, 222, 190]).map((q) => q * kis), gok: r([60, 20, 18], [150, 190, 196]).map((q) => q * kis), kemik: r([120, 100, 84], [226, 216, 196]), L: [lerp(0.1, 0.9, ac), -0.8], T, guc: 0.8, su: 0.5, cozum: 0.4, kay: 0.4, sis: 1 });
}
