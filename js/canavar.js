// Canavarların sahnedeki hâli: ne düşündüklerini bedenleri söyler. Benzetimi değiştirmez, yalnız oynatır ve çizer
import { Hayvan, hayvanCiz } from './hayvan.js';
import { Et, etCiz } from './beden3.js';
import { bosluk, acikta } from './engel.js';
import { AV } from './avci.js';
import { lantern } from './art.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const hash = (i) => { const s = Math.sin(i * 53.3 + 9.1) * 43758.5453; return s - Math.floor(s); }, sal = (t, k = 0) => (Math.sin(t + k) + Math.sin(t * 1.618 + k * 2.3) * 0.7 + Math.sin(t * 0.414 + k * 5.1) * 0.9) / 2.6;
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
// Sahnenin ışığı: gün arkadadır, beden onun önünde karanlık durur, kıyısı parlar
export const post = (R, pal, x, o = {}) => ({ ink: css(mix(pal[2], [0, 0, 0], 0.25)), uzak: css(mix(pal[2], pal[1], 0.2)), isik: css(mix(pal[2], pal[3], 0.78)), gok: css(mix(pal[1], pal[3], 0.2)), yon: R.sunX !== undefined ? Math.sign(R.sunX - x) || 1 : 1, guc: 1.15, ...o });
// Başın kıza dönüşü: eğim ve omzunun üstünden bakış
function bak(hv, x, y, f, p) { const { N } = hv.iskelet(), k = hv.ol, dx = (p.x - x) * f - N[0] * k, dy = p.y - 24 - (y + N[1] * k); return { egim: clamp(Math.atan2(dy, Math.max(30, Math.abs(dx))), -0.9, 0.6), arka: clamp(-dx / 60, 0, 1) }; }

