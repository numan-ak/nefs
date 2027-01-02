// Dört ayaklılar: kemikten başlayan, kasla dolan, yere gerçekten basan bedenler. +x yönüne bakar, yer y = 0, z bakana doğru.
import { Et, etCiz } from './beden3.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const hash = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, ara = (a, b, t, x = 0, y = 0, z = 0) => [lerp(a[0], b[0], t) + x, lerp(a[1], b[1], t) + y, lerp(a[2] || 0, b[2] || 0, t) + z];
// Düzensiz ama sürekli salınım: aynı döngü iki kez görülmez
const sal = (t, k = 0) => (Math.sin(t + k) + Math.sin(t * 1.618 + k * 2.3) * 0.7 + Math.sin(t * 0.414 + k * 5.1) * 0.9) / 2.6;

// hip/wi: sağrı ve omuz yüksekliği, len: ikisi arası, gogus: göğüs derinliği, bel: karın, boyun: [uzunluk, açı], kav: boynun sarkması
// oran: [uyluk, baldır, ayak tarağı, pazı, ön kol, el tarağı] yüksekliğe göre; tuy: [gövde, sırt, boyun, bacak]
export const TUR = {
  aslan: { hip: 60, wi: 65, len: 70, gogus: 30, bel: 21, but: 13, omuz: 12.5, kemik: 4.2, pati: 6.4, boyun: [28, -0.34], kav: -1, bk: [13.5, 10.5], bas: 'kedi', bb: 1.08, yele: 1, kuyruk: 'puskul', kl: 7.6, en: 7.2, oran: [0.365, 0.375, 0.24, 0.32, 0.37, 0.13], tuy: [0.9, 1.1, 1.6, 0.5] },
  sirtlan: { hip: 50, wi: 64, len: 54, gogus: 27, bel: 18, but: 10, omuz: 11, kemik: 3.2, pati: 5, boyun: [32, -0.36], kav: 2, bk: [13, 8.6], bas: 'kopek', bb: 0.94, kuyruk: 'sirtlan', kl: 3.7, en: 6, oran: [0.36, 0.385, 0.27, 0.31, 0.39, 0.15], tuy: [3, 7.5, 4.5, 1.1] },
  at: { hip: 73, wi: 74, len: 62, gogus: 29, bel: 24, but: 13, omuz: 11, kemik: 3, pati: 4, boyun: [40, -0.84], kav: -3, bk: [13, 7], bas: 'at', bb: 1.02, kuyruk: 'at', kl: 7, en: 6.4, oran: [0.28, 0.33, 0.31, 0.21, 0.33, 0.27], tuy: [0.5, 0.6, 0.6, 0.4], ot: 1 },
  deve: { hip: 80, wi: 84, len: 62, gogus: 33, bel: 23, but: 11, omuz: 10.4, kemik: 3.1, pati: 6.4, boyun: [55, -0.62], kav: 13, bk: [11, 5.6], bas: 'deve', bb: 0.98, kuyruk: 'kisa', kl: 4.2, en: 6.6, oran: [0.28, 0.33, 0.3, 0.21, 0.335, 0.27], tuy: [2.4, 3.4, 4.5, 0.7], ot: 1, horguc: 1 },
  koyun: { hip: 37, wi: 37, len: 35, gogus: 21, bel: 19, but: 8, omuz: 7.4, kemik: 1.9, pati: 2.6, boyun: [15, -0.52], kav: 0, bk: [8, 5.6], bas: 'koyun', bb: 0.66, kuyruk: 'kisa', kl: 2.4, en: 4.4, oran: [0.28, 0.33, 0.31, 0.22, 0.33, 0.25], tuy: [5.5, 5.5, 4.5, 0.5], ot: 1, yun: 1 },
  keci: { hip: 40, wi: 40, len: 36, gogus: 19, bel: 17, but: 7.4, omuz: 6.6, kemik: 1.9, pati: 2.7, boyun: [18, -0.86], kav: 0, bk: [7.4, 4.8], bas: 'keci', bb: 0.64, kuyruk: 'dik', kl: 2, en: 4, oran: [0.28, 0.33, 0.31, 0.22, 0.33, 0.25], tuy: [4, 4.5, 3.6, 0.8], ot: 1 },
};
// Dünyadaki boyları tek ölçüye bağlıdır: kız 34. Aslanın omzu başını, sırtlanınki çenesini, devenin sırtı iki katını bulur
export const BOY = { aslan: 0.72, sirtlan: 0.54, deve: 0.64, at: 0.64, koyun: 0.58, keci: 0.56 };

// İki kemik: uca yetişir, dirsek dir yönüne kırılır
function ik(a, b, l1, l2, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.1), u = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * dir;
  return [a[0] + Math.cos(u + k) * l1, a[1] + Math.sin(u + k) * l1, lerp(a[2], b[2], 0.5)];
}
const yay = (q, h, k, d, dt) => { q.v += ((h - q.x) * k - q.v * d) * dt; q.x += q.v * dt; return q.x; };

