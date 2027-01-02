// Kayıktaki: çocuk, genç kadın, orta yaş, yaşlı. Aynı yüz, aynı atkı; oranlar ve duruş ömürle değişir
import { heykel, hacimVar } from './hacim.js';
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
const tuval = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const CAG = [0, 1 / 3, 2 / 3, 1]; // dört çağ
const P = (a, ...k) => { const u = cl(a) * 3, i = Math.min(2, u | 0), f = u - i; return lerp(k[i], k[i + 1], f); }, V = (a, k) => k[0].map((q, j) => q.map((_, m) => P(a, ...k.map((s) => s[j][m]))));
function ik(a, b, l1, l2, d) { const dx = b[0] - a[0], dy = b[1] - a[1], r = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.2, l1 + l2 - 0.05), t = Math.atan2(dy, dx), k = Math.acos(cl((l1 * l1 + r * r - l2 * l2) / (2 * l1 * r), -1, 1)) * d; return [a[0] + Math.cos(t + k) * l1, a[1] + Math.sin(t + k) * l1]; }
const kap = (c, a, b, ra, rb) => { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), s = Math.sin(t), k = Math.cos(t); c.beginPath(); c.arc(a[0], a[1], ra, t + Math.PI / 2, t - Math.PI / 2); c.lineTo(b[0] + s * rb, b[1] - k * rb); c.arc(b[0], b[1], rb, t - Math.PI / 2, t + Math.PI / 2); c.closePath(); c.fill(); };
const egri = (c, Q, kapa = true) => { c.beginPath(); const n = Q.length, at = (i) => (kapa ? Q[(i + n) % n] : Q[cl(i, 0, n - 1)]); c.moveTo(...Q[0]); for (let i = 0; i < (kapa ? n : n - 1); i++) { const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } };
// Profil: alından çeneye. Çocukta yuvarlak, gençte ince, yaşlıda burun iner, dudak içeri çekilir, çene öne gelir
const YUZ = [
  [[0.3, -0.98], [0.78, -0.66], [0.96, -0.24], [0.9, 0.02], [1.02, 0.2], [1.06, 0.3], [0.92, 0.38], [0.98, 0.48], [0.9, 0.55], [0.94, 0.63], [0.84, 0.72], [0.82, 0.88], [0.54, 1.02], [0, 0.92]],
  [[0.3, -0.98], [0.76, -0.72], [0.92, -0.3], [0.86, -0.04], [1.06, 0.24], [1.12, 0.36], [0.92, 0.44], [1, 0.56], [0.9, 0.63], [0.97, 0.73], [0.84, 0.82], [0.86, 1.02], [0.6, 1.18], [0, 0.98]],
  [[0.3, -0.98], [0.77, -0.72], [0.93, -0.3], [0.86, -0.04], [1.1, 0.26], [1.15, 0.4], [0.92, 0.47], [0.97, 0.58], [0.87, 0.64], [0.93, 0.74], [0.83, 0.83], [0.87, 1.02], [0.62, 1.2], [0, 1.02]],
  [[0.3, -0.98], [0.76, -0.7], [0.94, -0.3], [0.84, -0.02], [1.08, 0.28], [1.1, 0.42], [0.9, 0.48], [0.89, 0.58], [0.79, 0.64], [0.85, 0.72], [0.8, 0.82], [0.94, 0.98], [0.68, 1.16], [0, 1]],
];
const renkler = (a) => { const m = (...k) => { const q = [0, 1, 2].map((i) => P(a, ...k.map((s) => s[i]))); return `rgb(${q.map(Math.round).join()})`; }; return { ten: m([232, 178, 140], [226, 172, 136], [208, 156, 122], [196, 150, 122]), sac: m([38, 26, 22], [34, 24, 22], [96, 84, 78], [226, 222, 214]), elbise: m([92, 70, 62], [70, 78, 92], [78, 70, 74], [74, 68, 70]), alt: m([72, 54, 48], [52, 58, 70], [58, 52, 56], [54, 50, 54]), kir: 'rgb(196,44,40)', koyu: 'rgb(140,28,28)' }; };
// Küreğin kulpu: elin ve ağacın buluştuğu yer. Kayığın ölçüsündedir, kadın onun (-4, -8) noktasında oturur
// h: pala suyun ne kadar üstünde. Pala kalksın diye el sapa bastırır, suya insin diye kalkar
export const kulp = (u, a, h = 0) => [lerp(25, 9, u) * lerp(0.84, 1, cl(a * 3)), lerp(-14.2, -15, u) + 5 * h];
// Sapı kavrayan el: parmaklar ağacın üstünden dolanır, başparmak altından kapanır
export function kavra(c, x, y, an, a, k = 1) {
  const s = P(a, 0.8, 1, 1.02, 0.96), q = [P(a, 232, 226, 208, 196), P(a, 178, 172, 156, 150), P(a, 140, 136, 122, 122)], rk = (m) => `rgb(${q.map((v) => Math.round(v * m)).join()})`; c.save(); c.globalAlpha *= k; c.translate(x, y); c.rotate(an); c.scale(s, s); c.lineCap = 'round';
  c.fillStyle = rk(0.56); c.beginPath(); c.ellipse(0.1, 1.15, 2.7, 1.25, 0, 0, TAU); c.fill(); // avuç ve başparmak altta
  for (let i = 0; i < 4; i++) { const X = -2 + i * 1.32, b = 1.42 - Math.abs(i - 1.3) * 0.12; c.strokeStyle = rk(0.5); c.lineWidth = 1.36; c.beginPath(); c.moveTo(X, -b); c.quadraticCurveTo(X + 0.5, 0.1, X + 0.1, b + 0.3); c.stroke(); c.strokeStyle = rk(0.84 - i * 0.03); c.lineWidth = 0.98; c.beginPath(); c.moveTo(X, -b); c.quadraticCurveTo(X + 0.46, 0, X + 0.1, b); c.stroke(); }
  c.restore();
}
// Duruş: çek 0 uzanış, 1 çekişin sonu; eg: kürekten secdeye giden yol (0 ile 1, zaman doğrusaldır, ağırlık anahtarlardadır)
// Sırası gerçek bir inişin sırasıdır: ellerine dayanır, bacaklarını altına toplar, dizlerine doğrulur, topukları üstüne oturup durur, ellerini öne koyar, alnını indirir
export const YERI = 2.4; // kayığın döşemesi, oturduğu yere göre
const INIS = [ // t, kalça, omuz, diz, ayak, el, baş eğimi, dirsek
  [0.17, [1, -9.5], [10.5, -22.5], [13, -9.5], [9, -1.7], [17, -2.6], 0.62, null],
  [0.3, [1.5, -17], [8, -31.5], [11, -4.3], [-3.6, -1.8], [17.5, -15], 0.5, null],
  [0.43, [-4.2, -8.4], [-0.6, -24.2], [9.2, -4.2], [-5.6, -1.7], [7.6, -8.6], 0.56, null],
  [0.55, [-4.2, -8.4], [0.2, -23.9], [9.2, -4.2], [-5.6, -1.7], [7.4, -8.5], 0.74, null],
  [0.7, [-2.6, -9.8], [11.6, -17.6], [9.2, -4.2], [-5.6, -1.8], [22.6, -1.5], 1.02, [13.5, -7.6]],
  [0.88, [4.9, -17.4], [18.4, -8], [9.2, -4.2], [-5.4, -2.1], [24.4, -1.3], 1.79, [14.2, -4.6]],
  [1, [4.6, -17.2], [18.2, -7.5], [9.2, -4.2], [-5.4, -2.1], [24.4, -1.3], 1.8, [13.9, -4.2]],
];
// Anahtarlar arasından durmadan geçen yumuşak yol (Hermite); duruşlarda hız sıfıra iner
function yol(A0, t, m) { const n = A0.length; if (t <= A0[0][0]) return A0[0][m]; if (t >= A0[n - 1][0]) return A0[n - 1][m]; let i = 0; while (t > A0[i + 1][0]) i++; const p = A0[i], q = A0[i + 1], o = A0[i - 1] || p, r = A0[i + 2] || q, h = q[0] - p[0], u = (t - p[0]) / h, f = (a, b, c, d) => { const e = (x, y, z, k) => (k > 0 && (y - x) * (z - y) > 0 ? (z - x) / k : 0), m0 = e(a, b, c, q[0] - o[0]) * h, m1 = e(b, c, d, r[0] - p[0]) * h; return (2 * u ** 3 - 3 * u * u + 1) * b + (u ** 3 - 2 * u * u + u) * m0 + (3 * u * u - 2 * u ** 3) * c + (u ** 3 - u * u) * m1; }; return Array.isArray(p[m]) ? p[m].map((_, j) => f(o[m][j], p[m][j], q[m][j], r[m][j])) : f(o[m], p[m], q[m], r[m]); }
export function durus(a, o) {
  const s = P(a, 0.74, 1, 1.02, 0.93), kam = P(a, 0, 0.02, 0.16, 0.5), u = o.cek ?? 0.5, k = o.kur ?? 0, eg = o.eg || 0, nf = (o.nf || 0), G = P(a, 13.4, 18, 18.2, 16.4), U = P(a, 8.4, 11.4, 11.4, 10.8), B = P(a, 10.4, 15, 15, 14.4), len = lerp(lerp(0.06, 0.4, 1 - u), -0.24, u) * k + kam * 0.5 + (1 - k) * 0.03;
  const kl = kulp(u, a, o.h || 0), el = [lerp(20 * s, kl[0] + 4, k), lerp(-3, kl[1] + 8, k)];
  const A = { H: [0, 0], S: [Math.sin(len) * G, -Math.cos(len) * G], F: [26 * s + 1, 7.4], K: null, E: el, bas: len * 0.35 + kam * 0.55 + (k ? 0 : 0.12), bs: 1 }; A.K = ik(A.H, A.F, B, B * 0.96, -1);
  const R = {}, z = s / 0.93, yr = (q) => [q[0] * z, YERI + q[1] * z], t1 = ez(eg / 0.2), t2 = ez((eg - 0.68) / 0.2), dr = cl((eg - 0.55) / 0.13);
  if (eg <= 0) { for (const n of ['H', 'S', 'F', 'K', 'E']) R[n] = A[n]; R.bas = A.bas; } else {
    const Y = INIS.map((q) => [q[0], ...q.slice(1, 6).map(yr), q[6]]); Y.unshift([0, A.H, A.S, A.K, A.F, A.E, A.bas]);
    // el önden gider, baş ağırlığın ardından iner; omuz kalçayı izler
    R.H = yol(Y, eg, 1); R.S = yol(Y, eg - 0.008, 2); R.K = yol(Y, eg, 3); R.F = yol(Y, eg, 4); R.E = yol(Y, Math.min(1, eg + 0.02), 5); R.bas = yol(Y, eg - 0.018, 6);
    if (dr > 0) { const d0 = yr([13.5, -7.6]), d1 = yr([13.9, -4.2]); R.D = [lerp(d0[0], d1[0], t2), lerp(d0[1], d1[1], t2)]; R.dr = dr; }
  }
  R.S[1] -= nf * 0.5 * (1 - 0.3 * t2); R.H = [R.H[0], R.H[1] - nf * 0.28 * t2];
  Object.assign(R, { s, kam, G, U, eg, t2, t1, a }); return R;
}
function ciz(c, d, T, o, mask) {
  const { H, S, F, K, E, s, kam, U, a, t2, t1 } = d, q = renkler(a), Y = (n, r, m = '#0f0') => (c.fillStyle = c.strokeStyle = mask ? m : r), dx = S[0] - H[0], dy = S[1] - H[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, sr = P(a, 0, 0, 0.35, 1); c.lineCap = c.lineJoin = 'round';
  const kol = (off, r, m, el) => { const O = [S[0] + ux * -2.6 + nx * off, S[1] + uy * -2.6 + ny * off], D = ((q) => (d.dr ? [lerp(q[0], d.D[0] + off * 0.5, d.dr), lerp(q[1], d.D[1], d.dr)] : q))(ik(O, el, U, U * 0.96, 1)); Y('kol', r, m); kap(c, O, D, 2.9 * s, 2.3 * s); kap(c, D, [lerp(D[0], el[0], 0.86), lerp(D[1], el[1], 0.86)], 2.35 * s, 1.75 * s); Y('el', q.ten, m); const yt = cl((d.eg - 0.6) / 0.1), y = Math.atan2(el[1] - D[1], el[0] - D[0]) * (1 - yt); // avuç yere yatar, parmaklar öne bakar
     c.save(); c.translate(el[0], el[1]); c.rotate(y); c.beginPath(); c.ellipse(yt * 0.8, 0, lerp(2.2, 3.3, yt) * s, lerp(1.55, 1.15, yt) * s, 0, 0, TAU); c.fill(); c.restore(); };
  kol(-0.6, q.alt, '#f00', [E[0] + 1.6, E[1] - 1.2 * (1 - cl((d.eg - 0.6) / 0.1))]);
  // etek: kalçadan dize, dizden ayağa dökülen kumaş
  Y('ayak', 'rgb(40,30,28)'); if (t1 < 0.5) { c.save(); c.translate(F[0], F[1]); c.rotate(-0.25); c.beginPath(); c.ellipse(1.6, -0.6, 3.6 * s, 1.6 * s, 0, 0, TAU); c.fill(); c.restore(); } else { c.beginPath(); c.ellipse(F[0] - 1, F[1] - 0.6, 3.3 * s, 1.5 * s, lerp(0.1, 0.95, t2), 0, TAU); c.fill(); } // secdede parmak uçları yere basar
  if (a < 0.2 && t1 < 0.3) { Y('bacak', q.ten); kap(c, K, [lerp(K[0], F[0], 0.92), lerp(K[1], F[1], 0.92)], 2.3 * s, 1.5 * s); }
  Y('etek', q.alt); const et = P(a, 0.4, 0.88, 0.93, 0.95), X = [lerp(K[0], F[0], et), lerp(K[1], F[1], et)]; kap(c, H, K, 5.8 * s, 4.4 * s); kap(c, K, X, 4.3 * s, 3.1 * s); c.beginPath(); c.moveTo(H[0] - 5 * s, H[1] + 2); c.lineTo(K[0], K[1]); c.lineTo(X[0], X[1] + 2.4); c.quadraticCurveTo(lerp(H[0], X[0], 0.5), Math.max(H[1], X[1]) + 5, H[0] - 5 * s, H[1] + 4); c.fill();
  // gövde: bel, sırt, omuz; yaşla kamburlaşır
  if (d.eg > 0.3) { const w = ez((d.eg - 0.3) / 0.13); c.save(); if (!mask) c.globalAlpha *= w; if (!mask || w > 0.5) { Y('etek', q.alt); const h = 5.9 * s; egri(c, [[H[0] - h * 0.96, H[1] + 1], [H[0] - h * 0.5, H[1] - h * 0.5], [H[0] + 2, H[1] + 2], [lerp(H[0], K[0], 0.8), K[1]], [F[0] + 5, F[1] + 0.9], [F[0] + 0.4, F[1] + 0.4], [lerp(H[0] - h, F[0], 0.62) - 0.4, lerp(H[1], F[1], 0.6)]]); c.fill(); if (!mask) { c.strokeStyle = 'rgba(0,0,0,.26)'; c.lineWidth = 0.55; for (const u of [0.25, 0.5, 0.75]) { c.beginPath(); c.moveTo(H[0] - h * (0.8 - u), H[1] + 3); c.quadraticCurveTo(lerp(F[0], K[0], u) - 1.5, lerp(H[1], F[1], 0.6), lerp(F[0] + 2, K[0] - 1, u), F[1]); c.stroke(); } } } c.restore(); } // etek kalçadan topuğa dökülür
  Y('govde', q.elbise); if (t2 > 0.01) { c.beginPath(); c.ellipse(H[0] - 0.2, H[1] + 0.2, 6.1 * s * ez(t2 * 2), 5.9 * s * ez(t2 * 2), 0, 0, TAU); c.fill(); } const at = (u, w) => { const kb = Math.sin(u * Math.PI) * kam * 5.4; return [H[0] + dx * u + nx * (w - kb), H[1] + dy * u + ny * (w - kb)]; }, g1 = P(a, 4.4, 5, 5.9, 5.8) * 1, g2 = P(a, 4.2, 5.2, 5.8, 5.2); egri(c, [at(-0.12, -g1 * 1.06), at(0.12, -g1), at(0.5, -g1 * 0.84), at(0.82, -g2 * 0.92), at(1, -g2 * 0.5), at(1.05, 0.6), at(0.94, g2 * 0.72), at(0.66, g2 * P(a, 0.92, 1.12, 1.16, 0.92)), at(0.36, g1 * 0.9), at(0.06, g1 * 1.06), at(-0.12, g1)]); c.fill();
  if (!mask) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 0.6; for (const [u0, w0, u1, w1] of [[0.02, 3.6, 0.44, 0.4], [0.1, 4.8, 0.36, 2.8], [0.06, -2, 0.5, -3], [0.7, 3.8, 0.9, -1]]) { c.beginPath(); c.moveTo(...at(u0, w0)); c.quadraticCurveTo(...at((u0 + u1) / 2, (w0 + w1) / 2 + 0.8), ...at(u1, w1)); c.stroke(); } for (let i = 0; i < 4; i++) { const u = 0.15 + i * 0.22; c.beginPath(); c.moveTo(lerp(H[0], K[0], u), lerp(H[1], K[1], u) - 2); c.quadraticCurveTo(lerp(H[0], X[0], u) + 3, lerp(H[1], X[1], u) + 1, lerp(H[0], X[0], u + 0.1), Math.max(H[1], X[1]) + 1); c.stroke(); } }
  // baş
  const R = P(a, 5.5, 5, 5, 4.75), by = d.bas, bo = P(a, 2.4, 3.8, 3.4, 2.4), hx = Math.sin(by * 0.6 + kam * 0.3), hy = -Math.cos(by * 0.6 + kam * 0.3), N0 = at(1, 0.4), N = lerp2([N0[0] + hx * (bo + R * 0.86), N0[1] + hy * (bo + R * 0.86)], [S[0] + 7.9 * s, YERI - R * 1.03], t2);
  Y('boyun', q.ten); kap(c, N0, [N[0] - lerp(0.6, 2.6, t2), N[1] + R * lerp(0.5, -0.34, t2)], 2 * s + 0.2, 1.9 * s + 0.2);
  const ru = Math.sin(T * 1.6), SA = (u) => Math.sin(T * 1.7 - u * 2.6);
  { // örgü sırttan sarkar
    const n = 13, r0 = 1.9 * P(a, 0.9, 1.1, 0.95, 0.7), or = P(a, 1, 1, 0.6, 0); if (or > 0.02) { c.save(); if (!mask) c.globalAlpha *= cl(or * 2); const b0 = [N[0] - Math.cos(by) * R * 0.86, N[1] - Math.sin(by) * R * 0.86 + 1.5]; Y('sac', q.sac); let x = b0[0], y = b0[1], an = Math.PI * 0.5 + 0.35; for (let i = 0; i < n * P(a, 0.72, 1, 0.8, 0.4); i++) { an += lerp(-0.02, 0.05, i / n) + SA(i / n) * 0.012; x += Math.cos(an) * 1.75 * s; y = Math.min(y + Math.sin(an) * 1.75 * s, d.eg > 0.3 ? YERI - 1 : 99); c.beginPath(); c.ellipse(x, y, r0 * (1 - i / n * 0.45), 1.45, an + (i % 2 ? 0.7 : -0.7), 0, TAU); c.fill(); } c.restore(); }
  }
  c.save(); c.translate(...N); c.rotate(by); c.scale(R, R); const yz = V(a, YUZ); Y('ten', q.ten); egri(c, [...yz, [-0.62, 0.62], [-0.9, -0.1], [-0.5, -0.86]]); c.fill();
  if (!mask) { // yüzün ince işi
    c.fillStyle = `rgba(214,96,80,${P(a, 0.36, 0.2, 0.12, 0.08)})`; c.beginPath(); c.ellipse(0.55, 0.42, 0.26, 0.2, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(40,20,18,.95)'; c.lineWidth = 0.075; c.beginPath(); c.moveTo(0.5, 0.02); c.quadraticCurveTo(0.68, lerp(-0.12, 0.13, o.goz ?? 0.6), 0.84, 0.05); c.stroke(); if ((o.goz ?? 0.6) < 0.5) { c.fillStyle = '#1a0f0d'; c.beginPath(); c.ellipse(0.7, 0.04, 0.075, 0.1, 0, 0, TAU); c.fill(); } c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.46, 0.05); c.lineTo(0.4, 0.1); c.stroke();
    c.strokeStyle = P(a, 0, 0, 0.3, 1) > 0.6 ? 'rgba(200,190,182,.8)' : 'rgba(44,28,24,.85)'; c.lineWidth = 0.1; c.beginPath(); c.moveTo(0.42, -0.2); c.quadraticCurveTo(0.66, -0.36, 0.87, -0.2); c.stroke(); c.strokeStyle = 'rgba(130,46,40,.8)'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(0.9, yz[8][1]); c.lineTo(0.68, yz[8][1] + P(a, -0.03, -0.02, 0.02, 0.05)); c.stroke();
    if (sr > 0.05) { c.strokeStyle = `rgba(70,34,26,${0.5 * sr})`; c.lineWidth = 0.045; c.beginPath(); for (const [x0, y0, x1, y1, x2, y2] of [[0.44, 0.06, 0.3, 0.02, 0.2, -0.04], [0.44, 0.1, 0.3, 0.12, 0.2, 0.12], [0.44, 0.14, 0.32, 0.2, 0.24, 0.26], [0.86, 0.36, 0.7, 0.5, 0.72, 0.72], [0.5, 0.22, 0.62, 0.3, 0.76, 0.24], [0.58, -0.5, 0.72, -0.46, 0.84, -0.48], [0.56, -0.38, 0.72, -0.36, 0.88, -0.38], [0.44, 0.62, 0.4, 0.78, 0.46, 0.92]]) { c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); } c.stroke(); }
  }
  Y('sac', q.sac); egri(c, [[0.72, -0.72], [0.36, -1.12], [-0.3, -1.2], [-0.94, -0.78], [-1.12, -0.06], [-0.92, 0.6], [-0.5, 0.86], [-0.28, 0.5], [-0.14, 0], [0.12, -0.36], [0.5, -0.5]]); c.fill(); if (!mask) { c.strokeStyle = `rgba(255,240,220,${P(a, 0.14, 0.18, 0.3, 0.5)})`; c.lineWidth = 0.035; c.beginPath(); for (let i = 0; i < 7; i++) { const u = i / 7; c.moveTo(0.62 - u * 0.5, -0.66 - u * 0.42); c.quadraticCurveTo(-0.3 - u * 0.4, -0.9 + u * 0.3, -0.62 - u * 0.36, 0.4 - u * 0.3); } c.stroke(); }
  const or2 = ez((a - 0.52) / 0.16); if (or2 > 0.01) { if (!mask) c.globalAlpha *= or2; if (!mask || or2 > 0.5) { Y('ortu', q.kir); egri(c, [[0.62, -0.86], [0.28, -1.24], [-0.4, -1.34], [-1.08, -0.86], [-1.3, 0], [-1.26, 0.9], [-1.5, 1.7], [-0.7, 2], [0.36, 1.62], [0.66, 1.3], [0.3, 1.06], [0.12, 0.5], [0.16, -0.2], [0.4, -0.62]]); c.fill(); if (!mask) { c.strokeStyle = 'rgba(60,8,8,.45)'; c.lineWidth = 0.06; c.beginPath(); for (const [x0, y0, x1, y1, x2, y2] of [[0.2, -1.1, -0.8, -0.7, -0.9, 0.8], [0.3, -0.7, -0.4, -0.2, -0.3, 1.1], [0.14, 0.4, -0.2, 1.1, -0.9, 1.7], [0.3, 1.1, -0.1, 1.5, -0.6, 1.8]]) { c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); } c.stroke(); } } }
  c.restore();
  // çocukta ve gençte boyunda atkı, ucu rüzgârda
  { const al = 1 - or2; if (al > 0.02) { c.save(); if (!mask) c.globalAlpha *= al; Y('atki', q.kir); kap(c, [N0[0] - 2.6 * s, N0[1] + 0.6], [N0[0] + 2.8 * s, N0[1] + 1.4], 2.1 * s, 2 * s); const Q = [], W = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = N0[0] - 2.4 * s - u * 19 * s, y = Math.min(N0[1] + 1 + u * 5 + SA(u * 1.6) * 3.4 * u, d.eg > 0.3 ? YERI - 1 : 7), w = (1.9 - u * 0.3) * s * (0.75 + 0.25 * Math.sin(u * 7 + T * 2)); Q.push([x, y - w]); W.push([x, y + w]); } egri(c, [...Q, ...W.reverse()]); c.fill(); c.restore(); } }
  kol(1, q.elbise, '#00f', [E[0], E[1]]); const sl = cl((a - 0.72) / 0.12); if (sl > 0.02 && (!mask || sl > 0.5)) { c.save(); if (!mask) c.globalAlpha *= sl; Y('sal', 'rgb(120,104,98)'); egri(c, [at(1.04, 1.8), at(1.06, -2.6), at(0.9, -6.2), at(0.6, -7), at(0.3, -5.8), at(0.2, -3.4), at(0.36, 0.4), at(0.56, 3.6), at(0.84, 5.2)]); c.fill(); if (!mask) { c.strokeStyle = 'rgba(40,30,30,.4)'; c.lineWidth = 0.55; for (const w of [-4.6, -2, 0.8]) { c.beginPath(); c.moveTo(...at(0.98, w * 0.6)); c.quadraticCurveTo(...at(0.6, w), ...at(0.3 + Math.abs(w + 2) * 0.02, w * 0.9 - 0.6)); c.stroke(); } } c.restore(); }
  void ru; return N;
}
const lerp2 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; let A = null, B = null;
const Z = 3; // motor alanında büyütme
// c üstünde 0,0: oturduğu yer. Döner: ellerin yeri
export function kadin(c, a, T, o = {}) {
  const d = durus(a, o); if (!hacimVar()) { ciz(c, d, T, o, false); return d; } const W = 960, Hh = 630, k = 3 * Z; A ||= tuval(W, Hh); B ||= tuval(W, Hh); const ka = A.getContext('2d'), kb = B.getContext('2d'), yer = (q) => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, W, Hh); q.setTransform(k, 0, 0, k, 150 * 3, 150 * 3); };
  yer(ka); ciz(ka, d, T, o, false); const L = heykel((q) => { q.scale(Z, Z); q.globalCompositeOperation = 'lighten'; ciz(q, d, T, o, true); }, () => {}, { ink: '#000', isik: '#fff', gok: '#5a6a80', L: o.L || [0.8, -0.6], T, yer: false, sy: 150, guc: 2.1, px: 3 });
  yer(kb); kb.setTransform(1, 0, 0, 1, 0, 0); kb.drawImage(A, 0, 0); kb.globalCompositeOperation = 'multiply'; kb.drawImage(L.cv, 0, 0, L.w, L.b, 0, 0, W, Hh); kb.globalCompositeOperation = 'destination-in'; kb.drawImage(A, 0, 0);
  ka.setTransform(1, 0, 0, 1, 0, 0); ka.globalCompositeOperation = 'source-atop'; ka.fillStyle = o.golge || 'rgba(10,12,18,.62)'; ka.fillRect(0, 0, W, Hh); ka.globalCompositeOperation = 'lighter'; ka.globalAlpha = o.guc ?? 0.95; ka.drawImage(B, 0, 0); ka.globalAlpha = 1; ka.globalCompositeOperation = 'source-over';
  o.son?.(A); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(A, -150 / Z, -150 / Z, 320 / Z, 210 / Z); c.restore(); return d;
}
export const kadinTuval = () => A;