export function hayvanlar(R, dt, T) {
  const s = R.s, p = s.p; if (!s.dead) R.eks = null; const e = R.eks;
  for (const h of s.hunters) {
    if (h.st === 'gitti') continue; const hv = (h.hv ||= new Hayvan('sirtlan')); if (h.yat === undefined) { h.yat = h.st === 'uyku' ? 1 : 0; h.vf = h.f; }
    const lie = (h.st === 'uyku' && (h.duy || 0) < 0.75) || (h.st === 'kapan' && h.t > 3) || (h.st === 'ozgur' && h.t < 1.4); h.yat = lerp(h.yat, lie ? 1 - 0.3 * (h.duy || 0) : 0, 1 - Math.exp(-dt * (lie ? 3 : 7))); if (Math.abs(h.x - p.x) > 1600) continue;
    { // gövde duvara sığar: burnu ya da sağrısı dayanınca geri durur
      const X = e?.h === h ? e.x : h.x, on = bosluk(s, X, h.y, h.f, 58), ar = bosluk(s, X, h.y, -h.f, 40), it = on < 58 ? -(58 - on) : ar < 40 ? Math.min(40 - ar, on - 58 + 0) : 0; h.it = lerp(h.it || 0, clamp(it, -46, 46) * h.f, 1 - Math.exp(-dt * 10)); h.vx9 = h.x + h.it; }
    // dönüş: gövde bakana doğru savrulur, öbür yana geçer
    if (h.cev) { h.don = ez(h.cev < 0.5 ? h.cev * 2 : 2 - h.cev * 2); h.cf = h.f; h.vf = h.f; h.d9 = 0; } else { if (h.vf !== h.f && !h.d9) h.d9 = 1e-3; if (h.d9) { h.d9 += dt / 0.3; h.cf = h.d9 < 0.5 ? -h.f : h.f; h.don = ez(h.d9 < 0.5 ? h.d9 * 2 : 2 - h.d9 * 2); if (h.d9 >= 1) { h.d9 = 0; h.vf = h.f; h.don = 0; } } else { h.cf = h.f; h.don = lerp(h.don || 0, 0, 1 - Math.exp(-dt * 20)); } }
    if (e?.h === h) { h.cf = h.f; hv.adim(e.x, h.f, { ...e, yat: 0, don: 0, kulak: 0.8, dt }); continue; }
    const d = (p.x - h.x) * h.f, near = h.st === 'av' && Math.abs(p.y - h.y) < 40 && d > 0, ger = h.at && h.at < AV.GER ? ez(h.at / (AV.GER * 0.7)) : 0, uk = h.at > AV.GER ? clamp((h.at - AV.GER) / AV.UC, 0, 1) : 0, sic = uk ? Math.sin(uk * Math.PI) ** 0.6 : 0, pant = (h.yor || 0) * Math.sin(T * 15), tut = h.st === 'kapan' && h.t < 3 ? 1 - h.t / 3.4 : 0;
    h.sic = lerp(h.sic || 0, sic, 1 - Math.exp(-dt * 22)); h.tir = lerp(h.tir || 0, uk ? Math.cos(uk * Math.PI) * 0.42 : ger ? 0.05 * ger : 0, 1 - Math.exp(-dt * 20)); const sk = h.st === 'av' ? ez(h.sok || 0) : 0, B = hv.I || hv.o ? bak(hv, h.vx9, h.y, h.cf, p) : { egim: 0, arka: 0 };
    const O = { dt, yat: h.yat, sic: h.sic, tir: h.tir, don: h.don, cok: 0, bas: 0.1, sar: 0, cene: 0.03, yan: 0.1 + 0.08 * sal(T * 0.7), kulak: undefined, kab: 0 };
    if (h.st === 'uyku') { const u = h.duy || 0; O.bas = 0.12 - 0.85 * u; O.kulak = 0.25 - 0.9 * u; O.yan = 0.12 + 0.35 * u; O.cene = 0; } // önce kulağı uyanır, sonra başı
    else if (h.st === 'uyan') { O.cok = 0.5 - 0.3 * ez(h.t / 0.7); O.bas = -0.25 + 0.3 * B.egim; O.cene = 0.34 * ez(h.t / 0.3); O.kulak = -0.3; O.kab = 1; O.yan = 0.3; }
    else if (h.st === 'yokla') { const u = h.t; O.cok = 0.1; O.bas = u < 0.6 ? -0.42 : u < 1.4 ? 0.8 : -0.26 + 0.1 * Math.sin(T * 1.7); O.kok = u > 0.6 && u < 1.4 ? 1 : 0; O.yan = u < 0.6 ? 0.35 : u < 1.4 ? 0 : 0.5 * Math.sin(clamp((u - 1.4) / 0.9, 0, 1) * TAU); O.kulak = -0.3; } // dinler, koklar, öbür yana kulak verir
    else if (h.st === 'ara') { const u = h.t; O.cok = u < 0.9 ? 0.3 : 0.05; O.bas = u < 0.9 ? 0.72 + 0.05 * sal(T * 7) : -0.36; O.kok = u < 0.9 ? 1 : 0; O.yan = u < 0.9 ? 0.25 * Math.sin(T * 3.1) : 0.4; O.kulak = u < 0.9 ? 0.1 : -0.35; }
    else if (h.st === 'kapan') { O.cok = tut * (0.35 + 0.3 * Math.sin(T * 9)); O.bas = tut ? 0.3 + Math.sin(T * 9) * 0.55 : 0.1 + B.egim * 0.5 * (1 - h.yat); O.sar = Math.sin(T * 13) * 0.22 * tut; O.cene = tut ? 0.4 + 0.3 * Math.sin(T * 11) : 0.12 + 0.06 * Math.sin(T * 6); O.yan = tut ? 0.5 * Math.sin(T * 7) : 0.55; O.kulak = 0.7; O.tir = tut * 0.1 * Math.sin(T * 9 + 1); } // çeneye karşı geri çeker, sonra tükenir, göz göze kalırsınız
    else if (h.st === 'don') { O.bas = 0.42; O.kulak = 0.3; }
    else if (h.st === 'ozgur') { O.bas = h.t < 1.4 ? -0.3 : 0.3; O.yan = h.t < 2.6 ? 0.7 : 0.1; O.kulak = 0.2; }
    else if (ger) { O.cok = 1.05 * ger + 0.07 * Math.sin(T * 34) * ger; O.bas = 0.36 * ger; O.cene = 0.06 + 0.2 * ger; O.kulak = 0.75; O.kab = 1; } // atlamadan önce sağrısını oynatır
    else if (h.at) { O.bas = lerp(-0.1, 0.35, uk); O.cene = 0.35 + 0.6 * sic; O.kulak = 1; O.kab = 1; }
    else if (h.top) { const u = h.top / AV.TOP; O.cok = 0.75 * u; O.bas = 0.2; O.sar = Math.sin(T * 24) * 0.2 * u; O.cene = 0.25; } else if (h.ust > 0.25) { O.bas = Math.min(-0.6, B.egim); O.sar = 0.05 * sal(T * 3); O.cene = 0.1 + 0.34 * Math.max(0, sal(T * 2.1)); O.kulak = 0.6; O.kab = 1; O.tir = 0.12; }
    else if (sk > 0.05) { O.cok = 0.72 * sk; O.bas = 0.12 + (h.don9 ? 0.2 : 0.38) * sk; O.cene = 0; O.kulak = h.don9 ? -0.25 : 0.35; O.yan = 0.06; O.kab = 0.7; }
    else if (h.kay) { O.cok = 0.5; O.bas = -0.3; O.cene = 0.25; O.kulak = 0.5; } else { O.cok = near ? clamp((260 - d) / 120, 0, 1) * 0.3 + 0.06 * pant : 0.05 * pant; O.bas = near ? 0.26 + B.egim * 0.2 : 0.1; O.cene = 0.14 + (h.yor || 0) * (0.24 + 0.08 * Math.sin(T * 15)) + (near ? clamp((150 - d) / 90, 0, 1) * 0.3 : 0); O.kulak = 0.55; }
    if (B.arka > 0.3 && !h.at && ['av', 'kapan', 'yokla'].includes(h.st)) O.yan = lerp(O.yan, 1.15, B.arka);
    const f0 = Math.floor(hv.ph + 0.5); hv.adim(h.vx9, h.cf, O); if (hv.gal > 0.5 && !h.at && Math.floor(hv.ph + 0.5) !== f0) R.burst('dust', h.vx9 + h.cf * 12, h.y, 2, { v: 22, r: 1.7, w: 8, spread: 3 });
    if (h.kay && Math.random() < dt * 60) R.burst('dust', h.x + h.f * 24, h.y, 1, { v: 40, r: 2.4, w: 26, spread: 2.6 });
  }
  const w = s.well; if (!w.on) R.kov = null; else { // aslan: kovalar, kuyunun ağzında durur, aşağı bakar
    const hv = (R.kov ||= new Hayvan('aslan')); if (e?.kov) hv.adim(e.x, 1, { ...e, kulak: 1, dt }); else {
      const X = kuyuX(R, w.x), d = p.x - w.x, stop = w.st || p.y > R.L.well.y + 20, sic = stop ? 0 : ez((92 - d) / 50); R.kur = stop ? (R.kur || 0) + dt : 0; const u = R.kur % 6.4, kuk = stop ? ez((u - 4.1) / 0.5) * (1 - ez((u - 5.5) / 0.6)) : 0;
      hv.adim(X, 1, stop ? { dt, cok: 0.42 - 0.3 * kuk + 0.08 * sal(T * 0.8), bas: lerp(0.86 + 0.07 * sal(T * 0.9), 0.1, kuk), cene: 0.08 + 0.05 * Math.sin(T * 2.2) + 0.75 * kuk, yan: 0.14 + 0.25 * sal(T * 0.5), kulak: 0.3 + 0.5 * kuk, sar: 0.05 * kuk * Math.sin(T * 27) } : { dt, sic, tir: 0.22 * sic, bas: 0.06, cene: 0.16 + 0.1 * Math.sin(T * 8) + 0.6 * sic, kulak: 0.7, yan: 0.08 }); if (stop && Math.random() < dt * (kuk > 0.5 ? 14 : 0.9)) { const a = hv.agiz(X, R.L.well.y, 1); R.burst('breath', a[0], a[1], 1, { v: 18, r: 0.8, life: 1.1 }); }
      const f0 = R.kovp ?? 0, f1 = Math.floor(hv.ph * 2); if (hv.gal > 0.5 && f1 !== f0) R.burst('dust', w.x + (f1 % 2 ? 24 : -22), R.L.well.y, 3, { v: 34, r: 2.2, w: 12, spread: 3 }); R.kovp = f1; } }
}
// aslanın ön ayağı kuyunun ağzında durur, boşluğa basmaz
const kuyuX = (R, x) => Math.min(x, R.L.well.x - 80 - 31);
const goz = (pal, T, k = 0) => css(mix(pal[3], [255, 214, 140], 0.45), 0.95);
export function avciCiz(R, c, x0, x1, pal, T, h) {
  if (!h || !h.hv?.o || h.x < x0 - 200 || h.x > x1 + 200 || (h.ozel === 2 && (R.elH || 0) < 0.02)) return; const e = R.eks?.h === h ? R.eks : null, X = e ? e.x : h.vx9 ?? h.x, uyur = h.yat > 0.6 && !(h.duy > 0.22) && h.st === 'uyku'; c.save(); if (h.ozel === 2) c.globalAlpha *= R.elH;
  if (!e && h.hz > 1) { c.save(); c.globalAlpha *= 0.5 * (1 - h.hz / 44); c.fillStyle = '#000'; c.beginPath(); c.ellipse(h.x, h.y - 0.6, 33 - h.hz * 0.3, 2.4, 0, 0, TAU); c.fill(); c.restore(); }
  acikta(c, R.s, X, 110); hayvanCiz(c, h.hv, X, h.y - (e ? 0 : h.hz || 0), h.cf ?? h.f, post(R, pal, X, { goz: uyur ? null : goz(pal, T), parla: h.st === 'av' || h.st === 'uyan' ? 0.55 : 0.3, kis: h.st === 'uyku' ? 0.2 + 0.3 * (h.duy || 0) : h.st === 'kapan' ? 0.62 : 0.46, havada: h.hz > 1 })); c.restore();
  // soluğu: yorgunken sık, uyurken seyrek
  const a = h.hv.agiz(X, h.y - (h.hz || 0), h.cf ?? h.f); if (h.yor > 0.4 && h.st === 'av' ? Math.random() < 0.09 * h.yor : h.yat > 0.8 ? Math.random() < 0.02 : h.st === 'uyan' || h.st === 'yokla' || h.sok > 0.5 ? Math.random() < 0.035 : false) R.burst('breath', a[0], a[1], 2, { v: h.yat > 0.8 ? 8 : 20, r: h.yat > 0.8 ? 0.6 : 0.8, life: 1.1 });
}
export function aslanCiz(R, c, x0, x1, pal, T) {
  const k = R.L.well, w = R.s.well; if (!w.on || !R.kov?.o || w.x < x0 - 200 || w.x > x1 + 200) return; const e = R.eks?.kov ? R.eks : null, X = e ? e.x : kuyuX(R, w.x); c.save(); c.globalAlpha *= ez(R.bel?.kov?.a ?? 1); hayvanCiz(c, R.kov, X, k.y, 1, post(R, pal, X, { goz: goz(pal, T), parla: 0.6, kis: 0.42 })); c.restore();
}
// Çözdüğün avcı seni uzaktan izler
export function serbestCiz(R, c, x, y, pal, T, dt) { const h = (R.serbest ||= new Hayvan('sirtlan')); h.adim(0, 1, { v: 0, dt, bas: -0.12 + 0.05 * sal(T * 0.5), yan: 0.5, kulak: -0.2, cene: 0.02 }); hayvanCiz(c, h, x, y, 1, post(R, pal, x, { goz: goz(pal, T), parla: 0.3 })); }

