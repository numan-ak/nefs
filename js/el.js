// Yukarıdaki: yolun başında görünmeyen biri üç kez yardım eder. Yolun sonunda o günü yukarıdan yeniden görürsün.
// Aşağıda yürüyen, oyuncunun o gün gerçekten yürüdüğü yoldur. Dün yalnız nefes tutulurken akar.
import { gurultu } from './avci.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), toward = (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));
// Odanın ölçüsü ikisinde de aynıdır: başlangıca göre uzaklıklar
export const O = { kol: 300, kapi: 340, dur2: 560, av: 830, cur: [1000, 1064], delik: [1290, 1356], duvar: 1334, son: 1560, kat: 170 };

export function elBas(s) {
  const L = s.L; if (!L.el1) return;
  s.e1 = { k: 0, t: 0, kay: [[], [], [], []], n: 0, bos: 0, fig: null }; s.e2 = { k: 0, seg: 0, i: 0, t: 0, g: null, bek: false, yer: 0 };
  s.h1 = s.hunters.find((h) => h.ozel === 1); s.h2 = s.hunters.find((h) => h.ozel === 2);
  const bitti = (R, no, h) => { s.flags['el' + no] = s.flags['cur' + no] = true; h.st = 'gitti'; h.x = -1e6; const c = sandik(s, no); c.x = R.x + O.delik[0] + 1; c.y = (no === 1 ? R.y : R.y + O.kat) - c.h; }; // odanın sağında doğana olanlar olmuştur
  if (s.p.x > L.el1.x + O.duvar + 20) { bitti(L.el1, 1, s.h1); s.e1.k = 9; } if (s.p.x > L.el2.x + O.son) { bitti(L.el2, 2, s.h2); s.flags.el3 = true; s.e2.k = 6; }
}
const sandik = (s, n) => s.crates.find((c) => c.el === n);

export function elAdim(s, dt) {
  const L = s.L; if (!L.el1) return; const p = s.p;
  if (p.x > L.el1.x - 200 && p.x < L.el1.x + O.son + 200) ilk(s, L.el1, dt); else if (p.x > L.el2.x - 200 && p.x < L.el2.x + O.son + 500) son(s, L.el2, dt);
}

// ── O gün: sen aşağıdasın
function ilk(s, R, dt) {
  const p = s.p, e = s.e1, h = s.h1, c = sandik(s, 1), d = p.x - R.x; if (d < 0) return;
  if (e.k < 9) yaz(s, R, e, dt); if (e.fig && (e.fig.t += dt) > 1.1) e.fig = null;
  if (e.k === 0) { e.t = d > O.kapi - 90 && p.ground ? e.t + dt : 0; if (e.t > 1.5) { e.k = 1; e.t = 0; s.flags.el1 = true; e.fig = { x: O.kol, t: 0 }; s.emit('elkol', { x: R.x + O.kol }); s.emit('elsoz', { n: 1 }); } }
  else if (e.k === 1 && d > O.dur2 - 20) { e.k = 2; e.t = 0; h.st = 'uyan'; h.t = 0; s.emit('hirla', { x: h.x, k: 1 }); }
  else if (e.k === 2) { const o = e.t; e.t += dt; h.t += dt; if (h.st === 'uyan' && h.t > 0.75) { h.st = 'yokla'; h.t = 0; }
    if (e.t < 2.1 && e.t > 1.3 && h.st === 'yokla') h.x -= 38 * dt; for (const v of [2.1, 2.5, 2.85]) if (o < v && e.t >= v) { s.emit('elvur', { x: R.x + 1032, y: R.y - O.kat }); e.fig = { x: 1020, t: 0 }; }
    if (e.t > 2.5 && h.st === 'yokla') { h.st = 'av'; h.f = 1; h.v = 0; s.emit('beast', { x: h.x }); } if (h.st === 'av') kos(h, R.x + 1032, dt);
    if (dus(s, h, R, 'cur1')) { e.k = 3; e.t = 0; } }
  else if (e.k === 3) { dusus(h, R, dt); e.t += dt; if (e.t > 0.9 && !e.dedi) { e.dedi = true; s.emit('elsoz', { n: 2 }); } if (d > 1100) { e.k = 4; e.t = 0; s.emit('drag', { x: c.x }); } }
  else if (e.k === 4) { dusus(h, R, dt); if (c.y < R.y - 100 && !c.vy) c.x += 62 * dt; if (c.y + c.h > R.y - 2) { e.k = 5; e.t = 0; s.emit('elsoz', { n: 3 }); } }
  else if (e.k === 5 && d > O.duvar + 110 && p.ground) { e.k = 9; L_izim(s, e); }
  if (h.st !== 'gitti' && h.st !== 'dus' && e.k < 3 && Math.abs(h.x - p.x) < 44 && Math.abs(p.y - h.y) < 40) s.die('beast');
}
function yaz(s, R, e, dt) { // yürüdüğün yol, oyalandığın anlar olmadan saklanır
  if (e.k === 2) return; if (++e.n % 4) return; const p = s.p, dur = Math.abs(p.vx) < 5 && p.ground && p.state === 'free'; e.bos = dur ? e.bos + 1 : 0; if (e.bos > 5) return;
  const q = e.kay[e.k <= 1 ? e.k : e.k < 5 ? 2 : 3]; if (q.length < 900) q.push([Math.round(p.x - R.x), Math.round(p.y - R.y), p.face, Math.round(p.vx), Math.round(p.vy), p.ground ? 1 : 0, p.low ? 1 : 0]);
}
function L_izim(s, e) { if (e.kay.every((q) => q.length > 3)) { s.L.izim = e.kay; s.emit('izim', { kay: e.kay }); } }
export const izGecerli = (k) => Array.isArray(k) && k.length === 4 && k.every((q) => Array.isArray(q) && q.length > 3 && q.length <= 900 && q.every((v) => Array.isArray(v) && v.length === 7 && v.every(Number.isFinite)));