export class Hayvan {
  constructor(tur) { this.t = TUR[tur]; this.tur = tur; this.ol = BOY[tur]; this.ph = 0; this.v = 0; this.v1 = 0; this.iv = 0; this.x = null; this.kv = 0; this.ka = 0; this.T = hash(tur.length + (Hayvan.say = (Hayvan.say || 0) + 1)) * 40; this.et = new Et(); this.y1 = { x: 0, v: 0 }; this.y2 = { x: 0, v: 0 }; this.ku = { x: 0, v: 0 }; this.by = { x: 0, v: 0 }; this.kua = null; this.yw = 0; this.dik = 0; this.gal = 0; }
  // o: { v: hız (öne artı), cok: çöküp sokulma, sic: sıçrama 0..1, tir: havada burun yukarı, yat: yatma, bas: başın eğimi, yan: başın bakana dönüşü, don: gövdenin dönüşü, kulak: geriye yatıklık, cene, sar: silkeleme, kok: koklama, dt }
  adim(x, f, o) {
    const dt = o.dt, t = this.t; if (this.x === null) this.x = x; const dx = (x - this.x) * f; this.x = x; const v = o.v ?? (dt > 0 ? dx / dt : 0); if (Math.abs(dx) > 90) this.v = v;
    this.v = lerp(this.v, v, 1 - Math.exp(-dt * 9)); if (dt > 0) this.iv = lerp(this.iv, clamp((this.v - this.v1) / dt, -900, 900), 1 - Math.exp(-dt * 10)); this.v1 = this.v;
    const g = this.gal = clamp((Math.abs(this.v) - 78) / 50, 0, 1); this.S = lerp(t.hip * 1.35, t.hip * 2.9, g); this.ph += (o.v !== undefined ? v * dt : dx) / this.S / this.ol; this.o = o; this.T += dt; this.I = null;
    // baş, deri, kulak ve kuyruk gövdeden gecikir
    this.kv += ((o.bas || 0) - this.ka) * 160 * dt - this.kv * 17 * dt; this.ka += this.kv * dt; const w = this.ph * TAU, mv = clamp(Math.abs(this.v) / 14, 0, 1), sars = (g ? Math.sin(w) * 3.4 * g : Math.sin(w * 2) * 0.9) * mv;
    yay(this.y1, sars, 190, 9, dt); yay(this.y2, sars + clamp(-this.iv * 0.006, -4, 4), 90, 7, dt); yay(this.by, clamp(this.iv * 0.00022, -0.11, 0.11), 120, 15, dt); this.yw = lerp(this.yw, o.yan || 0, 1 - Math.exp(-dt * 7));
    yay(this.ku, (o.kulak ?? g * 0.55) + clamp(this.v * 0.0012, 0, 0.3) - (sal(this.T * 2.3) > 0.72 ? 0.5 : 0), 260, 20, dt);
    { const n = 8, k0 = this.kuyrukKok(), A = (this.kua ||= Array(n).fill(k0)); A[0] = lerp(A[0], k0, 1 - Math.exp(-dt * 12)); for (let i = 1; i < n; i++) A[i] += (A[i - 1] + this.kuyrukKiv(i) - A[i]) * (1 - Math.exp(-dt * lerp(17, 8, i / n))); }
  }
  kuyrukKok() { const o = this.o, g = this.gal, T = this.T, k = this.t.kuyruk, y = o.yat || 0; if (k === 'dik') return -2.3 + sal(T * 3) * 0.2; if (k === 'sirtlan' || k === 'kisa') return lerp(lerp(1.95, 2.55, g), 1.75, y) + sal(T * 1.3) * 0.14 + (o.cok || 0) * 0.1 + (this.y2?.x || 0) * 0.02; return lerp(lerp(2.02, 2.95, g), 2.5, y) + sal(T * 0.9) * 0.16 + (o.sic || 0) * 0.3 + (this.y2?.x || 0) * 0.03; }
  kuyrukKiv(i) { const g = this.gal, T = this.T, y = this.o.yat || 0; if (this.t.kuyruk === 'sirtlan' || this.t.kuyruk === 'kisa') return 0.02; if (this.t.kuyruk === 'at') return -0.05 + sal(T * 1.1, i) * 0.06; return lerp(i < 4 ? -0.1 : 0.27, i < 4 ? 0.02 : -0.07, g) + sal(T * (1.3 + g * 4) - i * 0.55) * lerp(0.11, 0.07, g) + y * (i < 3 ? 0.24 : 0.02); }
  ayak(ofW, ofG, lift) { // [x, y, yük, bilek açısı]. Basan ayak gövdeye göre tam yol kadar geriler, toprakta kaymaz
    const g = this.gal, du = lerp(0.62, 0.3, g), amp = this.S * du / 2, u0 = this.ph + lerp(ofW, ofG, ease(g)), u = u0 - Math.floor(u0), mv = clamp(Math.abs(this.v) / 12, 0, 1);
    if (u < du) { const k = u / du; return [amp * (1 - 2 * k) * mv, 0, Math.sin(Math.PI * clamp(k, 0, 1)), ease((k - 0.62) / 0.38) * 0.75 * mv]; }
    const k = (u - du) / (1 - du), e = k < 0.5 ? 2 * k * k * 0.92 : 1 - 1.84 * (1 - k) ** 2 * 0.98, h = Math.sin(Math.PI * Math.pow(k, 0.75)); return [(-amp + 2 * amp * clamp(e, 0, 1)) * mv, -h * lift * lerp(0.62, 1.35, g) * mv, 0, (0.75 * (1 - k) + Math.sin(Math.PI * Math.min(1, k * 1.25)) * 0.9 - ease((k - 0.7) / 0.3) * 0.28) * mv];
  }
  iskelet() {
    if (this.I) return this.I; const t = this.t, o = this.o, T = this.T, g = this.gal, w = this.ph * TAU, sic = o.sic || 0, yat = o.yat || 0, cok = o.cok || 0, hz = g > 0.3 ? 9 : yat > 0.5 ? 1.35 : 2, br = Math.sin(T * hz + Math.sin(T * hz * 0.5) * 0.3) * (g > 0.3 ? 0.5 : yat > 0.5 ? 1.1 : 0.75);
    const mv = clamp(Math.abs(this.v) / 14, 0, 1), flex = g * Math.cos(w - 0.35) * mv, dal = Math.sin(w * 2 - 0.9) * 0.9 * mv * (1 - g), tir = o.tir || 0, kar = (1 - mv) * (1 - yat);
    const dus = cok * 13, otur = (d, y) => lerp(y, -(d - 1.5), yat), agir = sal(T * 0.37) * 1.1 * kar, eg = this.by.x * t.len * 0.5;
    const hy = otur(t.bel + 4 + (t.horguc ? 6 : 0), -t.hip + dus * 0.72 + g * mv * -Math.cos(w - 2.5) * -3.4 - dal + agir * 0.5 - eg + tir * t.len * 0.5), wy = otur(t.gogus + (t.horguc ? -1 : 0), -t.wi + dus * (t.ot ? 1 : 1.12) + g * mv * -Math.cos(w - 0.9) * 4.2 + dal - sic * 4 + (o.egik || 0) * 15 + eg - tir * t.len * 0.5);
    const uz = 1 - flex * 0.07 + sic * 0.1, H = [-t.len / 2 * uz - 4, hy], W = [t.len / 2 * uz - 4, wy], bend = -flex * (flex > 0 ? 6.5 : 2) - sic * 2 + cok * 1.5, orta = [(H[0] + W[0]) / 2, (H[1] + W[1]) / 2 + bend + 2];
    const na = t.boyun[1] + this.ka + cok * 0.46 + g * (0.2 + Math.sin(w + 0.9) * 0.08 * mv) + dal * 0.02 + yat * (t.ot ? 0.1 : 0.62) + sic * 0.14 + br * 0.006 + (o.kok || 0) * Math.sin(T * 15) * 0.03, nb = [W[0] + 6, W[1] + 6], N = [nb[0] + Math.cos(na) * t.boyun[0], Math.min(nb[1] + Math.sin(na) * t.boyun[0] + this.y1.x * 0.16, -(8.5 - cok) * t.bb)], ha = clamp(0.16 + this.ka * 0.7 + cok * 0.02 + g * 0.06 + yat * 0.02 + sal(T * 0.6, 3) * 0.05 * kar, -1.1, 1.25) + (o.sar || 0);
    return (this.I = { w, sic, yat, cok, br, mv, flex, dal, hy0: hy, wy0: wy, uz, H, W, bend, orta, na, nb, N, ha, g });
  }
  // Başın yerel noktasını bedene taşır: önce eğim, sonra bakana dönüş
  bas(x, y, z = 0) { const { N, ha } = this.iskelet(), s = this.t.bb, a = ha + (this.t.egim || 0), yw = this.yw, X = x * s * Math.cos(yw) - z * s * Math.sin(yw), Z = x * s * Math.sin(yw) + z * s * Math.cos(yw), Y = y * s, c = Math.cos(a), n = Math.sin(a); return [N[0] + X * c - Y * n, N[1] + X * n + Y * c, Z]; }
  // Ağzın içi: tuttuğu şey buradan sarkar
  agiz(x, y, f, k = this.ol) { const q = this.bas(16, 4.6 + (this.o.cene || 0) * 3); return [x + f * k * q[0], y + k * q[1]]; }