// Lamba odası. Yakından tutulan ışık duvara dev gölgeler düşürür; bırakılınca sahipleri görünür: deve, at, koyun
export function lambaHayvan(R, c, x0, x1, pal, T, dt) {
  const m = R.L.lamp, s = R.s; if (m.x1 < x0 || m.x > x1) return; const k = ez(s.lampT);
  for (const b of m.beasts) if (b.x > x0 - 260 && b.x < x1 + 260) {
    const hv = (b.hv ||= [new Hayvan(['deve', 'at', 'koyun'][b.k]), b.k === 2 ? new Hayvan('koyun') : null]), f = b.x > s.p.x ? -1 : 1, near = clamp(1 - Math.abs(s.p.x - b.x) / 190, 0, 1), kork = s.dead && s.cause === 'beast' ? clamp(s.dead / 0.7, 0, 1) : 0; b.f = lerp(b.f ?? f, f, 0.03); b.n = lerp(b.n || 0, near, 0.08); const ot = ez(sal(T * 0.33, b.k * 3) * 1.6 + 0.5), dr = ez((b.n - 0.3) * 2);
    hv[0].adim(0, 1, { v: 0, dt, bas: (1 - k) * (-0.3 * b.n + 0.1 * sal(T * 0.6, b.k)) + k * lerp(lerp(0.1, [1.5, 1.35, 1.1][b.k], ot), -0.05, dr), cene: (1 - k) * (0.14 + b.n * 0.5 + 0.06 * sal(T * 2)) + k * Math.max(0, Math.sin(T * 5)) * 0.1, yan: k * (0.2 + 0.5 * dr), kulak: k * -0.2 * dr });
    const sx = Math.sign(b.f) || 1; b.gz = null;
    if (k < 1) { const u = 1.5 + b.n * 0.55 + kork * 0.9, w = Math.sin(T * 7 + b.k) * 0.03, sk = (w - sx * 0.16) * -1, kx = sx * u * lerp(1, 0.67 * hv[0].ol, k), ky = u * 1.42 * lerp(1, 0.47 * hv[0].ol, k); c.save(); c.translate(b.x, m.y + 2); c.transform(1, 0, sk, 1, 0, 0); c.scale(kx, ky); c.globalAlpha = (1 - k) * 0.97; hayvanCiz(c, hv[0], 0, 0, 1, { ink: '#010101', kar: 1, olcek: 1, cozum: 0.3 }); c.restore(); b.gz = hv[0].gozler().slice(0, 1).map(([X, Y]) => [b.x + kx * X + sk * ky * Y, m.y + 2 + ky * Y, u]); }
    if (k > 0) { c.save(); c.globalAlpha = k; hayvanCiz(c, hv[0], b.x, m.y, sx, post(R, pal, b.x, { yon: 1, goz: 'rgba(255,240,214,.9)' })); if (hv[1]) { hv[1].adim(0, 1, { v: 0, dt, bas: 1.05 + 0.12 * sal(T * 0.7), cene: Math.max(0, Math.sin(T * 6)) * 0.12 }); hayvanCiz(c, hv[1], b.x + 34, m.y, -sx, post(R, pal, b.x, { yon: 1, olcek: 0.4, goz: 'rgba(255,240,214,.9)' })); } c.restore(); }
  }
  if (k > 0) { const ax = m.x1 - 60, hv = (R.yatan ||= new Hayvan('aslan')); if (ax > x0 - 200 && ax < x1 + 200) { hv.adim(0, 1, { v: 0, dt, yat: 1, bas: -0.5 + sal(T * 0.4) * 0.16, yan: 0.3 + 0.2 * sal(T * 0.3, 2), cene: Math.max(0, sal(T * 0.31) - 0.62) * 2.2, kulak: 0 }); c.save(); c.globalAlpha = k; hayvanCiz(c, hv, ax, m.y, -1, post(R, pal, ax, { yon: 1, goz: goz(pal, T), kis: 0.28 })); c.restore(); } } // kuyuya kadar kovalayan aslan da oradadır, yatar
}
export function lambaGoz(R, c, a, T) { const s = R.s; for (const b of R.L.lamp.beasts) for (const [x, y, u] of b.gz || []) { if (Math.abs(b.x - s.p.x) > 420) continue; const kap = (T * 0.23 + b.k * 0.37) % 1 < 0.04 ? 0.1 : 1, q = a * (0.45 + 0.35 * b.n + 0.1 * sal(T * 1.7, b.k)); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= q * 0.5; lantern(c, x, y, 9 * u, '255,170,90'); c.restore(); c.fillStyle = `rgba(255,208,140,${q})`; c.beginPath(); c.ellipse(x, y, 3.2 * u, 1.6 * u * kap, 0.25 * (b.f < 0 ? -1 : 1), 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.85)'; c.beginPath(); c.ellipse(x, y, 0.6 * u, 1.1 * u * kap, 0, 0, TAU); c.fill(); } }

// Kuyudaki iki fare: biri gece, biri gündüz. Zincirin başını kemirirler, arada durup dinlerler
const fe = new Et();
function fare(c, x, y, f, a, T, i, r, kemir) {
  const u = (T * 0.21 + i * 0.43) % 1, dur = ez((u - 0.72) / 0.05) * (1 - ez((u - 0.93) / 0.05)), ke = (1 - dur) * kemir, h = Math.sin(T * 27 + i) * 0.55 * ke, ns = Math.sin(T * 31) * 0.12 * dur, n = Math.sin(T * 3.1 + i) * 0.35, e = fe.sil().don(0.16, 0, 0.08), m = [1.7, 0, 0, -1, 0], k = [0, 0.25, 0.25, 0, 0], B = [6.8 - dur * 1.4, -6.6 - dur * 3.4 + h * 0.5], ba = lerp(0.42, -0.25, dur) + h * 0.16, P = (px, py, z = 0) => [B[0] + px * Math.cos(ba) - py * Math.sin(ba), B[1] + px * Math.sin(ba) + py * Math.cos(ba), z];
  e.zincir([[-7.4, -4.4, 0], [-4, -5.8 - n * 0.3, 0], [0.4, -6.2 - dur, 0], [4, -6 - dur * 2, 0], B], [3.6, 4.9 + n * 0.2, 4.3, 3.2, 2.6], m); e.kas([-3.4, -3.6, 3], [-1.4, -2.2, 3.4], 3, 2, m); e.kas([-3.4, -3.4, 0], [3, -3.6, 0], 3.2, 2.6, [2, 0.05, 0, -0.6, 0]);
  e.zincir([P(0, 0), P(2.6, 0.3), P(5, 1 + ns)], [2.7, 2, 0.95], [0.9, 0, 0, -1, 0]); e.kas(P(5.4, 0.9 + ns), P(5.7, 1.1 + ns), 0.5, 0.45, [0, 0.2, 0.9, 0, 0]); e.kas(P(4.2, 1.9), P(4.5, 2.7), 0.5, 0.25, [0, 0.9, 0.6, 0, 0]);
  for (const z of [-1, 1]) { const q = P(-0.8, -2.3, 1.7 * z); e.kas(q, [q[0] - 0.9, q[1] - 1.7, q[2] + z * 0.5], 0.8, 1.35, [0.3, 0.1, 0, 0, 0]); e.oyuk([q[0] - 0.3, q[1] - 0.8, q[2] + 1], [q[0] - 0.9, q[1] - 1.7, q[2] + 1.4], 0.7, 0.9, 0.9, -0.3); e.zincir([[3.6, -4.6 - dur, 1.8 * z], [5.4, -2.6 - dur * 2.4, 2 * z], [7.6 - dur, -2.4 - dur * 3.4 + h * 0.5, 1.4 * z]], [1.5, 0.9, 0.5], [0.8, 0, 0, 1, 0]); e.zincir([[-2, -1.6, 3.2 * z], [0.6, -0.5, 3.4 * z], [2.6, -0.5, 3.4 * z]], [1, 0.6, 0.45], k); }
  { const K = [[-10.6, -3.4, 0]]; let w = 2.9 + n * 0.1; for (let j = 0; j < 9; j++) { w -= (j < 4 ? 0.2 : -0.05) + Math.sin(T * 1.9 + i * 2 - j * 0.5) * 0.09; K.push([K[j][0] + Math.cos(w) * 2.6, K[j][1] + Math.sin(w) * 2.6, 0]); } e.zincir(K, K.map((_, j) => 1 - j * 0.088), k); }
  c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(a); etCiz(c, e, { ...r, L: [0.5 * f, -0.85], T, ben: [0, -5], kay: 1.5 }); const g = e.yer(P(1.5, -0.9, 2.2)); c.fillStyle = '#060404'; c.beginPath(); c.arc(g[0], g[1], 0.72, 0, TAU); c.fill(); c.fillStyle = r.gz; c.beginPath(); c.arc(g[0] + 0.24, g[1] - 0.25, 0.24, 0, TAU); c.fill(); c.strokeStyle = r.isik; c.globalAlpha *= 0.45; c.lineWidth = 0.14; c.beginPath(); for (let j = 0; j < 4; j++) { const q = P(4.6, 1 + ns), b = ba - 0.9 + j * 0.55 + ns; c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[0] + Math.cos(b) * 2, q[1] + Math.sin(b) * 2, q[0] + Math.cos(b + 0.3) * 4.2, q[1] + Math.sin(b + 0.3) * 4.2); } c.stroke(); c.restore();
}
export function fareler(R, c, pal, T) {
  const k = R.L.well, sun = pal[3], ke = R.s.well.st < 2 ? 1 : 0; fare(c, k.x - 8.2, k.y + 4.6, 1, 0.5, T, 0, { ink: '#060506', uzak: css(mix(pal[2], pal[1], 0.15)), isik: css(mix(pal[2], sun, 0.9)), gok: css(pal[1]), gz: '#ffe9bd' }, ke); fare(c, k.x + 15, k.y + 15.6, -1, -0.32, T, 1, { ink: '#8f887c', uzak: '#6c655c', isik: '#fffaf0', gok: '#cfc8ba', gz: '#ffffff' }, ke);
}
// Kuyunun dibinde bekleyen: bütünü görünmez. Islak diş etleri, sıra sıra diş, soluk alan bir boğaz
const ae = new Et();
export function dipAgzi(R, c, pal, T) {
  const k = R.L.well, s = R.s, p = s.p, olu = s.dead && s.cause === 'maw', y = k.floor, yak = clamp((p.y - k.y) / (k.floor - k.y), 0, 1), op = olu ? 1 - ez(s.dead / 0.16) * 1.25 : 0.55 + 0.16 * sal(T * 0.9) + 0.35 * yak, e = ae.sil().don(0, 0, 0.3), ET = [0, -0.1, 0.8, 0, 0], DI = [0, 0.3, 0.6, 0, 0];
  const g = c.createRadialGradient(k.x, y - 6, 3, k.x, y - 10, 96); g.addColorStop(0, `rgba(168,40,26,${0.34 + 0.16 * Math.sin(T * 1.3) + 0.2 * yak})`); g.addColorStop(0.45, 'rgba(90,16,12,.3)'); g.addColorStop(1, 'rgba(30,6,6,0)'); c.fillStyle = g; c.fillRect(k.x - 80, y - 106, 160, 108);
  // halka halka diş: önü yakında, arkası karanlıkta; soluk aldıkça açılır, yaklaştıkça esner
  const hal = (rx, rz, y0, r, n, boy, ic, kd, m, dm) => { const P = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU; P.push([Math.cos(a) * rx, y0 + Math.sin(a * 3 + T * 0.8) * 0.8, Math.sin(a) * rz]); } e.zincir(P, P.map((_, i) => r * (0.88 + 0.24 * hash((i % 22) + kd))), m); for (let i = 0; i < n; i++) { if (hash(i * 7 + kd) < 0.12) continue; const a = (i + 0.3 * hash(i + kd)) / n * TAU, c9 = Math.cos(a), s9 = Math.sin(a), h = boy * (0.62 + 0.6 * hash(i * 3 + kd)), B = [c9 * rx, y0 - r * 0.5, s9 * rz], U = [B[0] * (1 - ic), B[1] - h, B[2] * (1 - ic)]; e.zincir([B, [lerp(B[0], U[0], 0.3), lerp(B[1], U[1], 0.55), lerp(B[2], U[2], 0.3)], U], [boy * 0.095, boy * 0.07, 0.2], dm); } };
  const ac = clamp(op, -0.7, 1.1); hal(54 + 15 * ac, 40 + 8 * ac, 4 - 5 * ac, 10, 25, 30, 0.3 - 0.2 * ac + (olu ? 0.45 : 0), 1, ET, DI); hal(40 + 13 * ac, 28 + 7 * ac, 6, 8, 19, 20, 0.35, 40, [0, -0.4, 0.8, 0, 0], [0, 0.1, 0.4, 0, 0]);
  c.save(); c.translate(k.x, y); c.beginPath(); c.rect(-80, -130, 160, 131); c.clip(); etCiz(c, e, { ink: '#070203', uzak: '#1c0807', isik: css(mix(pal[3], [255, 120, 90], 0.35)), gok: '#7a1c12', kemik: '#c9b596', L: [0.15, -1], T, guc: 0.62, islak: 0.4, yer: 1, kay: 0.5 }); c.restore();
}
// Çıngıraklı keçi: otlar, başını kaldırır, sana bakar
export function keciCiz(R, c, x, y, pal, T) { y -= 9.5; // arkadaki çimin üstünde durur
  const h = (R.keci ||= {}), k = Math.round(x), hv = (h[k] ||= new Hayvan('keci')), dt = clamp(T - (hv.T9 ?? T), 0, 0.05); hv.T9 = T; const ot = ez(sal(T * 0.4, k) * 1.8 + 0.4), f = -1; hv.adim(0, 1, { v: 0, dt, bas: lerp(-0.05, 1.5, ot), yan: 0.55 * (1 - ot), cene: Math.max(0, Math.sin(T * 7)) * 0.14, kulak: 0 }); hayvanCiz(c, hv, x, y, f, post(R, pal, x, { goz: 'rgba(255,240,214,.9)' })); const g = hv.et.yer(hv.bas(-1, 9)), K = hv.ol; c.fillStyle = '#c79a4a'; c.beginPath(); c.moveTo(x + f * K * g[0] - 1.2, y + K * g[1]); c.lineTo(x + f * K * g[0] + 1.2, y + K * g[1]); c.lineTo(x + f * K * g[0] + 1.9, y + K * g[1] + 3); c.lineTo(x + f * K * g[0] - 1.9, y + K * g[1] + 3); c.fill(); }