// Kayıt yoksa (oda atlandıysa) aynı yolu sıradan biri yürür
export function girdi1(s) {
  const d = s.p.x - s.L.el1.x, e = s.e1; if (e.k === 2 || (e.k === 3 && e.t < 0.6)) return { x: 0 }; if (e.k === 4 || (e.k === 3 && d > 1190)) return { x: d < 1200 ? 1 : 0 };
  return { x: 1, jump: (d > O.cur[0] - 10 && d < O.cur[1] + 4) || (d > O.delik[0] - 26 && s.p.vy <= 0 ? Math.floor(s.time * 3) % 2 === 0 : false) || (!s.p.ground && s.p.vy < 0) };
}
function hazir(s) {
  const L = s.L; if (izGecerli(L.izim)) return L.izim; if (L.izim0) return L.izim0;
  const q = new s.constructor(L, { cp: L.checkpoints.filter((c) => c.x <= L.el1.x + 1).at(-1).i }); let n = 0; while (q.e1.k < 9 && n++ < 120 * 40 && !q.deaths) { q.step(girdi1(q)); q.events.length = 0; }
  L.izim0 = q.e1.kay; L.izim = undefined; return L.izim0;
}

// ── Yolun sonu: aynı gün, bu kez yukarıdan
function son(s, R, dt) {
  const p = s.p, e = s.e2, h = s.h2, F = R.y + O.kat, c = sandik(s, 2), d = p.x - R.x; if (d < -60) return;
  if (!e.kay) { e.kay = hazir(s); e.g = { x: R.x + e.kay[0][0][0], y: F, f: 1, vx: 0, vy: 0, g: true, s: 'free', low: false, kn: 0, n: 0 }; }
  const l = s.levers.find((q) => q.id === 'el2'); if (l.on && !s.flags.el2) { s.flags.el2 = true; s.emit('elsoz2', { n: 2 }); }
  const cd = c.y + c.h > F - 3 && !c.vy; if (cd && !e.cd) { e.cd = true; if (e.adim) s.emit('elsoz2', { n: 4 }); } e.adim = true;
  if (s.past) { if (!e.gor) { e.gor = true; s.emit('elsoz2', { n: 1 }); } dun(s, R, e, h, F, cd, dt); }
  if (e.k === 5) { // sıra sende: senin kapını açacak kol da burada değil
    const K = R.x + R.kapi; e.yer = !s.flags.el3 && p.ground && Math.abs(p.vx) < 12 && K - p.x < 170 && p.x < K ? e.yer + dt : s.flags.el3 ? e.yer + dt : 0;
    if (!s.flags.el3 && e.yer > 1.9) { s.flags.el3 = true; e.yer = 0; s.emit('elkol', { x: K - 40 }); } else if (s.flags.el3 && e.yer > 1.7 && !e.son) { e.son = true; s.emit('elsoz2', { n: 5 }); }
  }
}
function dun(s, R, e, h, F, cd, dt) {
  const p = s.p, g = e.g, q = e.kay[e.seg];
  // kız: kayıttaki yolu yürür, yardım bekleyen yerde bekler
  if (e.k < 4) {
    e.i += 30 * dt; const n = q.length - 1, i = Math.min(n, Math.floor(e.i)), a = q[i], b = q[Math.min(n, i + 1)], u = Math.min(1, e.i - i); e.bek = e.i >= n;
    g.x = R.x + a[0] + (b[0] - a[0]) * u; g.y = F + a[1] + (b[1] - a[1]) * u; g.f = a[2]; g.vx = e.bek ? 0 : a[3]; g.vy = e.bek ? 0 : a[4]; g.g = e.bek || !!a[5]; g.low = !!a[6] || (e.bek && e.seg === 1);
    const kapi = s.gates.find((k) => k.ids[0] === 'el2'), yol = e.seg === 0 ? kapi.k > 0.7 : e.seg === 1 ? h.st === 'dus' || h.st === 'gitti' : e.seg === 2 ? cd : true;
    if (e.bek && yol) { if (e.seg < 3) { e.seg++; e.i = 0; } else { e.k = 4; e.t = 0; g.low = false; } }
  } else if (e.k === 4) { // çıkmadan önce durur, başını kaldırır: yukarıda kimseyi görmez
    e.t += dt; g.vx = 0; g.vy = 0; g.g = true; if (e.t > 0.5) { g.f = Math.sign(p.x - g.x) || 1; g.yukari = clamp((e.t - 0.6) / 0.6, 0, 1); } if (e.t > 1.9) { e.k = 5; s.emit('elsoz2', { n: 3 }); }
  } else { e.t += dt; g.yukari = Math.max(0, g.yukari - dt); g.f = 1; g.vx = 86; g.x = Math.min(R.x + O.son - 8, g.x + 86 * dt); if (g.x >= R.x + O.son - 8) g.gitti = true; }
  // canavar: uyurken kızın ayak sesine, uyanınca en yüksek sese gider. Yukarıdan gelen sesi de duyar
  if (h.st === 'gitti') return; if (h.st === 'dus') return dusus(h, { y: F }, dt); h.t += dt; const ses = gurultu(s), ust = p.x - h.x;
  if (h.st === 'uyku') { h.duy = clamp((h.duy || 0) + ((e.seg === 1 && e.bek) || (ses > 0.4 && Math.abs(ust) < 230) ? 1.6 : -0.4) * dt, 0, 1); if (h.duy >= 1) { h.st = 'uyan'; h.t = 0; s.emit('hirla', { x: h.x, k: 1 }); } return; }
  if (h.st === 'uyan') { if (h.t > 0.75) { h.st = 'yokla'; h.t = 0; } return; }
  if (ses > 0.4 && p.x > R.x - 40 && p.x < R.x + O.duvar) { h.hd = clamp(p.x, R.x + 420, R.x + 1180); if (!(h.ht > 0)) s.emit('beast', { x: h.x }); h.ht = 1.5; } else h.ht = Math.max(0, (h.ht || 0) - dt);
  if (h.ht > 0) { h.st = 'av'; h.sok = 0; h.ust = Math.abs(h.hd - h.x) < 16 ? (h.ust || 0) + dt : 0; kos(h, h.hd, dt); }
  else { h.st = 'av'; h.ust = 0; h.sok = 1; h.sf = (h.sf || 0) + dt; const dn = (h.don9 = h.sf % 1.6 > 1.1), to = g.x - h.x; if (Math.abs(to) > 8) h.f = Math.sign(to); h.v = toward(h.v, dn ? 0 : h.f * 40, 260 * dt); h.x += h.v * dt; }
  if (dus(s, h, { x: R.x, y: F }, 'cur2')) return; if (Math.abs(h.x - g.x) < 46 && Math.abs(h.y - g.y) < 60 && e.k < 4) { s.emit('elyit', { x: g.x }); s.die('vex'); }
}
function kos(h, tx, dt) { const yol = tx - h.x; if (Math.abs(yol) > 12) h.f = Math.sign(yol); h.v = toward(h.v, Math.abs(yol) > 12 ? h.f * 178 : 0, (Math.sign(h.v) === h.f ? 460 : 700) * dt); h.x += h.v * dt; }
function dus(s, h, R, ad) { const d = h.x - R.x; if (d < O.cur[0] + 6 || d > O.cur[1] - 6) return false; h.st = 'dus'; h.t = 0; h.vy = 30; h.x = R.x + (O.cur[0] + O.cur[1]) / 2; s.flags[ad] = true; s.emit('cokus', { x: h.x, y: R.y }); return true; }
function dusus(h, R, dt) { if (h.st !== 'dus') return; h.t += dt; h.vy += 900 * dt; h.y += h.vy * dt; if (h.y > R.y + 300) { h.st = 'gitti'; h.x = -1e6; } }
