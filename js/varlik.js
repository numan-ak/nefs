// Canlıların ses varlığı: her biri dünyada bir yerden soluk alır, adım atar, yaklaşır. Uzaktakinin tizi kaybolur, duvarın ardındaki boğulur.
import { groundY } from './level.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rand = (a, b) => a + Math.random() * (b - a);

// Kızla ses arasında ne kadar katı kütle var (0 açık, 1 kapalı)
export function duvar(s, x, y) {
  const p = s.p, py = p.y - 22, x0 = Math.min(x, p.x), x1 = Math.max(x, p.x); if (x1 - x0 < 30 && Math.abs(y - py) < 30) return 0;
  const K = s.solidsNear(x0, x1).filter((q) => !q.plat && q.h > 26); let n = 0;
  for (let i = 1; i < 8; i++) { const X = p.x + ((x - p.x) * i) / 8, Y = py + ((y - py) * i) / 8; if (Y > groundY(s.L.pts, X) + 4 || K.some((q) => X > q.x && X < q.x + q.w && Y > q.y && Y < q.y + q.h)) n++; }
  return clamp(n / 2.5, 0, 1);
}
// Bir canlının ses yolunu dünyadaki yerine oturtur, yakınlığını döndürür
function yer(au, s, q, x, y, r, g = 1, dt = 1 / 60) {
  const p = s.p, dx = x - p.x, u = Math.max(0, 1 - Math.hypot(dx, (y - p.y) * 1.3) / r); if ((q.bak = (q.bak || 0) - dt) < 0) { q.bak = 0.12; q.du = u > 0 ? duvar(s, x, y) : 0; }
  const d = q.du || 0; au.yerlestir(q, g * u ** 1.4 * (1 - 0.5 * d) * (s.past ? 0.55 : 1) * (s.dead ? 0.5 : 1), clamp(dx / 300, -0.95, 0.95), (600 + 13000 * u ** 1.3) * (1 - 0.86 * d) * (s.past ? 0.45 : 1) + 120); return u;
}
// Soluk: bir alış bir veriş. Adım: alınan yola bağlıdır
function soluk(au, h, dt, T, al, ver, g, o) { if ((h.nt = (h.nt ?? rand(0, T)) - dt) > 0) return; h.al = !h.al; h.nt = T * (h.al ? 0.44 : 0.56) * rand(0.92, 1.1); au.vr(h.al ? al : ver, g * (h.al ? 0.75 : 1), o); }
function adim(h, x, uz) { const d = Math.abs(x - (h.x ?? x)); h.x = x; if (d > 40) return false; h.yol = (h.yol || 0) + d; if (h.yol < uz) return false; h.yol = 0; return true; }

