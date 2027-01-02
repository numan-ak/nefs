import { KOSATLA, ATLA, DUR, INIS, IT } from './klip.js';
// Gövde: zıplama, iniş, durma, dönüş ve itme gerçek insan hareketinden gelir.
// Yalnız görüntüdür: benzetimin hızına, konumuna ve süresine dokunmaz.
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (k) => k * k * (3 - 2 * k), lerp = (a, b, t) => a + (b - a) * t, yum = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));
const TEK = ['hip', 'lean', 'head'], CIFT = ['f1', 'f2', 'h1', 'h2'];

// Kesitin fr anı. ayna: sağ ve sol yer değiştirir, böylece adımın hangi ayakta olduğu korunur
function kare(K, fr, ayna, tur) {
  const n = K.d[0].length, u = (fr - K.b) / K.n, w = tur ? u - Math.floor(u / n) * n : clamp(u, 0, n - 1), i = Math.floor(w), j = tur ? (i + 1) % n : Math.min(n - 1, i + 1), t = w - i, v = (q) => lerp(K.d[q][i], K.d[q][j], t);
  const A = [v(3), v(4), v(5)], B = [v(6), v(7), v(8)], C = [v(9), v(10)], D = [v(11), v(12)];
  return ayna ? { hip: v(0), lean: v(1), head: v(2), f1: B, f2: A, h1: D, h2: C } : { hip: v(0), lean: v(1), head: v(2), f1: A, f2: B, h1: C, h2: D };
}
function kar(a, b, w, kol = w) { // iki pozu karıştırır; kollar ayrı ağırlık alabilir
  const r = { ...a }; for (const k of TEK) r[k] = lerp(a[k], b[k], w);
  for (const k of CIFT) { const q = k[0] === 'h' ? kol : w; r[k] = [lerp(a[k][0], b[k][0], q), lerp(a[k][1], b[k][1], q), lerp(a[k][2] || 0, b[k][2] || 0, q)]; } return r;
}