  kur() { // iskeletin üstüne kas
    const t = this.t, o = this.o, T = this.T, I = this.iskelet(), { H, W, orta, N, nb, na, sic, yat, cok, br, mv, g, bend } = I, e = this.et.sil(), [tg, ts, tb, tl] = t.tuy, D = o.don || 0, ot = t.ot;
    e.don(D * 1.45 + 0.1 + sal(T * 0.5, 7) * 0.05 * (1 - mv), 0, 0.055); const ben = t.bas === 'kopek' ? 0.9 : 0, G = t.gogus + br * 0.5, B = t.bel + br * 0.7 + this.y1.x * 0.25, K = t.kemik, y1 = this.y1.x, y2 = this.y2.x;
    const g0 = [tg, 0, 0, -1, ben], sirt = [ts, t.bas === 'kopek' ? -0.35 : 0, 0, -1, ben * 0.4], kar = [tg * 1.25, -0.15, 0, -0.7, 0], bcU = [tl * 1.6, 0, 0, 1, ben], bc = [tl, 0, 0, 1, ben * 0.7], tar = [tl * 0.5, -0.12, 0, 1, 0];
    // ── gövde: omurga, göğüs kafesi, çekik karın
    const s1 = [H[0] - 7, H[1] + 10, 0], s2 = [H[0] + 7, H[1] + B * 0.47, 0], s3 = [orta[0], orta[1] + (G + B) * 0.25, 0], s4 = [W[0] - 13, W[1] + G * 0.44 + bend * 0.2, 0], s5 = [W[0] + 3, W[1] + G * 0.44, 0];
    e.zincir([s1, s2, s3, s4, s5], [7.4, B * 0.45, (G + B) * 0.215, G * 0.41, G * 0.36], g0);
    e.kas([W[0] - 15, W[1] + G * 0.7, 0], [W[0] + 7, W[1] + G * 0.66, 0], G * 0.285, G * 0.27, kar); e.kas([W[0] - 14, W[1] + G * 0.66, 0], [H[0] + 13, H[1] + B * 0.66 + y1 * 0.3, 0], G * 0.28, B * 0.27, kar);
    e.kas([W[0] + 9, W[1] + G * 0.46, 0], [W[0] + 11, W[1] + G * 0.6, 0], G * 0.27, G * 0.25, g0); // göğüs önü
    e.kas([H[0] + 2, H[1] + 4.5, 0], [W[0] - 12, W[1] + 4.5 + bend * 0.5, 0], 3.6, 3.6, sirt); e.kas([W[0] - 11, W[1] + 4.5, 0], [W[0] + 4, W[1] + 4, 0], 4, 4.6, sirt);
    if (!t.yun) for (let i = 0; i < 6; i++) { const u = i / 5, x = W[0] - 7 - u * 20, top = lerp(W[1] + G * 0.34, orta[1] + 8, u); e.oyuk([x, top, 11], [x - 3.5, top + G * 0.4, 9.6], 1.7, 1.5, 0.34 - u * 0.08, -0.12); } // kaburga araları
    e.oyuk([H[0] + 13, H[1] + 9, 9], [H[0] + 17, H[1] + B * 0.72, 8], 4.6, 4, 0.5, -0.25); // böğür çukuru
    if (t.horguc) { const x = orta[0] + 1, y = orta[1], sl = clamp(y2 * 0.5, -2.4, 2.4); const hm = [3, 0, 0, -1, 0]; e.zincir([[x - 9, y + 5, 0], [x - 5, y - 6, 0], [x + 1 + sl, y - 19, 0]], [11, 11, 6], hm); e.kas([x + 9, y + 5, 0], [x + 2 + sl, y - 14, 0], 11, 8, hm); e.kas([x + 1 + sl, y - 20, 0], [x + 0.5 + sl * 1.4, y - 23, 0], 5, 3, [6, -0.3, 0, 0.6, 0]); }
    if (t.yun) for (let i = 0; i < 15; i++) { const u = (i % 5) / 4, r = (i / 5) | 0; e.kas([lerp(H[0] - 5, W[0] + 8, u) + (r % 2) * 3, lerp(H[1], W[1], u) + 5 + r * 6.4 + y1 * 0.15 * r, 7 - Math.abs(r - 1) * 2], [lerp(H[0] - 5, W[0] + 8, u) + 1 + (r % 2) * 3, lerp(H[1], W[1], u) + 7 + r * 6.4, 7], 4.6 + hash(i) * 1.2, 4, [5, 0.05, 0, -0.5, 0]); }
    // ── bacaklar
    const [o1, o2, o3, o4, o5, o6] = t.oran;
    const arka = (yn, of, og, nx) => {
      const L1 = t.hip * o1, L2 = t.hip * o2, L3 = t.hip * o3, z = yn * t.en, zf = yn * t.en * 0.78, a = this.ayak(of, og, 11 * (1 - 0.55 * Math.min(1, cok))); let [fx, fy, yuk, an] = a; const h = [H[0] + 3.5, H[1] + t.hip * 0.2, z];
      let px = H[0] + 3 + fx + nx * (1 - mv), py = fy, ta = (ot ? -1.76 : -1.95) - an * 0.62; if (sic) { const q = ease(sic * 1.3); px = lerp(px, H[0] - 27 - (yn < 0 ? 6 : 0), q); py = lerp(py, Math.min(0, H[1] + t.hip * (yn < 0 ? 0.74 : 0.82)), q); ta = lerp(ta, -2.35, q); }
      ta = lerp(ta, -1.62, cok * 0.8); let F = [px, py - K * 0.9, zf], hk = [px + Math.cos(ta) * L3, py - K * 0.9 + Math.sin(ta) * L3, lerp(z, zf, 0.7)];
      if (!sic) hk[1] = Math.max(hk[1], Math.min(H[1] + t.hip * 0.44, -K * 1.4));
      if (yat) { const hk2 = ot ? [H[0] + 2, -K - 0.5, z * 1.1] : [H[0] - 3, -K - 0.5, z * 1.25], F2 = ot ? [H[0] + 2 + L3, -K * 0.8, z] : [H[0] - 3 + L3, -K * 0.9, z * 1.25]; hk = ara(hk, hk2, yat); F = ara(F, F2, yat); ta = lerp(ta, 0, yat); }
      const kn = ik(h, hk, L1, L2, -1); { const u = H[1] + t.hip * 0.3; if (kn[1] < u && !yat) { kn[0] += (u - kn[1]) * 0.35; kn[1] = u; } } if (yat) kn[1] = Math.min(kn[1], -K); kn[2] += yn * 1.2 * (1 + yat * 2); const bt = t.but, q = y1 * 0.12;
      e.kas([H[0] - 2, H[1] + 6.5, z * 0.6], [h[0] + 2, h[1] + 2, z * 0.8], bt * 0.62, bt * 0.66, g0); e.zincir([h, ara(h, kn, 0.55, 0, q), kn], [bt * 0.66, bt * 0.54, K * 1.5], bcU);
      const is = [H[0] - 8, H[1] + t.hip * 0.2, z * 0.75], dz = ara(kn, hk, 0.3, -K * 0.9); e.zincir([is, ara(is, dz, 0.5, -1.2, q), dz], [bt * 0.42, bt * 0.42, K * 0.95], bcU); // arka uyluk
      e.zincir([kn, ara(kn, hk, 0.35, -K * 0.35), hk], [K * 1.35, K * 1.25, K * 0.82], bc); const tp = [hk[0] + Math.cos(ta + Math.PI * 0.62) * K * 0.9 - K * 0.35, hk[1] - K * 0.55, hk[2]]; e.kas(ara(kn, hk, 0.42, -K * 1.3), tp, K * 0.62, K * 0.6, bc); // aşil
      e.kas(hk, ara(hk, F, 0.5), K * 0.98, K * 0.72, tar); e.kas(ara(hk, F, 0.5), F, K * 0.72, K * 0.86, tar); this.pati(e, F, ot ? (yat > 0.5 ? -1.4 * yat : an * 0.9) : an * lerp(0.9, 0, yat), yn, tar, 0.96); };
    const on = (yn, of, og, nx) => {
      const L1 = t.wi * o4, L2 = t.wi * o5, L3 = t.wi * o6, z = yn * (t.en + 0.6), zf = yn * t.en * 0.8; let [fx, fy, yuk, an] = this.ayak(of, og, 10 * (1 - 0.55 * Math.min(1, cok))); const kay = fx * 0.1, kal = -yuk * 1.3 * mv - cok * 4.4 * (ot ? 0 : 1) + (yat ? -2 * yat : 0);
      const sk = [W[0] - 3 - kay, W[1] + 3.4 + kal, z * 0.55], om = [W[0] + 8 + kay, W[1] + G * 0.62 + kal * 0.3, z]; let px = W[0] + 4.5 + fx + nx * (1 - mv), py = fy, ba = -1.52 - an * 0.9;
      if (sic) { const q = ease(sic * 1.2), al = t.len * 0.5 * (o.tir || 0); px = lerp(px, W[0] + 34 + (yn < 0 ? 4 : 0), q); py = lerp(py, Math.min(-6, W[1] + t.wi * 0.5 + Math.max(0, -al) * 1.4 + (yn < 0 ? -3 : 0)), q); ba = lerp(ba, -2.3, q); }
      let F = [px, py - K * 0.9, zf], bl = [px + Math.cos(ba) * L3, py - K * 0.9 + Math.sin(ba) * L3, zf]; if (yat) { const b2 = ot ? [om[0] + 11, -K, z] : [om[0] + 16, -K, z * 1.15], F2 = ot ? [om[0] + 11 - L3, -K * 0.8, z * 0.8] : [om[0] + 16 + L3, -K * 0.85, z * 1.1]; bl = ara(bl, b2, yat); F = ara(F, F2, yat); }
      const ds = ik(om, bl, L1, L2, 1); { const u = W[1] + G * 0.66; if (ds[1] < u && !yat) ds[1] = u; } if (yat) ds[1] = Math.min(ds[1], -K * 1.1); ds[2] += yn * 0.6; const m = t.omuz;
      e.zincir([sk, ara(sk, om, 0.5, -1), om], [m * 0.36, m * 0.5, m * 0.52], g0); e.kas(om, ds, m * 0.5, K * 1.45, bcU); e.zincir([[W[0] - 7, W[1] + G * 0.42, z * 0.9], ara([W[0] - 7, W[1] + G * 0.42, z], ds, 0.6, -0.6), ds], [m * 0.44, m * 0.38, K * 1.25], bcU);
      e.zincir([ds, ara(ds, bl, 0.3, -K * 0.16), ara(ds, bl, 0.72), bl], [K * 1.34, K * 1.3, K * 0.88, K * (ot ? 1.14 : 0.98)], bc); e.kas(bl, F, K * (ot ? 0.82 : 0.9), K * 0.84, tar); this.pati(e, F, ot ? (yat > 0.5 ? 2.9 * yat : an * 1.1) : an * lerp(0.9, 0, yat), yn, tar, 1); };
    on(-1, 0.75, 0.62, 3.4); arka(-1, 0.5, 0.12, 2.4); on(1, 0.25, 0.5, -1.4); arka(1, 0, 0, -3);
    // ── kuyruk
    { const A = this.kua, n = A.length, P = [[H[0] - 9, H[1] + 6, 0]]; for (let i = 0; i < n; i++) P.push([P[i][0] + Math.cos(A[i]) * t.kl, Math.min(-1.6, P[i][1] + Math.sin(A[i]) * t.kl), Math.sin(T * 0.7 + i * 0.3) * i * 0.5]); this.kuy = P[n];
      if (t.kuyruk === 'sirtlan') e.zincir(P, [3.4, 2.8, 2.4, 2.1, 1.9, 1.7, 1.5, 1.2, 0.8], [6, -0.4, 0, 1, 0]); else if (t.kuyruk === 'at') e.zincir(P, [3, 2.8, 3, 3.4, 3.8, 3.8, 3.2, 2.2, 1], [9, -0.3, 0, 1, 0]); else if (t.kuyruk === 'dik') e.zincir(P.slice(0, 5), [2, 1.8, 1.5, 1.1, 0.6], [3, 0, 0, 1, 0]); else if (t.kuyruk === 'kisa') { e.zincir(P, [2.6, 2, 1.7, 1.5, 1.4, 1.3, 1.3, 1.2, 0.7], [1, 0, 0, 1, 0]); e.kas(P[n - 2], P[n], 1.6, 0.9, [6, -0.3, 0, 1, 0]); }
      else { e.zincir(P, [3.2, 2.5, 2.1, 1.8, 1.6, 1.4, 1.3, 1.2, 1], [0.7, 0, 0, 1, 0]); e.kas(P[n - 1], P[n], 2, 1.2, [7.5, -0.6, 0, 1, 0]); } }
    // ── boyun
    { const [r0, r1] = t.bk, ux = Math.cos(na), uy = Math.sin(na), kv = t.kav, E = this.bas(-4, 1), A0 = [W[0] + 1, W[1] + 8, 0], C0 = [W[0] + 8, W[1] + G * 0.5, 0], yb = (a, b, u, w) => ara(a, b, u, -uy * kv * w, ux * kv * w), m = [tb, t.yele ? -0.5 : 0, 0, -1, ben * 0.5];
      if (t.horguc) { const P = [C0, yb(C0, E, 0.28, 1), yb(C0, E, 0.56, 0.86), yb(C0, E, 0.82, 0.3), E]; e.zincir(P, [r0 * 1.05, r0 * 0.78, r0 * 0.64, r1 * 0.94, r1], m); e.zincir(P.map((q) => [q[0] + uy * -2, q[1] + 3, 0]), [r0 * 0.7, r0 * 0.5, r0 * 0.4, r1 * 0.6, r1 * 0.5], [6.5, -0.25, 0, 0.35, 0]); }
      else { e.zincir([A0, yb(A0, E, 0.35, 1), yb(A0, E, 0.7, 0.7), E], [r0 * 0.72, r0 * 0.74, lerp(r0, r1, 0.7) * 0.8, r1 * 0.86], m); const Q = [E[0] - uy * 2 + 1, E[1] + 5 * t.bb, 0]; e.zincir([C0, yb(C0, Q, 0.5, 0.5), Q], [r0 * 0.82, lerp(r0, r1, 0.5) * 0.74, r1 * 0.62], m); e.oyuk(ara(C0, Q, 0.1, 0, 0, r0 * 0.75), ara(C0, Q, 0.8, -1, 0, r1 * 0.7), 2, 1.4, 0.35, -0.15); }
      if (t.bas === 'kopek' || t.bas === 'at') { const P = [[W[0] - 12, W[1] + 2, 0], [W[0] + 1, W[1] + 2, 0], yb(A0, E, 0.4, 1), yb(A0, E, 0.75, 0.6), this.bas(-8, -7)]; for (const q of P.slice(2, 4)) { q[0] += uy * r0 * 0.62; q[1] -= ux * r0 * 0.62; } if (t.bas === 'kopek') e.zincir(P, [2.4, 3, 2.9, 2.6, 2.2], [11 + cok * 2 + (o.kab || 0) * 4, -0.55, 0, -0.65, 0]); else e.zincir(P.slice(1), [2, 2.4, 2.6, 2.4], [12, -0.5, 0, 0.2, 0]); }
      if (t.yele) this.yele(e, W, N, G, na, y2); }
    this['bas_' + t.bas](e, o.cene || 0); return e;
  }
  pati(e, F, an, yn, m, k) { // pati: dört parmak, tırnak. Toynak: iki tırnak. Devede geniş taban
    const t = this.t, r = t.pati * k, c = Math.cos(an), s = Math.sin(an), P = (x, y, z) => [F[0] + x * c - y * s, F[1] + x * s + y * c, F[2] + z], zem = (q, r2) => { if (q[1] > -r2) q[1] = -r2; return q; };
    if (t.ot) { const r2 = r * 0.34, tb = t.horguc; e.kas(F, zem(P(r * 0.5, t.kemik * 0.5, 0), r2), t.kemik * 0.8, r * 0.42, m); if (tb) { for (const z of [-1, 1]) e.kas(zem(P(-r * 0.25, 1.6, z * 1.6), r * 0.3), zem(P(r * 0.85, 1.9, z * 2), r * 0.24), r * 0.36, r * 0.26, [0, -0.3, 0.1, 0, 0]); } else for (const z of t.bas === 'at' ? [0] : [-0.9, 0.9]) e.kas(zem(P(r * 0.1, 0.8, z), r * 0.3), zem(P(r * 0.72, 2, z), r * 0.3), r * 0.42, r * 0.34, [0, -0.7, 0.35, 0, 0]); return; }
    e.kas(zem(P(-r * 0.1, 0.6, 0), r * 0.42), zem(P(r * 0.55, 0.9, 0), r * 0.4), r * 0.44, r * 0.42, m); for (let i = 0; i < 4; i++) { const z = (i - 1.5) * r * 0.3, L = r * (i === 1 || i === 2 ? 1.18 : 1); e.kas(zem(P(r * 0.6, 0.7, z), r * 0.28), zem(P(L, 1.3, z * 1.15), r * 0.22), r * 0.29, r * 0.24, m); e.kas(zem(P(L + r * 0.16, 1, z * 1.15), r * 0.1), zem(P(L + r * 0.42, 2, z * 1.15), 0.25), r * 0.09, r * 0.03, [0, 0.5, 0.5, 0, 0]); }
  }
  yele(e, W, N, G, na, sl) { // yele: alından omza, gırtlaktan göğse dökülen tutamlar; adımın gerisinden gelir
    const T = this.T, g = this.gal, b = (x, y, z) => this.bas(x, y, z), r = (i) => 0.85 + hash(i) * 0.4, kx = -sl * 0.5, m = (b, tn) => [b, tn, 0, 1, 0], et = (P, R, q) => e.zincir(P, R, q);
    const tel = (A, a, l, r0, boy, tn, z, i) => { const q = a + Math.sin(T * (1.1 + g * 5) + i * 1.7) * 0.06 + g * 0.16 * Math.sign(Math.cos(a) + 0.2) + sl * 0.022; const M = [A[0] + Math.cos(q) * l * 0.5, A[1] + Math.sin(q) * l * 0.5, (A[2] || 0) + z * 0.5]; et([A, M, [M[0] + Math.cos(q - 0.24) * l * 0.5, M[1] + Math.sin(q - 0.24) * l * 0.5 + 0.8, M[2]]], [r0, r0 * 0.8, r0 * 0.36], m(boy, tn)); };
    for (let i = 0; i < 6; i++) { const u = i / 5, A = ara(b(-3, -7), [W[0] - 3, W[1] + 3, 0], u); tel(A, lerp(-2.75, 2.7, u * 0.25 + 0.75 * (u > 0.4)) , 9 * r(i), 5, 9, -0.45, 0, i); } // ense
    for (const z of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 5, A = ara(b(-3, -1, 6 * z), [W[0] + 7, W[1] + G * 0.5, 7.5 * z], u); tel(A, lerp(2.5, 1.95, u), (13 + 4 * u) * r(i + 9), 5.4, 10, -0.5 + hash(i + 3) * 0.16, 2 * z, i + 11); }
    for (let i = 0; i < 6; i++) { const u = i / 5, A = ara(b(3, 9), [W[0] + 10, W[1] + G * 0.66, 0], u); tel(A, lerp(1.95, 2.1, u), (11 + 5 * Math.sin(u * 3)) * r(i + 21), 4.4, 10, -0.6, 0, i + 31); } // gırtlak ve göğüs
    for (const z of [-1, 1]) for (let i = 0; i < 4; i++) tel(b(-1.5 - i * 0.4, -7.5 + i * 4.6, 6.4 * z), lerp(-2.6, 2, i / 3) + (i === 0 ? 0 : 0), 7.5 * r(i + 41), 3, 7, -0.4, 2.4 * z, i + 51); // yüzün çevresi
  }
  cene(e, k, P, R, m, px = 1.5, py = 3.6) { const c = Math.cos(k), s = Math.sin(k), q = (x, y, z) => this.bas(px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c, z); if (P) e.zincir(P.map((a) => q(...a)), R, m); return q; }
  dis(e, q, L, m = [0, 0.95, 0.6, 0, 0]) { for (const [x, y, z, h, w, eg = 0] of L) e.kas(q(x, y, z), q(x + eg, y + h, z), w, w * 0.16, m); }
  bas_kopek(e, cn) { // sırtlan: kalın boyun, küt burun, iri yuvarlak kulak, çökük göz
    const s = this.t.bb, b = (x, y, z) => this.bas(x, y, z), m = [1.3, 0, 0, -1, 0], koyu = [0.5, -0.55, 0.05, -1, 0], r = (...a) => a.map((v) => v * s), al = cn * 0.62, us = cn * 0.16, u = (x, y, z) => { const c = Math.cos(-us), q = Math.sin(-us); return b(4 + (x - 4) * c - y * q, (x - 4) * q + y * c, z); };
    e.kas(b(-3, -2.6), b(4.5, -3.4), ...r(7, 5.8), m); e.zincir([b(-8, -5), b(-2, -8), b(4, -8)], r(2, 2.5, 1.8), [2, -0.3, 0, -1, 0]); for (const z of [-1, 1]) { e.kas(b(0, 1.6, 3.6 * z), b(6.4, 1.2, 4 * z), ...r(4.3, 2.8), m); e.kas(u(6, -5.6, 2.7 * z), u(9.4, -3.8, 2.5 * z), ...r(1.8, 1.2), m); }
    e.zincir([u(6, -1.2), u(12, 0.1), u(17.4, 0.9)], r(4.9, 3.9, 3.1), koyu); for (const z of [-1, 1]) e.zincir([u(8, 2.2, 2.4 * z), u(13, 2.8, 2 * z), u(18.2, 2, 1.1 * z)], r(2.5, 2.3, 1.7), koyu); e.kas(u(18.9, -1.1), u(20.4, -0.5), ...r(1.9, 1.5), [0, -0.8, 1, 0, 0]); for (const z of [-1, 1]) e.oyuk(u(20.8, -0.2, z * 1.1), u(20.2, 0.5, z * 1.5), ...r(0.9, 0.7), 0.8, -0.6);
    const q = this.cene(e, al, [[1, 4, 0], [9, 5.2, 0], [17, 4.6, 0]], r(3, 2.5, 1.7), koyu); for (const z of [-1, 1]) this.cene(e, al, [[0.5, 3.4, 3.2 * z], [8, 4.8, 1.8 * z]], r(3, 2), m);
    if (cn > 0.1) { e.kas(u(7, 3), q(7, 3.4), ...r(1.8, 1.8), [0, -0.9, 0.5, 0, 0]); e.zincir([q(6, 3.2, 0), q(11, 2.6 - cn, 0), q(15.5, 3.2, 0)], r(1.3, 1.2, 0.9), [0, -0.15, 0.9, 0, 0]); for (const z of [-1, 1]) { this.dis(e, u, [[17, 2.6, 1.5 * z, 4.6 * s, 0.85 * s, -0.5], [14, 3.2, 2 * z, 1.9 * s, 0.75 * s], [11.6, 3.4, 2.2 * z, 2.5 * s, 0.95 * s], [18.4, 2.4, 0.5 * z, 1.5 * s, 0.5 * s]]); this.dis(e, q, [[16, 3.4, 1.1 * z, -3.8 * s, 0.8 * s, 0.3], [13, 3.6, 1.5 * z, -1.7 * s, 0.75 * s], [10.4, 3.8, 1.7 * z, -2.1 * s, 0.9 * s]]); } } else for (const z of [-1, 1]) e.oyuk(b(6, 3.9, 4.2 * z), b(18.6, 3.2, 2.2 * z), ...r(1, 0.9), 0.9, -0.55);
    for (const z of [-1, 1]) { e.oyuk(u(7.6, -3, 4.6 * z), u(8.8, -2.6, 4.2 * z), ...r(2.5, 1.9), 0.9, -0.65); this.kulak(e, -2.6, -7.4, 4.2 * z, z, 9 * s, 2.7 * s, 4 * s, 2.7 * s, [1.1, -0.2, 0, 1, 0]); }
  }
  kulak(e, x, y, z, yn, l, r0, r1, r2, m, a0 = -2.05) { const a = a0 - this.ku.x + (yn > 0 ? 0 : 0.06), A = this.bas(x, y, z), h = this.iskelet().ha, c = Math.cos(a + h), s = Math.sin(a + h), P = (u, w) => [A[0] + c * l * u, A[1] + s * l * u, A[2] + w * yn]; e.zincir([A, P(0.5, 1.1), P(1, 1.9)], [r0, r1, r2], m); e.oyuk(P(0.25, r1 * 0.9 + 1), P(0.85, r2 + 1.8), r1 * 0.72, r2 * 0.6, 0.8, -0.5); }
  bas_kedi(e, cn) { // aslan: uzun yüz, dolgun üst dudak, çıkık çene, küçük göz
    const s = this.t.bb, b = (x, y, z) => this.bas(x, y, z), m = [0.8, 0, 0, -1, 0], r = (...a) => a.map((v) => v * s), al = cn * 0.66, us = cn * 0.18, u = (x, y, z) => { const c = Math.cos(-us), q = Math.sin(-us); return b(3 + (x - 3) * c - y * q, (x - 3) * q + y * c, z); };
    e.kas(b(-3, -3), b(4, -4), ...r(7.6, 6.4), m); for (const z of [-1, 1]) { e.kas(b(-1, 2, 4 * z), b(6.6, 1.4, 4.8 * z), ...r(4.8, 3.2), m); e.kas(u(5.4, -7.2, 3 * z), u(9.6, -5, 2.9 * z), ...r(2, 1.3), m); }
    e.zincir([u(6, -3.2), u(12, -2), u(17.4, -1.2)], r(4.8, 4.1, 3.5), m); for (const z of [-1, 1]) { e.zincir([u(10, 1.8, 2.6 * z), u(15, 2, 2.7 * z), u(18.4, 1.3, 1.8 * z)], r(3, 3.4, 2.4), m); for (let i = 0; i < 3; i++) e.oyuk(u(13.4 + i * 1.6, 0.8 + (i % 2), 5.4 * z), u(13.6 + i * 1.6, 1 + (i % 2), 5.2 * z), 0.6, 0.6, 0.5, -0.5); } e.kas(u(19.4, -3), u(20.6, -1.8), ...r(2, 1.6), [0, -0.6, 0.9, 0, 0]); for (const z of [-1, 1]) e.oyuk(u(21.2, -1.9, z * 1.2), u(20.6, -1, z * 1.7), ...r(0.9, 0.7), 0.8, -0.6);
    const q = this.cene(e, al, [[1, 4.6, 0], [9, 6.6, 0], [16.6, 6.2, 0]], r(3.6, 3.1, 2.9), m); e.kas(q(16.4, 7.6, 0), q(15, 9.4, 0), ...r(2, 1.2), [4, 0.1, 0, 1, 0]); for (const z of [-1, 1]) this.cene(e, al, [[0, 4, 3.6 * z], [9, 6, 2.4 * z]], r(3.4, 2.4), m);
    if (cn > 0.1) { e.kas(u(7, 3.4), q(7, 4.6), ...r(2.4, 2.4), [0, -0.95, 0.5, 0, 0]); e.zincir([q(6, 4, 0), q(11, 3.4 - cn, 0), q(16, 4.2, 0)], r(1.7, 1.6, 1.2), [0, -0.1, 0.9, 0, 0]); for (const z of [-1, 1]) { this.dis(e, u, [[17, 3.2, 2 * z, 6 * s, 1.15 * s, -0.7], [11.6, 3.8, 2.8 * z, 2.5 * s, 1.1 * s], [18.8, 3, 0.7 * z, 1.5 * s, 0.55 * s]]); this.dis(e, q, [[16.8, 4.4, 1.5 * z, -4.6 * s, 1 * s, 0.4], [10.6, 4.6, 2.2 * z, -2.2 * s, 1 * s]]); } } else for (const z of [-1, 1]) e.oyuk(b(8, 4.4, 4.8 * z), b(19, 3.4, 2.8 * z), ...r(1, 0.9), 0.9, -0.5);
    for (const z of [-1, 1]) { e.oyuk(u(7.2, -4.4, 5 * z), u(9, -3.8, 4.6 * z), ...r(2.2, 1.8), 0.9, -0.6); this.kulak(e, -2.6, -8.6, 5 * z, z, 5 * s, 2.3 * s, 2.9 * s, 2.1 * s, [1, -0.25, 0, 1, 0]); }
  }
  bas_deve(e, cn) { // deve: kemerli burun, sarkık yarık dudak, ağır kapak
    const s = this.t.bb, b = (x, y, z) => this.bas(x, y, z), m = [0.9, 0, 0, -1, 0], r = (...a) => a.map((v) => v * s), cg = Math.sin(this.T * 2.1) * 0.7 * clamp(cn * 6, 0, 1);
    e.kas(b(-4, -1.6), b(4, -2.2), ...r(6, 5.2), m); e.zincir([b(3, -2), b(11, -0.6), b(18, 1), b(23.4, 3)], r(5, 4, 3.6, 3), m); for (const z of [-1, 1]) { e.kas(b(0, 2.6, 2.6 * z), b(7, 2.6, 2.4 * z), ...r(3.6, 2.6), m); e.kas(b(3.2, -5.4, 3.2 * z), b(8, -3.9, 3 * z), ...r(1.9, 1.2), [1.8, -0.2, 0, 1, 0]); e.zincir([b(17, 3, 1.5 * z), b(23, 5, 1.6 * z), b(24.6, 8, 1.3 * z)], r(2.4, 2.4, 1.5), [0.5, -0.15, 0.1, 1, 0]); e.oyuk(b(23.2, 1.2, 3 * z), b(21, 0.2, 3 * z), ...r(1, 0.7), 0.8, -0.6); }
    const q = this.cene(e, cn * 0.45, [[0, 4, 0], [10, 5, cg], [18, 6.4, cg], [21.4, 8.2, cg]], r(3, 2.3, 2.1, 1.8), m); e.kas(q(20, 9.6, cg), q(20.4, 11.6, cg), ...r(1.2, 0.5), [2.4, -0.1, 0, 1, 0]); for (const z of [-1, 1]) { e.oyuk(b(8, 5, 3 * z), b(21, 7, 2.6 * z), ...r(1, 1), 0.8, -0.5); e.oyuk(b(5.4, -2.8, 4.8 * z), b(7.4, -2.4, 4.4 * z), ...r(1.9, 1.5), 0.8, -0.6); this.kulak(e, -5.4, -5.6, 3.6 * z, z, 5.4 * s, 1.5 * s, 2 * s, 0.9 * s, [1.6, -0.1, 0, 1, 0], -1.9); } e.kas(b(-7, -5.4), b(1, -7), ...r(2, 1.6), [4.4, -0.35, 0, -1, 0]);
  }
  bas_at(e, cn) { // at: uzun kemikli yüz, damarlı yanak, dik kulak, perçem
    const s = this.t.bb, b = (x, y, z) => this.bas(x, y, z), m = [0.3, 0, 0, -1, 0], r = (...a) => a.map((v) => v * s); this.t.egim = 0.5;
    e.zincir([b(-4, -2), b(4, -2.6), b(13, -0.6), b(21, 0.6), b(25.6, 1.6)], r(5.6, 5.2, 3.7, 3.3, 3), m); for (const z of [-1, 1]) { e.kas(b(-1, 3.6, 2.2 * z), b(5, 3.4, 2 * z), ...r(5, 3.6), m); e.oyuk(b(4.6, 0.8, 5 * z), b(18, 1.6, 4 * z), ...r(1.1, 0.8), 0.5, -0.2); e.oyuk(b(25, 0.4, 3.2 * z), b(23.6, 1.6, 3 * z), ...r(1.4, 1), 0.9, -0.6); e.oyuk(b(5, -3.4, 4.8 * z), b(6.8, -2.8, 4.6 * z), ...r(1.8, 1.4), 0.7, -0.7); this.kulak(e, -5.2, -6.4, 2.6 * z, z, 8.4 * s, 1.5 * s, 1.9 * s, 0.4 * s, [0.4, 0, 0, 1, 0], -1.55); }
    this.cene(e, cn * 0.4, [[0, 5.4, 0], [12, 5.2, 0], [22.4, 5, 0]], r(3, 2.2, 2), m); for (const z of [-1, 1]) e.oyuk(b(17, 4, 3 * z), b(26, 4, 2.4 * z), ...r(0.8, 0.8), 0.8, -0.4); e.zincir([b(-6, -8), b(0, -7.4), b(6, -4.6)], r(1.6, 2, 0.7), [8, -0.5, 0, 1, 0]);
  }
  bas_koyun(e, cn) { const s = this.t.bb, b = (x, y, z) => this.bas(x, y, z), m = [0.3, -0.25, 0, -1, 0], r = (...a) => a.map((v) => v * s); this.t.egim = 0.5;
    e.zincir([b(-3, -1.4), b(5, -2.4), b(13, -0.6), b(19.6, 2.2)], r(6, 5.2, 4.2, 3), m); this.cene(e, cn * 0.4, [[0, 4.4, 0], [10, 5.2, 0], [17, 5, 0]], r(3.2, 2.4, 1.9), m); for (const z of [-1, 1]) { e.oyuk(b(5, -2.6, 4.8 * z), b(7, -2.2, 4.6 * z), ...r(1.7, 1.4), 0.7, -0.6); e.oyuk(b(12, 3.8, 3.4 * z), b(20, 4, 2.4 * z), ...r(0.9, 0.8), 0.8, -0.4); e.oyuk(b(20.6, 1.4, 2 * z), b(20, 2.6, 2.4 * z), ...r(1, 0.7), 0.8, -0.5); this.kulak(e, -3.4, -4, 5 * z, z, 8 * s, 1.7 * s, 2.3 * s, 0.9 * s, [0.8, -0.2, 0, 1, 0], -3.3 - (z < 0 ? 0.3 : 0)); } for (const [x, y] of [[-7, -6], [-3, -7.6], [1.4, -7.4]]) e.kas(b(x, y, 1), b(x + 1, y + 1.4, 2), ...r(4, 3.4), [4.4, 0.05, 0, -0.6, 0]); }
  bas_keci(e, cn) { const s = this.t.bb, b = (x, y, z) => this.bas(x, y, z), m = [0.8, 0, 0, -1, 0], r = (...a) => a.map((v) => v * s); this.t.egim = 0.56;
    e.zincir([b(-3, -1.6), b(4, -2.6), b(12, -0.8), b(19.6, 1.4)], r(5.4, 4.9, 3.6, 2.8), m); this.cene(e, cn * 0.4, [[0, 4.2, 0], [10, 4.6, 0], [17, 4.8, 0]], r(2.9, 2.2, 1.8), m); e.zincir([b(13, 6.4), b(11.6, 11), b(8.6, 16)], r(1.6, 1.5, 0.6), [3.6, -0.15, 0, 1, 0]);
    for (const z of [-1, 1]) { e.zincir([b(-2, -6, 2.4 * z), b(-9, -11.6, 3 * z), b(-17, -12.6, 4.4 * z), b(-23.4, -8.6, 6.4 * z)], r(2.3, 1.9, 1.4, 0.4), [0, 0.22, 0.35, 0, 0]); for (let i = 0; i < 4; i++) e.oyuk(b(-4.4 - i * 2.6, -11.4 - i * 0.8, 5.2 * z), b(-4 - i * 2.8, -7.6 - i * 1.2, 5 * z), 0.7, 0.6, 0.8, -0.35); e.oyuk(b(5, -2.6, 4.4 * z), b(6.8, -2.2, 4.2 * z), ...r(1.6, 1.3), 0.7, -0.6); e.oyuk(b(12, 3.4, 3 * z), b(20, 3.6, 2 * z), ...r(0.8, 0.7), 0.8, -0.4); this.kulak(e, -3.4, -4.4, 4.2 * z, z, 8 * s, 1.3 * s, 1.9 * s, 0.6 * s, [0.6, -0.1, 0, 1, 0], -3.1); } }
  // Gözün bedendeki yeri: [x, y, z, büyüklük]
  gozler() { const B = { kopek: [9, -2.9, 4.1, 1.5], kedi: [9, -4, 4.7, 1.5], deve: [6.4, -2.7, 4.9, 1.7], at: [6, -3.2, 5, 1.8], koyun: [6, -2.5, 4.9, 1.5], keci: [5.9, -2.5, 4.4, 1.5] }[this.t.bas], us = ['kopek', 'kedi'].includes(this.t.bas) ? (this.o.cene || 0) * 0.17 : 0; return [1, -1].map((z) => { const x = B[0] - 3, c = Math.cos(-us), q = Math.sin(-us), P = this.et.yer(this.bas(3 + x * c - B[1] * q, x * q + B[1] * c, B[2] * z)); return [P[0], P[1], P[2], B[3] * this.t.bb * (this.t.ot ? 1 : 1.25)]; }); }
}
// Duvardaki gölge: aynı beden, ışığın çarpıttığı hâliyle. Sırtı diken, ayağı pençe, ağzı diş olur
export function golgeKur(h, T) {
  const e = h.kur(), I = h.iskelet(), { H, W, orta } = I, t = h.t, q = [1.4, 0, 0, 1, 0], d = e.d; for (let i = 0; i < e.n; i++) { const o = i * 16; if (d[o + 1] > -t.hip * 0.62 && Math.max(d[o + 3], d[o + 7]) < t.kemik * 2.2) { d[o + 3] *= 0.72; d[o + 7] *= 0.72; } }
  const dk = (x, y, a, l, r) => { const b = a + Math.sin(T * 1.7 + x * 0.21) * 0.07; e.zincir([[x, y + 3, 0], [x + Math.cos(b) * l * 0.55, y + Math.sin(b) * l * 0.55, 0], [x + Math.cos(b - 0.22) * l, y + Math.sin(b - 0.22) * l, 0]], [r, r * 0.6, 0.25], q); }, hg = t.horguc ? 21 : 0;
  for (let i = 0; i < 17; i++) { const u = i / 16, x = lerp(H[0] - 8, W[0] + 10, u), y = lerp(H[1], W[1], u) - hg * Math.exp(-(((x - orta[0] - 1) / 10) ** 2)); dk(x, y, lerp(-2.5, -1.9, u) + (hash(i) - 0.5) * 0.3, (11 + 15 * hash(i + 3)) * (0.6 + 0.6 * Math.sin(u * Math.PI)), 2.6); }
  const A = [W[0] + 8, W[1] + 4]; for (let i = 0; i < 9; i++) { const p = ara(A, h.bas(-5, -6), i / 8); dk(p[0] + (t.horguc ? 9 * Math.sin(i / 8 * 3.1) : 0), p[1] + (t.horguc ? 11 * Math.sin(i / 8 * 3.1) : 0), -2.3 + (hash(i + 20) - 0.5) * 0.4, 9 + 9 * hash(i + 30), 2); }
  for (const a of [-1, 1]) { const b = h.bas(-4, -7, 2 * a), c = h.bas(-14, -21, 5 * a), f = h.bas(-9, -33, 8 * a); e.zincir([b, c, f], [2.4, 1.6, 0.3], [0, 0, 0, 0, 0]); } for (let i = 0; i < 6; i++) { const X = 9 + i * 2.7, y = 5 + i * 0.3, p = h.bas(X, y), r = h.bas(X + 0.4, y + 4.6 - (i % 2) * 1.6); e.kas(p, r, 1, 0.2, [0, 0, 0, 0, 0]); }
  return e;
}
// Hayvanı dünyaya çizer. r: { ink, uzak, isik, gok, yon: ışığın yönü, goz: gözün ışıltısı, parla: gözün çevresine vurması, olcek, kar: düz karaltı, guc, su }
export function hayvanCiz(c, h, x, y, f, r) {
  const k = r.olcek || h.ol, e = r.kar ? golgeKur(h, h.T) : h.kur(), I = h.iskelet(); c.save(); c.translate(x, y); c.scale(f * k, k);
  if (!r.kar && !r.havada) { const a = c.globalAlpha; c.globalAlpha = a * 0.5; for (const [X, w] of [[I.H[0], 24], [I.W[0], 26]]) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, r.ink); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(X + 2, 0); c.scale(w, 3.4); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); } c.globalAlpha = a; }
  etCiz(c, e, { ink: r.ink, uzak: r.uzak || r.ink, isik: r.isik || r.tuy || r.ink, gok: r.gok, kemik: r.kemik, L: [(r.yon || 1) * f * 0.62, -0.78], T: h.T, guc: r.guc ?? 1, ben: [I.orta[0], I.orta[1]], yer: 0.9, kar: r.kar, cozum: r.cozum, su: r.su });
  if (r.goz) { const nz = e.yer(h.bas(20, 0)), G = h.gozler(); for (const [X, Y, Z, s] of G) { const on = Z - e.yer([I.N[0], I.N[1], 0])[2]; if (on < 1.2) continue; const q = clamp(on / (4 * s), 0.35, 1); if (r.parla) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= r.parla * 0.8; const g = c.createRadialGradient(X, Y, 0, X, Y, 9); g.addColorStop(0, r.goz); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, 9, 0, TAU); c.fill(); c.restore(); }
    c.save(); c.translate(X, Y); c.rotate(I.ha + (h.t.egim || 0) + (h.t.ot ? 0.1 : 0.34)); c.scale(q, 1); const kap = h.T % 4.7 < 0.13 ? 0.1 : r.kis ?? (h.t.ot ? 0.62 : 0.5); c.fillStyle = h.t.ot ? '#090706' : r.goz; c.beginPath(); c.ellipse(0, 0, s, s * kap, 0, 0, TAU); c.fill(); if (!h.t.ot) { c.fillStyle = '#050404'; c.beginPath(); c.ellipse(0.2 * s, 0, s * 0.26, s * Math.min(0.42, kap), 0, 0, TAU); c.fill(); } else if (kap > 0.2) { c.fillStyle = r.goz; c.globalAlpha *= 0.9; c.beginPath(); c.arc(s * 0.25, -s * 0.22, s * 0.24, 0, TAU); c.fill(); } c.restore(); } }
  c.restore();
}
