// Nefsin bedeni. Kızın kendi gölgesinden kalkar: uzaktayken beli bükük, kolları yere değen, başı asılı bir şeydir;
// yaklaştıkça doğrulur ve onun ta kendisi olur. kb: bükülme (1 uzaktaki, 0 kız)
import { et, etVar } from './et.js';
import { Girl } from './girl.js';
import { acikta } from './engel.js';
import { groundY } from './level.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const REST = 0.34, kar2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
// İki kemik: boyları ayrı olabilir, b kırılma yönü
function eklem(x0, y0, x1, y1, l1, l2, b) { const dx = x1 - x0, dy = y1 - y0, d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.1, (l1 + l2) * 0.995), a = Math.atan2(dy, dx), k = a + Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * b; return [x0 + Math.cos(k) * l1, y0 + Math.sin(k) * l1, x0 + Math.cos(a) * d, y0 + Math.sin(a) * d]; }

// hl: +1 uzanır, -1 yüzünü örtüp geriler. av: başını kaldırmış, peşinde. dort: ellerini yere basarak koşar. don: bakılırken donar
export class Nefs extends Girl {
  constructor() { super(); this.sifir(); }
  sifir() { this.hl = this.bu = this.yog = this.egri = this.av = this.omz = this.dort = this.don = this.kb = this.taklit = this.tt = this.avuc = this.cokus = 0; this.dog = 1; this.geri = false; this.hf = null; }
  pose(s, t) { const r = super.pose(s, t); if (this.geri && s.p.state === 'free') r.yaw = s.p.face > 0 ? REST : Math.PI - REST; return r; }
  // e: {x, y, vx, vy, f, g, s, low, kn, n}; o: hedefler
  yuru(e, dt, T, o = {}) {
    const git = (ad, v, h) => { this[ad] = lerp(this[ad], v || 0, 1 - Math.exp(-dt * h)); }; git('hl', o.hl, 5); git('bu', o.bu, 2); git('egri', o.egri, 4); git('av', o.av, 9); git('omz', o.av, 4.5); git('kb', o.kb, 2.6); git('don', o.don, o.don ? 9 : 14); git('taklit', o.taklit, 6);
    this.tt += dt * (1 - 0.86 * this.don); const kos = Math.abs(e.vx) > 90 && e.g && o.av > 0.5; this.dt0 = kos ? (this.dt0 || 0) + dt : 0; git('dort', kos && this.dt0 % 2.7 > 1.5 ? 1 : 0, 7); // koşarken arada bir dört ayak olur
    this.dog = clamp(this.dog + clamp((o.dog ?? 1) - this.dog, -dt / 0.9, dt / 1.15), 0, 1);
    this.geri = e.vx * e.f < -12; const ph = this.ph, st = this.steps;
    this.update({ p: { x: e.x, y: e.y, vx: e.vx, vy: e.vy, face: e.f, ground: e.g, state: ['mantle', 'hang', 'climb'].includes(e.s) ? 'free' : e.s || 'free', swim: false, push: false, low: e.low, kn: e.kn }, past: false, dead: 0, cause: '', load: e.n }, dt, T);
    if (this.geri) this.ph = ph - (this.ph - ph); if (this.steps !== st) this.yog = 1; this.yog *= Math.exp(-dt * 3.2);
    const q = this.q; if (!q) return; if (this.don < 0.5 || !this.hf) this.hf = [[...q.f1], [...q.f2]]; // adımının ortasında kalakalır
  }
  sil() { this.q = null; this.scarf.init = this.braid.init = false; this.kar = null; this.sifir(); }
}
const kem = (a, b, r0, r1, z = 0, m = 0, c0 = 0, c1 = 0) => [a[0], a[1], b[0], b[1], r0, r1, z, z, m, c0, c1];
// Bütün iskelet, yüzü sağa bakarken. Sonda yönüne çevrilir
export function nefsBeden(G, e, T, o = {}) {
  const q = G.q, b = G.bz, kb = o.hal ? 0 : G.kb || 0, bu = G.bu || 0, t = G.tt || 0, don = G.don || 0, hl = G.hl || 0, uz = Math.max(0, hl), ort = ez(-hl), av = G.av || 0, om = G.omz || 0, dort = (G.dort || 0) * kb, K = [], C = (...a) => K.push(kem(...a)), nef = Math.sin(T * 1.25) * 0.5;
  const lean = q.lean + b.lean, L = Math.sin(lean), Cc = Math.cos(lean), f1 = G.hf && don > 0.3 ? G.hf[0] : q.f1, f2 = G.hf && don > 0.3 ? G.hf[1] : q.f2, buk = Math.max(0, 15.5 + q.hip) * kb * 0.5, ay = G.ay, wa = (G.taklit || 0) * (ay ? 1 : 0);
  const cok = (G.cokus || 0) * 8 + wa * Math.max(0, 15 + (ay?.hip ?? -15)) * 1.5, hy = lerp(q.hip + b.dy, -24 - 1.5 * bu + Math.sin(G.ph * 2 * TAU) * 0.9 * clamp(Math.abs(G.evx || 0) / 60, 0, 1) + buk, kb) + cok + dort * 8 + 2.5 * uz * kb, ox = (q.ox || 0) - 10 * kb - 2 * dort, H = [ox, hy];
  // omurga: kızınki dik, onunki yay. Ava kalkınca baş, sonra omuz yükselir
  const dk = (0.34 * om - 0.42 * ort + 0.16 * dort) , cd = Math.cos(-dk), sd = Math.sin(-dk), yay = (x, y) => [H[0] + x * cd - y * sd, H[1] + x * sd + y * cd], dik = (u) => [H[0] + L * 10.5 * u, H[1] - Cc * 10.5 * u], n1 = nef * 0.35;
  const S = [[0, 0, 0], [1.4, -4.9 - n1, 0.26], [4.9, -8.9 - n1, 0.52], [9.4, -10.3 - n1, 0.78], [13.2, -8.8, 1]].map(([x, y, u]) => kar2(dik(u), yay(x, y), kb)), R0 = [[2.7, 2.3], [2.9, 2.6], [3.1 + b.ch * 0.25, 3], [2.8, 2.9], [2, 2.1]].map(([a, c]) => lerp(a, c, kb));
  for (let i = 0; i < 4; i++) C(S[i], S[i + 1], R0[i], R0[i + 1]);
  if (kb > 0.15) { for (const u of [0.9, 1.6, 2.3, 3, 3.6]) { const i = u | 0, A = S[i], B = S[i + 1], [x, y] = kar2(A, B, u - i), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = (B[1] - A[1]) / l, ny = -(B[0] - A[0]) / l, r = lerp(R0[i], R0[i + 1], u - i) - 0.35; C([x + nx * r, y + ny * r], [x + nx * (r + 0.25 * kb), y + ny * (r + 0.25 * kb)], 0.95 * kb, 0.9 * kb, 0.3); } const k0 = S[3]; C([k0[0] - 3.2, k0[1] - 0.6], [k0[0] - 4.2, k0[1] - 1.9], 1.9, 1.25, 1.6); } // omurlar ve kürek kemiği kumaşın altında
  // boyun ve baş
  const nb = S[4], by = [nb[0] + L * 1.6 + 0.2, nb[1] - 1], bA = [[3.6, 2], [5, 6.2], [5, 10.6]], bV = [[3.8, -0.9], [7, -2.6], [8, -3.4]], yb = (i) => [nb[0] + lerp(bA[i][0], bV[i][0], av), nb[1] + lerp(bA[i][1], bV[i][1], av)], n2 = kar2(kar2(nb, by, 0.6), yb(0), kb), n3 = kar2(by, yb(1), kb), hp = kar2(by, yb(2), kb); C(nb, n2, 1.9, 1.5, -0.1); C(n2, n3, 1.5, 1.25, -0.1); C(n3, hp, 1.25, 1.15, -0.1);
  const ba = lerp((q.head + b.hd + lean * 0.45) * 1, lerp(1.2, 0.12, av) + 0.05 * nef - 0.35 * ort, kb) + 0.45 * (G.egri || 0) + wa * ((ay?.head || 0) * 0.9), ca = Math.cos(ba), sa = Math.sin(ba), B = (x, y) => [hp[0] + x * ca - y * sa, hp[1] + x * sa + y * ca];
  C(B(0.4, -5.2), B(1.3, -1.9), 3.9, 2.35); C(B(-1.5, -5.9), B(-2.6, -1.3), 4.15, 2.5, -0.6);
  if (o.yz > 0.02) { C(B(3.9, -5.1), B(4.9, -3.9), 0.55, 0.62 * o.yz, 1.4); C(B(3.5, -2), B(4, -2), 0.8, 0.55, 1.2); }
  // ıslak saç: perçem aşağı sarkar, örgü çözülmeye başlamıştır
  if (!o.hal) for (const [x, y, l, z] of [[2.7, -7.2, 8, 2.7], [1.1, -8.3, 9.6, 2.9]]) { const a = B(x, y), s2 = Math.sin(t * 1.5 + x) * 0.5 - Math.abs(G.evx || 0) * 0.012, m = [a[0] + 1.3 * ca + s2 * 0.4, a[1] + l * 0.48], w = clamp(kb + 0.25, 0, 1); C(a, m, 0.95, 0.68, z); C(m, [m[0] - 0.4 + s2, m[1] + l * 0.55 * w], 0.68, 0.15, z, 0, 0, 0.35); }
  const or = G.braid.p, yon = Math.sign(G.face) || 1; let p0 = B(-4.5, -2.9); for (let i = 0; i < 4; i++) { const dx = (or[i + 1].x - or[i].x) * yon, dy = or[i + 1].y - or[i].y, n = [p0[0] + lerp(dx, dx * 0.35, kb) * 1.1 + (i % 2 ? 0.55 : -0.55), p0[1] + lerp(dy, 3.4, kb * 0.75) * 1.1]; C(p0, n, 1.75 - 0.2 * i, 1.35 - 0.2 * i, -2.5, 0, 0, i === 3 ? 0.3 : 0); p0 = n; } if (kb > 0.1) C(p0, [p0[0] - 0.3, p0[1] + 4.5 * kb], 0.6, 0.14, -2.5, 0, 0, 0.4);
  // kollar: dik dururken onunki kadar, bükülünce yere değecek kadar uzun
  const l1 = lerp(6.8, 12.6 + bu, kb), l2 = lerp(6.8, 13.6 + 1.5 * bu, kb), sh = [kar2([S[4][0] - 0.2, S[4][1] + 1.7 - b.sh], [S[3][0] + 1.6, S[3][1] + 2], kb), kar2([S[4][0] - 0.2, S[4][1] + 1.7 - b.sh], [S[3][0] + 2.6, S[3][1] + 2.2], kb)], el = [], yere = -6.2 + Math.max(0, cok * 0.2), hz = clamp(Math.abs(G.evx || 0) / 100, 0, 1);
  const kol = (i) => {
    const s = sh[i], h = i ? q.h2 : q.h1, sw = Math.sin(G.ph * TAU + (i ? Math.PI : 0)), sal = Math.sin(t * 0.9 + i * 2) * 0.5; let g = [s[0] + (i ? -2.5 : 4.5) + sal + sw * 7 * hz, Math.max(s[1] + 10, yere - Math.max(0, sw) * 2.5 * hz)], a = (i ? 1.75 : 1.4) + sw * 0.3 * hz;
    const uzan = i ? [s[0] + 15, s[1] + 10 + Math.sin(t * 4.3) * 0.6] : [s[0] + 22, s[1] + 1.5 + Math.sin(t * 5.1) * 0.7]; g = kar2(g, uzan, uz); a = lerp(a, i ? 0.55 : 0.05, uz); // uzanır
    if (ort) { const f = B(i ? 4.5 : 6, i ? -1.5 : -6); g = kar2(g, f, ort); a = lerp(a, -1.5, ort); } // yüzünü elleriyle örter
    if (dort) { const u = (G.ph + (i ? 0.5 : 0)) % 1, x = u < 0.55 ? lerp(20, 4, u / 0.55) : lerp(4, 20, (u - 0.55) / 0.45), y = u < 0.55 ? -3.2 : -3.2 - Math.sin((u - 0.55) / 0.45 * Math.PI) * 7; g = kar2(g, [s[0] + x - 4, y], dort); a = lerp(a, 0.9, dort); } // ellerini yere basar
    let w = kar2([h[0] + ox, h[1]], g, kb); if (wa && ay) { const k = i ? ay.h2 : ay.h1; w = kar2(w, [s[0] + k[0] * 1.9, s[1] + (k[1] + 24) * 1.9], wa * 0.6 * clamp((-k[1] - 15.5) / 5, 0, 1)); } // onun yaptığını geriden, çarpık yineler
    if (G.cokus) w = kar2(w, [s[0] + (i ? 5 : 11), -3], G.cokus); if (!i && G.avuc > 0) { w = kar2(w, [G.ah[0] + ox, G.ah[1]], G.avuc); a = lerp(a, -0.1, G.avuc); }
    const z = i ? -3 : 3, [mx, my, ex, ey] = eklem(s[0], s[1], w[0], w[1], l1, l2, kb > 0.3 && !dort ? (i ? 1 : 1) : 1), M = [mx, my], E = [ex, ey]; C(s, M, 1.5, 0.98, z); if (kb > 0.2) C(M, M, 1.16, 1.16, z + 0.2); C(M, E, lerp(1.12, 1.25, kb), 0.68, z); el.push(E);
    const af = Math.atan2(ey - my, ex - mx), an = lerp(af, a, kb * (1 - 0.3 * uz)), c = Math.cos(an), n = Math.sin(an), P = (x, y) => [ex + x * c - y * n, ey + x * n + y * c], bo = lerp(0.52, 1, Math.max(kb, 0.25 * (o.hal ? 0 : 1))); C(E, P(2.2 * bo, 0), 0.85, 1.08, z + 0.2); if (i && o.kisa) return;
    for (let j = 0; j < 4; j++) { const y = (j - 1.5) * 0.7, l = [3, 3.8, 3.6, 2.7][j] * bo, m = P(2.3 * bo + l, y * (1.5 + uz * 0.9)); if (i && !uz && kb < 0.4) { C(P(2.2 * bo, y), m, 0.5, 0.25, z + 0.3); continue; } const k = an + (0.3 + j * 0.09 + 0.18 * Math.sin(t * 1.7 + j + i)) * (1 - 0.5 * uz); C(P(2.2 * bo, y), m, 0.5, 0.4, z + 0.3); C(m, [m[0] + Math.cos(k) * l, m[1] + Math.sin(k) * l], 0.4, 0.14, z + 0.4); }
  };
  kol(1);
  const bL = lerp(7.45, 13 + bu * 0.8, kb), ay2 = [], bac = (f, z, on) => { const fx = f[0] * lerp(1, 1.7, kb) + ox + (on ? 1.5 : -1.5) * kb, fy = Math.min(0, f[1] * lerp(1, 1.5, kb)), [mx, my, ex, ey] = eklem(H[0], H[1] + 1, fx, fy - 1.3, bL, bL, -1), a = (f[2] || 0), u = lerp(1, on ? 0.95 : 0.5, kb); C([H[0], H[1] + 1], [mx, my], 2, lerp(1.45, 1.2, kb), z); C([mx, my], [ex, ey], lerp(1.45, 1.22, kb), 0.85, z); C([ex, ey], [ex + 2.9 * u * Math.cos(a), ey + 0.4 + 2.9 * u * Math.sin(a)], 1.2, 0.85, z); if (kb > 0.3) C([ex + 2.6 * u, ey + 0.5], [ex + 4.9 * u, ey + 0.8], 0.55, 0.28, z + 0.3); ay2.push([ex + 1, ey]); }; // ayakları içe döner
  bac(f2, -1.6, 0); bac(f1, 1.6, 1); kol(0);
  // atkı: onunki, ıslak ve ağır
  const at = G.scarf.p, sc = o.atki ?? 1; if (sc) { C([nb[0] - 1.5, nb[1] + 0.5], [nb[0] + 1.5, nb[1] + 0.9], 2.05, 2.05, 0.9, 1); let p = [nb[0] - 1.6, nb[1] + 1]; for (const [i, j, r0, r1] of [[0, 2, 1.7, 1.8], [2, 4, 1.8, 1.55], [4, 7, 1.55, 0.7]]) { const dx = (at[j].x - at[i].x) * yon, dy = at[j].y - at[i].y, a = kb * 0.55, n = [p[0] + lerp(dx, dx * 0.5 - 0.4, a), p[1] + lerp(dy, (j - i) * 3.1, a)]; n[1] = Math.min(n[1], 0.5); C(p, n, r0, r1, -2.8, 1, 0, j === 7 ? 0.4 : 0.05); p = n; } }
  if (o.tas) { const g = el[1] || H; C([g[0] + 1, g[1] + 2], [g[0] + 3, g[1] + 2.6], 5.2, 4.6, 1); }
  const sp = Math.min(3.6, Math.abs(f1[0] - f2[0]) * 0.21), hx = (f1[0] + f2[0]) * 0.22 + G.sk * 0.8, be = kar2([H[0] + L * 2, H[1] - 3.2], [H[0] + 0.8, H[1] - 2.6], kb), al = [H[0] + hx + 1.4 * kb, Math.min(-1, H[1] + lerp(8.2, 13, kb))];
  const cy = Math.cos(G.yaw), xx = clamp(Math.abs(cy) / 0.9, 0.25, 1) * (Math.sign(cy) || 1); for (const k of K) { k[0] *= xx; k[2] *= xx; if (e.g !== false) { k[1] = Math.min(k[1], -k[4] * 0.6); k[3] = Math.min(k[3], -k[5] * 0.6); } } be[0] *= xx; al[0] *= xx; const yu = B(3.1, -4.2);
  return { K, etek: [be[0], be[1], al[0], al[1], 2.6, lerp(5.6, 5.9, kb) + sp, 1.4 + (o.tohum || 0)], yuz: [yu[0] * xx, yu[1], 2.8], yum: 0.85, kat: o.hal ? 0 : clamp(0.25 + kb, 0, 1), ayak: ay2.map((a) => [a[0] * xx, a[1]]), dam: [[p0[0] * xx, p0[1]], ...el.map((a) => [a[0] * xx, a[1] + 4]), [al[0] * xx, al[1]]] };
}
const KUT = [-62, -80, 62, 44]; // görünen kutu: 124 birim
// Beden saniyede en çok 30 kez pişer, her karede basılır. Pişen son kareler aynı zamanda geçmişidir:
// kaçanın peşinde büyürken az önceki kendileri, oldukları yerden, gittikçe solarak arkasından gelir
const ADIM = 1 / 31, HAL = 16, W = KUT[2] - KUT[0];
function pisir(G, e, k, T, o) {
  const K = (G.kar ||= { q: [], i: -1 }), son = K.q[K.i]; if (son && T >= son.T && T - son.T < ADIM && !o.yeni) return son;
  const y = G.yog || 0, hz = clamp(Math.abs(G.evx || 0) / 110, 0, 1), B = nefsBeden(G, e, T, o), ilk = !son || T < son.T || T - son.T > 0.5 || Math.abs(e.x - son.x) > 30 * k, kay = ilk ? [0, 0] : [(e.x - son.x) / k, (e.y - son.y) / k], sak = Math.max(0, -(G.hl || 0)), n = Math.round(clamp(W * k * (o.px || 2), 200, k > 2 ? 370 : 460)); // boy değişince kaymasın: fark dünya biriminden alınır
  const cv = et(B, G, T, kay, KUT, n, { renk: o.renk, isik: o.isik, coz: (o.coz ?? 0) + 0.1 - 0.07 * y + 0.2 * sak, kop: clamp(0.12 + 0.5 * hz + 0.5 * sak + (o.kop || 0), 0, 1.4), tum: o.tum, ruz: (G.ruz || 0) * 0.12 - sak * 0.1 * (Math.sign(G.face) || 1) + (o.ruz || 0), fl: o.fl || 0, hal: o.hal, duz: o.duz, kan: o.kan, isl: o.isl ?? 0.75, yon: Math.sign(G.face) || 1, dum: o.dum, ol: Math.max(1, 0.35 + 0.65 * k) });
  const tut = o.ek > 0.02 ? HAL : 1; K.i = (K.i + 1) % tut; if (ilk) for (const r of K.q) r.T = -9; const r = (K.q[K.i] ||= { c: document.createElement('canvas') }); if (r.c.width !== n) r.c.width = r.c.height = n; const g = r.c.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(cv, 0, 0, n, n, 0, 0, n, n); Object.assign(r, { T, x: e.x, y: e.y, k, ayak: B.ayak, dam: B.dam, n }); return r;
}
// e: { x, y }, k: boy, o: { al, yz, coz, cok, ek, isik, renk, px, hal, duz, isl, kan, bos }
export function golgeBeden(c, G, e, k, T, o = {}) {
  if (!G.q) return; if (!etVar()) return eski(c, G, e, k, o);
  const cok = o.cok || 0, r = pisir(G, e, k, T, o), g0 = c.globalAlpha * (o.al ?? 1); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  if (o.ek > 0.02) for (let i = k > 2 ? 1 : 2; i > 0; i--) { const t0 = T - 0.19 * i * k ** 0.15, w = clamp(o.ek * 1.6 - (i - 1) * 0.5, 0, 1); let u = null, v = null; for (const q of G.kar.q) { if (q.T <= t0 && (!u || q.T > u.T)) u = q; if (q.T > t0 && (!v || q.T < v.T)) v = q; } if (!u || u.T < 0 || w < 0.02 || t0 - u.T > 0.2) continue; const f = v ? clamp((t0 - u.T) / Math.max(1e-3, v.T - u.T), 0, 1) : 0, x = lerp(u.x, v ? v.x : u.x, f), y = lerp(u.y, v ? v.y : u.y, f), ayr = clamp(Math.abs(x - e.x) / (17 * i * k) - 0.35, 0, 1); if (ayr < 0.02) continue; const kk = u.k * (1 + 0.05 * i); c.globalAlpha = g0 * w * ayr * [0, 0.5, 0.25][i]; c.drawImage(u.c, x + KUT[0] * kk, y + KUT[1] * kk, W * kk, W * kk); }
  if (!o.hal) { // ışığı yutar: çevresi kararır, ayağının altı isle dolar
    if (!o.duz && !o.halesiz && G.dog > 0.1) { c.globalAlpha = g0 * G.dog * (0.2 + 0.16 * (G.bu || 0)); const R = 42 * k, g = c.createRadialGradient(e.x, e.y - 17 * k, 3 * k, e.x, e.y - 17 * k, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.5, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(e.x - R, e.y - 17 * k - R, R * 2, R * 2); }
    c.fillStyle = '#000'; if (!o.bos) for (const a of r.ayak) { const u = clamp(1 + (a[1] + 1.5) / 7, 0, 1); if (u < 0.02) continue; c.globalAlpha = g0 * 0.75 * u; c.beginPath(); c.ellipse(e.x + (a[0] + 1.2) * k, e.y + 1.1, (4.2 + 2.4 * (1 - u)) * k, 1.1 * k, 0, 0, TAU); c.fill(); }
  }
  c.globalAlpha = g0; c.translate(e.x, e.y); if (G.dog < 0.999 && !o.hal) { const u = ez(G.dog), y2 = Math.sign(G.face) || 1; c.rotate(-y2 * 1.5 * (1 - u)); c.scale(lerp(0.13, 1, u), lerp(1.5, 1, u)); } // yerde uzun bir gölgeyken soyulup ayağa kalkar
  c.scale(k * (1 + cok * 0.5), k * (1 - 0.94 * cok)); c.drawImage(r.c, KUT[0], KUT[1], W, W); c.restore();
}
function eski(c, G, e, k, o) { // WebGL yoksa: kızın çizimi, kararmış
  c.save(); c.globalAlpha *= (o.al ?? 1) * 0.94; c.translate(e.x, e.y); c.scale(k, k * (1 - 0.94 * (o.cok || 0))); c.translate(-e.x, -e.y); G.draw(c, { p: { x: e.x, y: e.y, low: e.low, state: 'free' }, dead: 0 }, o.hal ? 'rgba(214,226,240,.8)' : '#020203', o.hal ? '#dfe6ee' : '#1c0406'); c.restore();
}

// ── Oyundaki yerleri: yankı, peşindeki, karşısındaki, uzaktaki
const yuru = (G, e, dt, T, o) => { if (!e) { if (G.q) G.sil(); return; } G.evx = e.vx; G.yuru(e, dt, T, o); };
// İki avuç ortada buluşur: kız elini kaldırır, karşısındaki de aynı anda
function avucAvuca(R, n, u, yz) {
  const p = R.s.p, g = R.girl, m = Math.abs(n.x - p.x) / 2, y = -23.5; R.nefsG.ah = [m + 1.2, y]; if (!g.q) return; const bir = ez((yz - 1.05) / 0.45);
  g.q.h1 = [lerp(g.q.h1[0], lerp(m, 4, bir), u), lerp(g.q.h1[1], lerp(y, -19, bir), u)]; g.q.head = lerp(g.q.head, -0.04 + 0.1 * bir, u); g.q.lean = lerp(g.q.lean, 0.03, u);
}
// Katran: elinden, saçından, eteğinden süzülür; yere değince gölgeye karışır
function damla(R, G, e, k, dt, ne) { const r = G.kar?.q[G.kar.i]; if (!r?.dam || G.dog < 0.6 || Math.random() > dt * ne) return; const d = r.dam[Math.random() * r.dam.length | 0], x = e.x + d[0] * k, y = e.y + d[1] * k, D = (R.dml ||= []); if (D.length < 26 && y < e.y - 2) D.push({ x: x + (Math.random() - 0.5) * 2, y, v: 0, r: (0.45 + Math.random() * 0.5) * Math.sqrt(k), t: -0.35, yer: e.y }); }
function damlaAdim(R, dt) { const D = R.dml; if (!D) return; for (const q of D) { q.t += dt; if (q.t < 0 || q.k) continue; q.v += 420 * dt; q.y += q.v * dt; if (q.y >= q.yer) { q.y = q.yer; q.k = 1; q.t = 0; } } R.dml = D.filter((q) => !(q.k && q.t > 1.1)); }
function damlaCiz(R, c) { const D = R.dml; if (!D?.length) return; c.save(); c.fillStyle = '#050405'; for (const q of D) { if (q.k) { const u = q.t / 1.1; c.globalAlpha = 0.85 * (1 - u); c.beginPath(); c.ellipse(q.x, q.y + 0.5, q.r * (2.2 + 4 * u), 0.7, 0, 0, TAU); c.fill(); } else { const l = q.t < 0 ? (q.t + 0.35) * 7 : Math.min(5, 1.6 + q.v * 0.02); c.globalAlpha = 1; c.beginPath(); c.moveTo(q.x, q.y - l); c.quadraticCurveTo(q.x + q.r * 1.1, q.y, q.x, q.y + q.r); c.quadraticCurveTo(q.x - q.r * 1.1, q.y, q.x, q.y - l); c.fill(); } } c.restore(); }
// Ayakları ince bir karaltıyla hep kıza bağlıdır: onun gölgesinden başka bir şey değildir
function bagCiz(R, c, x, T, a) {
  const p = R.s.p, pts = R.L.pts, d = p.x - x, n = Math.ceil(Math.abs(d) / 7); if (a < 0.02 || Math.abs(d) > 560 || n < 2 || !p.ground) return; c.save(); c.globalAlpha = a; c.fillStyle = '#040304';
  let on = groundY(pts, x), A = [], B = []; const bas = () => { if (A.length > 1) { c.beginPath(); A.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); B.reverse().forEach((q) => c.lineTo(...q)); c.fill(); } A = []; B = []; };
  for (let i = 0; i <= n; i++) { const u = i / n, X = x + d * u, y = groundY(pts, X); if (Math.abs(y - on) > 9) bas(); on = y; const w = (0.55 + 1.9 * (1 - u) ** 2 + 0.5 * u ** 6) * (1 + 0.35 * Math.sin(X * 0.13 + T * 1.7) * Math.sin(X * 0.051 - T)); A.push([X, y + 0.5 - w]); B.push([X, y + 1.2 + w * 0.4]); } bas(); c.restore();
}
export function nefisAdim(R, dt, T, y, g, n) {
  const s = R.s, p = s.p, gq = R.girl.q; yuru(R.echoG, y, dt, T, {}); damlaAdim(R, dt);
  const H = (R.gecmis ||= []); if (gq) H.push({ T, h1: [...gq.h1], h2: [...gq.h2], head: gq.head, hip: gq.hip }); while (H.length && (T - H[0].T > 0.3 || H[0].T > T)) H.shift(); const ay = H[0]; // onun yaptığını 0,3 sn geriden yineler
  if (g) { const d = Math.hypot(g.x - p.x, g.y - p.y), yk = clamp(1.25 - d / 110, 0, 1); yuru(R.shadeG, g, dt, T, { kb: g.n ? 0.35 : 0.62 + 0.3 * yk, av: d < 170 ? 1 : 0.35, bu: 0.3 * yk, hl: s.dead || g.s === 'mantle' ? 0 : yk * 0.9 }); R.shadeG.yk = yk; damla(R, R.shadeG, g, 1, dt, 3); } else yuru(R.shadeG, null);
  if (n) {
    const G = R.nefsG, d = Math.abs(n.x - p.x), son = n.z?.son, yz = n.yuz || 0, bu = clamp((n.big - 1) / 0.75, 0, 1), dur = Math.abs(n.vx) < 20, ust = !son && n.seen && !dur; G.ay = ay; let hl;
    G.yakin = son ? (n.kos ? 0 : ez(1 - (d - 42) / 125)) : 0;
    if (son) hl = n.kos ? 0.9 * clamp(1.6 - d / 130, 0.3, 1) : 0; else hl = n.seen ? (ust ? -1 : 0) : Math.max(n.el || 0, clamp(1.3 - d / 150, 0, 0.8) * (dur ? 0.4 : 1));
    G.avuc = yz ? ez((yz - 0.15) / 0.55) : 0; if (yz) avucAvuca(R, n, G.avuc, yz); // dibine varınca artık yalnız bir aynadır
    if (!G.q) G.dog = 0; const kalk = G.dog > 0 || !son || d < 222 ? 1 : 0;
    yuru(G, n, dt, T, { bu: son && !n.kos ? 0 : bu, hl, kb: son && !n.kos ? 1 - G.yakin : ust ? 0.7 : 0.86 + 0.14 * bu, av: son ? (n.kos ? 1 : 0) : n.seen ? 0 : 1, don: (son ? !n.kos && !yz : n.seen && dur) ? 1 : 0, taklit: !yz && (son ? !n.kos : n.seen && dur) ? 1 : 0, egri: son ? 0.5 * (1 - G.yakin) : n.eg || 0, dog: kalk }); if (G.dog < 1) G.cokus = Math.sin(Math.PI * G.dog) * 0.8; else G.cokus = 0;
    G.ek = lerp(G.ek || 0, n.yuz || ust ? 0 : clamp((bu - 0.1) * 1.8, 0, 1), 1 - Math.exp(-dt * 2.4)); damla(R, G, n, n.big, dt, yz ? 0 : 5 * (1 - G.yakin) + 3 * bu);
  } else { yuru(R.nefsG, null); R.nefsG.ek = 0; }
  { // uzakta duran: önce yalnız yerde bir gölge ve iki eldir, sonra emekler, sonra ayağa kalkar. Yaklaşınca çözülür, bir daha orada değildir
    const q = !s.pro && !s.belly && R.L.izler.find((o) => Math.abs(o.x - p.x) < 620), G = R.izG; if (q !== R.iz) { R.iz = q; R.izk = 0; G.sil(); }
    if (q) { const sira = R.L.izler.indexOf(q) / Math.max(1, R.L.izler.length - 1), ev = (R.izev = sira < 0.3 ? 0 : sira < 0.65 ? 1 : 2); q.gone ||= Math.abs(q.x - p.x) < q.near; R.izk = lerp(R.izk, q.gone || s.past ? 0 : 1, 1 - Math.exp(-dt * (q.gone ? 1.5 : 1.1))); G.ay = ay; if (!G.q && !ev) G.dog = 0;
      yuru(G, { x: q.x, y: q.y, vx: 0, vy: 0, f: Math.sign(p.x - q.x) || 1, g: true, s: 'free', low: false, kn: 0 }, dt, T, { bu: 0.1, kb: 1, don: 0.7, taklit: ev === 2 ? 1 : 0, av: ev === 1 ? 0.7 : 0, egri: 0.4 * clamp(1.5 - Math.abs(q.x - p.x) / 300, 0, 1), dog: ev ? 1 : 0 }); G.cokus = ev === 1 ? 1 : 0; if (ev && !q.gone) damla(R, G, q, 1, dt, 2); }
  }
}
const rk = (r, k = 1) => r.map((v) => (v / 255) * k);
export function nefisCiz(R, c, T, past, isik, sun) {
  const s = R.s, B = R.bel || {}, px = R.view().s, renk = rk(sun, past ? 0.95 : 0.85), ort = { px, renk, isik };
  const Y = B.yanki; if (Y?.o && R.echoG.q && !past) { const e = Y.o, k = ez(Y.a); golgeBeden(c, R.echoG, e, 1, T, { ...ort, renk: rk(sun.map((v) => lerp(v, 255, 0.55)), 1), al: k, hal: 1, coz: 0.9 * (1 - k), atki: 0, kisa: 1, kop: 0.35 }); if (e.n) { c.save(); c.globalAlpha = 0.5 * k; c.strokeStyle = `rgb(${sun.map((v) => lerp(v, 255, 0.5) | 0)})`; c.lineWidth = 0.8; c.beginPath(); c.ellipse(e.x + 8 * (e.f || 1), e.y - 15, 6, 5.4, 0, 0, TAU); c.stroke(); c.restore(); } }
  const S = B.golge; if (S?.o && R.shadeG.q) { const G = R.shadeG; bagCiz(R, c, S.o.x, T, 0.55 * ez(S.a)); golgeBeden(c, G, S.o, 1, T, { ...ort, al: Math.min(1, S.a * 2.2), coz: 2.2 * (1 - S.a), kop: 0.2 + (1 - S.a), ek: 0, tas: S.o.n }); }
  if (R.iz && R.izG.q && R.izk > 0.01 && !past) { const a = R.izk, git = R.iz.gone, q = R.iz, f = Math.sign(s.p.x - q.x) || 1; golgeBeden(c, R.izG, { x: q.x, y: q.y }, 1.05, T, { ...ort, al: Math.min(1, a * 2.6) * (R.izev ? 1 : 0.8), coz: 2.2 * (1 - a), kop: git ? 1.2 : 0.1 });
    if (!R.izev) { const u = ez((a - 0.25) / 0.6), L = u < 0.02 ? [] : [[3, 1], [-9, 0.6]].map(([dx, k], i) => { const w = Math.sin(T * 0.8 + i * 2) * 1.5; return { b: [q.x + dx * f, q.y + 2], x: q.x + (dx + 9 + w) * f, y: q.y - 1.5 - 16 * k * u * (0.7 + 0.3 * Math.sin(T * 0.55 + i * 1.9)), a: f > 0 ? 0.9 - 1.5 * Math.sin(T * 0.55 + i * 1.9) * 0.4 : Math.PI - 0.9 + 0.6 * Math.sin(T * 0.55 + i * 1.9), kv: 0.5, on: 0, u }; }); if (L.length) { c.save(); acikta(c, s, q.x, 60); R.kollar?.(R, c, L, T, 0); c.restore(); } } }
  const N = B.nefs; if (N?.o && R.nefsG.q && !(s.whole && N.o.z?.son)) { const n = N.o, G = R.nefsG, ol = s.dead && s.cause === 'shade' ? ez(s.dead / 0.45) : 0, yk = G.yakin || 0, bir = ez(((n.yuz || 0) - 1.05) / 0.42), yz = ez(((n.yuz || 0) - 0.3) / 0.4), or = (n.x + s.p.x) / 2, oy = n.y - 23.5;
    bagCiz(R, c, n.x, T, 0.85 * ez(N.a) * (1 - ol)); damlaCiz(R, c);
    if (G.avuc > 0) { const k = ez((n.yuz - 0.5) / 0.5), r = 16 + 46 * k + 60 * bir, g = c.createRadialGradient(or, oy, 0, or, oy, r), q = sun.map((v) => lerp(v, 255, 0.6) | 0).join(); g.addColorStop(0, `rgba(${q},${0.55 * k * (1 - 0.6 * bir)})`); g.addColorStop(0.4, `rgba(${q},${0.16 * k * (1 - bir)})`); g.addColorStop(1, `rgba(${q},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(or - r, oy - r, r * 2, r * 2); c.restore(); } // avuçların arasında küçük bir ışık
    c.save(); acikta(c, s, n.x, 90 * n.big); golgeBeden(c, G, n, n.big, T, { ...ort, yeni: bir > 0, al: Math.min(1, N.a * 2.4) * (1 - ol) * (1 - bir * bir), coz: 2.2 * (1 - N.a) + 1.7 * bir, kop: 1 - N.a + bir, tum: bir, ruz: -bir * 1.6, ek: G.ek, cok: ol, fl: yz, yz, kan: yk }); c.restore(); } else damlaCiz(R, c);
}