const AVCI = { uyku: [3.5, 0.5, 0.9], uyan: [1.2, 0.8, 1], yokla: [1.6, 0.6, 1], ara: [0.9, 0.75, 1.2], don: [1.5, 0.55, 1], av: [0.56, 1, 1.22], kapan: [0.7, 0.95, 1.1], ozgur: [1.4, 0.6, 1] };
function yirtici(au, s, hu, i, dt) {
  const q = au.kanal('av' + i), u = yer(au, s, q, hu.x, hu.y - 20, 760, 0.8, dt); if (u <= 0) return; const av = hu.st === 'av', sok = av && hu.sok > 0.5, [T, g, r] = sok ? [2.1, 0.6, 0.86] : AVCI[hu.st] || AVCI.don;
  if (!(hu.st === 'uyku' && hu.duy > 0.3)) soluk(au, q, dt, T, 'byal', 'byver', g, { yol: q.in, rate: r }); // kulağını diken, soluğunu tutar
  const v = Math.abs(hu.v || 0); if (adim(q, hu.x, v > 120 ? 58 : 30) && !(hu.hz > 4)) { const k = v > 120 ? 0.9 : sok ? 0.3 : 0.5; au.vr('pati', k, { yol: q.in }); if (v > 120) au.vr('pati', k * 0.7, { yol: q.in, at: 0.085, rate: 1.1 }); }
  if (av && !hu.at && (q.hr = (q.hr ?? 1.2) - dt) < 0) { q.hr = rand(2, 3.4); au.vr('hiril', sok ? 0.55 : 0.8, { yol: q.in, rate: sok ? 0.84 : 1 }); } if (!av) q.hr = 0.9;
}
// Nefis: kızın kendi soluğu ve kendi adımı, ters ve kof. Bakılınca soluğunu tutar; sırt dönülünce işitilir
function golge(au, s, ad, x, y, dt, o) {
  const q = au.kanal(ad), u = yer(au, s, q, x, y - 20, o.r, o.g, dt), b = o.big || 1, k = 1 / Math.sqrt(b); au.dongu('golge', u > 0 ? (o.dur ? 0.16 : 0.5) * Math.min(1.3, b) : 0, 0, k, { k: ad + 'd', yol: q.in }); if (u <= 0) return;
  soluk(au, q, dt, (o.dur ? 3.4 : o.T || 1.9) / k, 'ters', 'ters', o.dur ? 0.3 : 0.85, { yol: q.in, rate: k }); if (adim(q, x, o.ad || 25)) { au.vr('kof', o.dur ? 0.3 : 0.75, { yol: q.in, rate: 0.95 * k }); if (b > 1.5) au.smp('derinvur', 0.12 * b * u, { rate: 0.6 }); }
}
// Vesvese: ağızlar çoğalır, iki kulak arasında dolaşır. Nefes tutulduğu anda kesilir; geriye sessizlik kalır
function vesvese(au, s, t, dt) {
  const p = s.p, h = au.hal('vex'); let z = 0; for (const q of s.L.vexes) z = Math.max(z, 1 - Math.max(0, q.x0 - p.x, p.x - q.x1) / 320); const v = s.vex || 0, var0 = z > 0 ? (z >= 1 ? 0.3 + 0.7 * v : 0.26 * z * z) : 0;
  if ((s.past || s.dead) && !h.sus) { h.sus = true; if (h.g > 0.05 && s.past) { au.duck(0.05, 1.7); au.sesT = t + 1.7; au.nextBeat = 1.8; } } else if (!s.past && !s.dead && h.sus) { h.sus = false; h.bos = 0.7; }
  h.bos = Math.max(0, (h.bos || 0) - dt); const g = h.sus || h.bos ? 0 : var0; h.g = g; h.w = (h.w || 0) + dt * (1 + 1.7 * v);
  [['fisA', 0.9, 0.21], ['fisB', clamp(v * 2 - 0.1, 0, 1) * 0.8, 0.34], ['fisC', clamp(v * 2 - 0.8, 0, 1) * 0.9, 0.15]].forEach(([ad, k, w], i) => { const a = h.w * w * 6.283 + i * 2.1, yak = 0.62 + 0.38 * Math.cos(a * 0.7 + i); au.dongu(ad, g * k * yak * 0.8, Math.sin(a) * 0.95, 0.97 + 0.06 * v, { lp: 1600 + 9000 * yak * (0.3 + 0.7 * z), hiz: h.sus ? 0.012 : 0.25 }); });
}
export function varliklar(au, s, t, dt) {
  if (!au.varB) return; const p = s.p, L = s.L;
  s.hunters.forEach((hu, i) => { if (Math.abs(hu.x - p.x) < 900) yirtici(au, s, hu, i, dt); });
  const n = s.nefs, g = s.shade, w = s.sur, f = s.fish, d = s.deve, q = s.sal;
  if (n) golge(au, s, 'nefs', n.x, n.y, dt, { r: 620, g: 1, big: n.big, dur: n.z.son ? false : n.seen }); if (g) golge(au, s, 'ikiz', g.x, g.y, dt, { r: 420, g: 0.9, T: 1.5 }); if (w) golge(au, s, 'kovalayan', w.x, p.y, dt, { r: 700, g: 1.25, big: 2.2, T: 1, ad: 34 });
  if (f?.on) { const k = au.kanal('balik'), u = yer(au, s, k, f.x, L.chase.y, 700, 1.3, dt); au.dongu('kabaran', 0.95, 0, 0.9 + 0.25 * u, { yol: k.in }); if (adim(k, f.x, 90)) au.smp('kabar', 0.3, { yol: k.in, rate: 0.5 }); }
  if (d && Math.abs(d.x - p.x) < 700) { const k = au.kanal('deve'), u = yer(au, s, k, d.x, d.y - 30, 640, 0.9, dt); if (u > 0) { soluk(au, k, dt, d.v > 5 ? 2 : 3.1, 'byal', 'byver', 0.34, { yol: k.in, rate: 1.34 }); if (adim(k, d.x, 27)) { au.vr('pati', 0.55, { yol: k.in, rate: 0.66 }); if (Math.random() < 0.3) au.smp('kayis', 0.07, { yol: k.in, rate: 0.7 }); } } }
  if (q && Math.abs(q.x - p.x) < 700) { const k = au.kanal('sal'), v = Math.abs(q.vx) / 88; yer(au, s, k, clamp(p.x, q.x, q.x + q.w), q.y, 500, 0.8, dt); au.dongu('kabaran', v > 0.05 ? 0.25 + 0.4 * v : 0, 0, 1.35, { k: 'sald', yol: k.in }); if (v > 0.05 && (k.gt = (k.gt || 0.6) - dt) < 0) { k.gt = rand(1.1, 2.6); au.smp(Math.random() < 0.5 ? 'gicirti' : 'kayis', 0.16, { yol: k.in, rate: rand(0.5, 0.75) }); } }
  vesvese(au, s, t, dt);
  for (const c of s.cares) if (c.kind === 'kus' && !s.cared.has(c.i) && !s.past && Math.abs(c.x - p.x) < 300) { const h = au.hal('kus'); if ((h.t = (h.t ?? 1) - dt) < 0) { h.t = rand(1.6, 3.6); au.flutter((c.x - p.x) / 300, 0.6 * (1 - Math.abs(c.x - p.x) / 300)); } }
  for (const c of L.lures) if (Math.abs(c.x - p.x) < 340) { const on = s.lureOn(c), h = au.hal('cicek' + (c.x | 0)); if (on !== h.on) { const k = 1 - Math.abs(c.x - p.x) / 340, pan = (c.x - p.x) / 300; if (h.on !== undefined) { au.smp('kumas', (on ? 0.3 : 0.2) * k, { rate: on ? 0.55 : 0.8, pan, lp: 2400 }); if (on) au.bowl(19, 0.06 * k, { pan }); } h.on = on; } }
}