export class Govde {
  constructor() { this.hava = this.inis = this.dur = this.don = null; this.yer = true; this.vx = 0; this.yon = 1; this.it = 0; this.oy = 0; }
  sil() { this.hava = this.inis = this.dur = this.don = null; this.it = 0; }
  // Bir önceki kareden ne değişti: havalandı mı, bastı mı, frenledi mi, döndü mü
  izle(G, s, dt) {
    const p = s.p, uy = p.state === 'free' && !p.swim && !s.dead && !s.pro && !s.belly && !s.sleep && !s.san && !p.bound && !p.lured && !p.caught && !s.doom; this.uy = uy;
    if (!uy) { this.sil(); this.yer = p.ground; this.vx = p.vx; this.yon = p.face; return; }
    const v = Math.abs(p.vx), v0 = Math.abs(this.vx);
    if (!p.ground && !this.hava) {
      const zip = p.vy < -120, on = G.ph - Math.floor(G.ph); // basan ayak iter
      this.hava = { t: 0, r: clamp((v - 40) / 60, 0, 1), ayna: on < 0.45, y: p.y - p.vy * dt, zip, fr: zip ? 58 : 106, fa: zip ? 160 : 232, dt: 0 }; this.inis = this.dur = this.don = null;
    }
    if (p.ground && this.hava) {
      const h = this.hava, e = clamp(((this.vy || 0) - 90) / 330, 0, 1); this.hava = null;
      if (h.t > 0.07) { this.inis = { t: 0, e, ayna: h.ayna, r: clamp((v - 25) / 50, 0, 1), fr: 139 }; if (v > 30) G.ph = Math.floor(G.ph) + (h.ayna ? 0.52 : 0.02); }
    }
    if (p.ground) {
      if (p.face !== this.yon && !p.low && !p.pull) {
        const on = G.ph - Math.floor(G.ph); this.dur = null; this.don = { t: 0, sert: clamp((v0 - 45) / 60, 0, 1), v0: Math.max(v0, 1), ayna: on > 0.25 && on < 0.75, fren: v0 > 45 && p.vx * p.face < 0 };
      } else if (!this.don && !this.dur && p.face === this.yon && v0 > 74 && v < v0 && (v0 - v) / Math.max(dt, 1e-3) > 420 && p.vx * p.face > 0 && !p.push && !p.stun && !p.slide) {
        const on = G.ph - Math.floor(G.ph); this.dur = { t: 0, v0, son: v, ayna: on > 0.25 && on < 0.75, fr: 86, w: clamp((v0 - 60) / 70, 0.35, 1) };
      }
    }
    this.it = p.push && p.ground ? this.it + dt : 0;
    this.yer = p.ground; this.vx = p.vx; this.yon = p.face; if (!p.ground) this.vy = p.vy;
  }
  // g: eski kurallarla hesaplanmış poz. Olan harekete göre gerçek kayıtla değiştirir
  poz(G, s, g, dt, t) {
    this.izle(G, s, dt); const p = s.p, h = this.hava; let oy = 0; if (!this.uy) { this.oy *= Math.exp(-dt * 22); return g; } if (s.load) { if (!p.ground) return g; if (this.inis) this.inis.t = 9; }
    const v = Math.abs(p.vx), past = s.past;
    if (h) {
      h.t += dt; const K = -304; let tl = 1; // yere kalan süre: ayaklar toprağa ona göre uzanır
      if (p.vy > -40 && s.floorUnder) { const d = Math.max(0, s.floorUnder(p.x + p.vx * 0.08, p.y - 3) - p.y), a = 980; tl = (-p.vy + Math.sqrt(p.vy * p.vy + 2 * a * d)) / a; }
      if (h.zip && h.t < 0.075) { h.fr = lerp(58, 68, h.t / 0.075); h.fa = lerp(161, 189, h.t / 0.075); }
      else { const u = clamp((p.vy - K) / 304, 0, 1), hr = p.vy < 0 && h.zip ? lerp(66, 102, u) : clamp(140 - tl * 118, 103, 139), ha = p.vy < 0 && h.zip ? lerp(188, 221, u) : clamp(255 - tl * 110, 222, 254), hiz = 420 * dt; h.fr = clamp(hr, h.fr, h.fr + hiz); h.fa = clamp(ha, h.fa, h.fa + hiz); }
      const a = kare(KOSATLA, h.fr, h.ayna), b = kare(ATLA, h.fa, h.ayna); b.f1[0] += 1.4; b.f2[0] -= 1.6; b.h1[0] += 1.2; b.h2[0] -= 1; b.head -= 0.12 * (1 - yum(p.vy, -60, 160)); { // yerinde zıplayışta kollar yukarı savrulur, inerken iki yana açılır
        const sv = h.zip ? yum(h.t, 0.01, 0.1) : yum(h.t, 0, 0.14), ac = yum(p.vy, -110, 150), al = (q, X, Y) => [lerp(q[0], X, sv), lerp(q[1], Y, sv), 0]; if (sv > 0) { b.h1 = al(b.h1, lerp(8.6, 9.8, ac), lerp(-29, -24.5, ac)); b.h2 = al(b.h2, lerp(6, -9.4, ac), lerp(-30.5, -23, ac)); } const cek = sv * Math.sin(clamp((p.vy + 260) / 460, 0, 1) * Math.PI); b.f1 = [b.f1[0] + 2.2 * cek, b.f1[1] - 4.4 * cek, b.f1[2] * 0.6]; b.f2 = [b.f2[0] - 1.6 * cek, b.f2[1] - 2 * cek, b.f2[2] * 0.8 + 0.25 * cek];
      } const r = kar(b, a, h.r);
      const uz = yum(tl, 0.34, 0.6) * (p.vy > 60 ? 1 : 0); h.uz = lerp(h.uz || 0, uz, 1 - Math.exp(-dt * 9)); // uzun düşüş: kollar açılır, bacaklar toprağı arar
      if (h.uz > 0.01) { const w = Math.sin(t * 13), z = Math.cos(t * 11), q = { ...r, lean: 0.1 + w * 0.06, head: 0.42, h1: [9.5 + z * 1.6, -30 + w * 4, 0], h2: [-9.5 + w * 1.6, -29 - z * 4, 0], f1: [6 + z * 1.4, -5 + w, -0.2], f2: [-4.4 - w * 1.4, -3 - z, 0.5] }; Object.assign(r, kar(r, q, h.uz)); }
      if (h.zip) { const yk = Math.max(0, h.y - p.y), bas = lerp(0.05, 0.02, h.r), w = 1 - yum(h.t, bas, bas + lerp(0.13, 0.1, h.r)); oy = Math.min(yk, 15) * w; } // itiş: ayak yerdeyken beden önce toplanır, sonra uzar
      this.oy = oy; const z = lerp(4.2, 3, h.r); if (past) { r.h1 = g.h1; r.h2 = g.h2; }
      return { ...g, ...r, z1: past ? g.z1 : z, z2: past ? g.z2 : -z, k: h.t < 0.05 ? 70 : 52 };
    }
    this.oy = lerp(this.oy, 0, 1 - Math.exp(-dt * 30)); let r = g;
    if (p.push) { // yük: omuz önde, arka bacak iter, her adımda gövde bir alçalıp bir yüklenir
      const b = kare(IT, (G.ph - Math.floor(G.ph)) * 32, false, true), z = 1 - ease(clamp(this.it / 0.4, 0, 1)), ti = Math.sin(t * 37) * 0.22 * z, d = (b.hip + 13.6), l = (b.lean - 1.14) * 2.6;
      return { ...g, ox: -7.6 - 1.4 * z, lean: 0.7 + l + 0.14 * z, hip: -13.5 + d * 1.5 + 1.1 * z, head: 0.12 + 0.22 * z - l * 0.4, f1: [b.f1[0] + 0.6, b.f1[1], b.f1[2]], f2: [b.f2[0] + 0.6, b.f2[1], b.f2[2]], h1: [13.5 + 1.4 * z, -21.4 + ti + d * 0.25], h2: [13.5 + 1.4 * z, -15.8 - ti + d * 0.25], z1: 2.4, z2: -2.4, k: 30 };
    }
    if (p.stun > 0) { const b = kare(INIS, 1302 + (0.42 - p.stun) * 170, this.inis?.ayna); this.inis = { t: 0.2, e: 0.7, stun: 1, ayna: this.inis?.ayna, r: 0, fr: 139 }; b.f1[1] = Math.min(0, b.f1[1] * 0.4); return { ...g, ...b, hip: b.hip + 6.6 * (1 - yum(0.42 - p.stun, 0.16, 0.46)), lean: b.lean + 0.34 * (1 - yum(0.42 - p.stun, 0.1, 0.42)), h1: [b.h1[0], b.h1[1] + 7 * (1 - yum(0.42 - p.stun, 0.1, 0.3))], z1: 3.6, z2: -3.6, k: 40 }; }
    if (p.low || p.slide || g.flat || p.pull || p.eg > 0 || p.lev > 0) { this.inis = this.dur = this.don = null; return g; }
    const el = past || s.load ? 0 : 1; // nefes tutarken el yüzde kalır
    const n = this.inis; if (n) {
      n.t += dt; const T = n.r > 0.5 ? 0.3 : 0.5, w = 1 - yum(n.t, T * 0.42, T); if (n.t >= T || n.stun) { if (n.t >= T) this.inis = null; }
      if (w > 0 && !n.stun) {
        const yur = clamp((v - 12) / 40, 0, 1), a = kare(KOSATLA, 139 + n.t * 118, n.ayna), b = kare(ATLA, 255 + n.t * 122, n.ayna), g2 = lerp(0.45, 1.75, n.e), cb = (b.hip + 16.6) * g2, ca = (a.hip + 15) * lerp(0.8, 2.4, n.e) + 0.6;
        b.hip = -16.6 + clamp(cb, -0.3, 6.4); b.lean = b.lean * lerp(0.55, 1.5, n.e); b.f1[0] += 2.4; b.f2[0] -= 2.6; b.h1[0] += 1.5; b.h2[0] -= 0.8; b.head += 0.1 * n.e;
        const kos = { ...r, hip: r.hip + clamp(ca, 0, 4.6), lean: r.lean + 0.26 * n.e, head: r.head + 0.14 * n.e, h1: a.h1, h2: a.h2 }; r = kar(r, kar(b, kos, yur), w, w * el); r.z1 = lerp(g.z1 ?? 3, 3.8, w * el); r.z2 = lerp(g.z2 ?? -3, -3.8, w * el); r.k = 46;
      }
    }
    const f = this.dur; if (f) { // fren: topuk öne basar, gövde geride kalır, sonra beden ayağın üstünden geçip toplanır
      f.t += dt; if (v > f.son + 14 || p.push || past || s.load) f.iptal = true; f.son = Math.min(f.son, v); f.fr = v > 14 ? Math.max(f.fr, lerp(86, 116, 1 - (v / f.v0) ** 1.6)) : Math.max(f.fr, 112) + 178 * dt; if (f.iptal) f.w -= dt * 9; if (f.fr >= 236 || f.w <= 0) this.dur = null; else {
        const b = kare(DUR, f.fr, f.ayna), w = clamp(f.w, 0, 1) * (1 - yum(f.fr, 186, 236)) * yum(f.t, -0.02, 0.05); b.hip = -16.2 + (b.hip + 16.2) * 0.9; b.lean = b.lean * 0.72 - 0.04; for (const e of ['h1', 'h2']) { b[e][0] *= 0.8; b[e][1] = -14 + (b[e][1] + 14) * (b[e][0] > 4 ? 0.72 : 0.36); }
        r = kar(r, b, w); r.k = 44;
      }
    }
    const o = this.don; if (o) { // dönüş: önce baş, sonra omuz, en son ayak. Öne basan ayak artık arkadan iten ayaktır
      o.t += dt; if (o.fren && p.vx * p.face < -4) { const b = kare(DUR, lerp(86, 114, 1 - (v / o.v0) ** 1.6), o.ayna); b.lean = b.lean * 0.6 - 0.1; b.hip += 0.9; for (const e of ['h1', 'h2']) { b[e][0] *= 0.75; b[e][1] = -15 + (b[e][1] + 15) * 0.6; } r = kar(r, b, o.sert, o.sert * el); r.k = 48; o.t = 0; } else {
        if (o.fren && !o.gec) { o.gec = true; G.ph = Math.floor(G.ph) + (o.ayna ? 0.9 : 0.4); }
        const T = 0.36, w = 1 - yum(o.t, 0.08, T), q = Math.sin(clamp(o.t / T, 0, 1) * Math.PI); if (o.t >= T) this.don = null;
        r = { ...r, hip: r.hip + (o.fren ? 2.5 * o.sert * w : 0.9 * q), lean: r.lean + (o.fren ? 0.24 * o.sert * w : 0.05 * q), head: r.head - (o.fren ? 0.1 * w : 0) }; if (v < 12 && !past) { const a = Math.sin(clamp(o.t / 0.17, 0, 1) * Math.PI), c = Math.sin(clamp((o.t - 0.13) / 0.17, 0, 1) * Math.PI); r.f1 = [r.f1[0], r.f1[1] - 2.6 * a, 0.3 * a]; r.f2 = [r.f2[0], r.f2[1] - 2.2 * c, 0.3 * c]; }
      }
    }
    return r;
  }
}
