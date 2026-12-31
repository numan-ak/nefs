// Çocuğun kökü: o gün yukarı yetişemeyen bir çocuk vardı. Ona basamak olan sandık, bugün sana sarkan bir kök bırakır
import { line, disc } from './art.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
// Çocuğun yolu: yerde, sandıkta, dalda, duvarın tepesinde; sonra kökü sarkıtır
const Z = { san: 0.7, dal: 1.35, tepe: 2.2, son: 3.1 };
export const kokBas = (s) => { const D = s.L.kok; s.kk = D ? { t: 0, ust: false, son: false } : null; if (D && s.p.x > D.d) { s.kk.t = Z.son; s.kk.son = s.flags.kok = true; } };
export function kokAdim(s, dt) {
  const D = s.L.kok, k = s.kk, p = s.p; if (!D || p.x < D.x - 700 || p.x > D.d + 500) return; const c = s.crates[s.L.marks.wish2C];
  if (k.son && !s.past && !k.iki && Math.abs(c.x - c.P.x) > 34) { k.iki = true; s.emit('ikigun', {}); }
  if (k.son || !s.past) return; const altta = Math.abs(c.x + c.w / 2 - D.x) < 30 && Math.abs(c.y + c.h - D.y) < 4; if (!k.t && !altta) return;
  if (!k.t && (p.push || p.pull)) return; if (!k.t) s.emit('cocukcik', { x: D.x }); k.t += dt; k.ust = k.t < Z.dal; if (k.t >= Z.son) { k.son = true; s.flags.kok = true; s.emit('kok', { x: D.d, y: D.ust }); }
}
const dalUcu = (D) => [D.d + 4, D.ust - 7];
function agac(c, D, ink, isik, T, past, R) {
  const sal = R.ruzgar(D.x) * 1.4, [ux, uy] = dalUcu(D); c.fillStyle = c.strokeStyle = ink; c.lineCap = c.lineJoin = 'round';
  // gövde: köke doğru açılır, dalı duvara uzanır
  c.beginPath(); c.moveTo(D.x + 12, D.y + 2); c.quadraticCurveTo(D.x + 17, D.y - 8, D.x + 12, D.y - 40); c.quadraticCurveTo(D.x + 10, D.y - 92, D.x + 24, D.y - 118); c.lineTo(D.x + 34, D.y - 112); c.quadraticCurveTo(D.x + 24, D.y - 70, D.x + 27, D.y - 34); c.quadraticCurveTo(D.x + 28, D.y - 8, D.x + 40, D.y + 2); c.fill();
  const kal = past ? 1 : 1.25; c.lineWidth = 7 * kal; c.beginPath(); c.moveTo(D.x + 27, D.y - 112); c.bezierCurveTo(D.x + 60, D.y - 152, D.x + 96, uy + 26, ux - 16, uy + 9); c.stroke(); c.lineWidth = 3.6 * kal; c.beginPath(); c.moveTo(ux - 26, uy + 13); c.quadraticCurveTo(ux + 4, uy + 6, ux + 30, uy + 5); c.stroke();
  c.lineWidth = 4 * kal; c.beginPath(); c.moveTo(D.x + 25, D.y - 112); c.quadraticCurveTo(D.x + 12, D.y - 150, D.x - 18 + sal, D.y - 176); c.moveTo(D.x + 60, D.y - 146); c.quadraticCurveTo(D.x + 64, D.y - 180, D.x + 50 + sal, D.y - 206); c.stroke();
  c.lineWidth = 1.6; c.beginPath(); for (const [a, b, u, v] of [[-18, -176, -34, -184], [-10, -168, -12, -194], [50, -206, 36, -220], [52, -200, 70, -222], [84, -166, 96, -192], [104, -176, 122, -206]]) { c.moveTo(D.x + a + sal, D.y + b); c.quadraticCurveTo(D.x + (a + u) / 2 + sal * 1.6, D.y + (b + v) / 2 - 3, D.x + u + sal * 2.4, D.y + v); } c.stroke();
  if (past) { // o gün yapraklıydı
    for (const [mx, my, R0] of [[-22, -190, 30], [6, -184, 20], [44, -216, 32], [74, -206, 24], [106, -204, 30], [134, -200, 18]]) for (let i = 0; i < 46; i++) { const a = i * 2.399, r = R0 * Math.sqrt((i + 0.5) / 46); c.save(); c.translate(D.x + mx + Math.cos(a) * r * 1.15 + sal * 2 + Math.sin(T * 1.2 + i) * 0.6, D.y + my + Math.sin(a) * r * 0.72); c.rotate(a * 1.7 + Math.sin(T * 0.9 + i) * 0.12); c.beginPath(); c.moveTo(-5.4, 0); c.quadraticCurveTo(0, -3.4, 5.8, 0); c.quadraticCurveTo(0, 3, -5.4, 0); c.fill(); if (i % 3 === 0 && Math.sin(a) < 0.3) { c.fillStyle = isik(0.26); c.beginPath(); c.moveTo(-4, -0.4); c.quadraticCurveTo(0, -2.6, 4.4, -0.3); c.quadraticCurveTo(0, -0.8, -4, -0.4); c.fill(); c.fillStyle = ink; } c.restore(); }
  } else { c.strokeStyle = isik(0.2); c.lineWidth = 0.8; c.beginPath(); c.moveTo(D.x + 14, D.y - 20); c.quadraticCurveTo(D.x + 13, D.y - 70, D.x + 24, D.y - 104); c.moveTo(D.x + 20, D.y - 8); c.quadraticCurveTo(D.x + 18, D.y - 50, D.x + 26, D.y - 84); c.stroke(); }
}
// Çocuk: kısa bacaklı, başı bedenine göre büyük. k: çömelme, u: kolların yukarı uzanışı
function cocuk(c, x, y, f, ink, isik, o) {
  const co = o.co || 0, u = o.u || 0, ad = o.ad || 0, h = -9 + co * 4.4, b = h - 9.6 + co; c.save(); c.translate(x, y); c.rotate(o.eg || 0); c.scale(f * 1.32, 1.32); c.fillStyle = c.strokeStyle = ink; c.lineCap = c.lineJoin = 'round';
  for (const d of [1, -1]) { const s = Math.sin(ad + (d > 0 ? 0 : Math.PI)) * 3.4 * (o.yur || 0); line(c, 2.1, d * 1.1, h, d * 1.6 + co * 3 + s * 0.6, h / 2 - co * 0.6, d * 1.5 + s, -0.9); line(c, 1.7, d * 1.5 + s, -0.8, d * 1.5 + s + 2, -0.7); }
  c.beginPath(); c.moveTo(-3, h + 1.8); c.quadraticCurveTo(-3.1, b + 3, -1.7, b); c.lineTo(2, b); c.quadraticCurveTo(3.2, b + 3.6, 3.5, h + 1.8); c.quadraticCurveTo(0, h + 3, -3, h + 1.8); c.fill();
  for (const d of [0, 1]) { const a = lerp(1.35, -1.25, u) + d * 0.2, ex = 1 + Math.cos(a) * 4, ey = b + 1.6 + Math.sin(a) * 4; line(c, 1.6, 0.8, b + 1.6, ex, ey, ex + Math.cos(a - 0.35 * u) * 4, ey + Math.sin(a - 0.35 * u) * 4); }
  c.save(); c.translate(0.6, b - 4.6); c.rotate(-0.5 * u + (o.bas || 0)); c.beginPath(); c.ellipse(0, 0, 4.3, 4.5, 0, 0, TAU); c.fill(); disc(c, 4.1, 0.9, 0.85); c.beginPath(); c.moveTo(-4.2, -1.4); c.quadraticCurveTo(-3, -6.4, 1.4, -5.2); c.quadraticCurveTo(4.4, -4.6, 4, -1.4); c.quadraticCurveTo(0, -3, -4.2, -1.4); c.fill(); c.strokeStyle = isik(0.55); c.lineWidth = 0.6; c.beginPath(); c.arc(0, 0, 4.1, -1, 0.7); c.stroke(); c.restore(); c.restore();
}
export function kokCiz(R, c, x0, x1, ink, sun, T, past) {
  const s = R.s, D = s.L.kok, k = s.kk; if (!D || x1 < D.x - 120 || x0 > D.d + 160) return; const isik = (a) => `rgba(${sun.map(Math.round).join()},${a})`; c.save(); agac(c, D, ink, isik, T, past, R);
  if (past) { const t = k.t, cr = s.crates[s.L.marks.wish2C], [ux, uy] = dalUcu(D), sy = D.y - cr.h, o = { co: 0, u: 0, ad: T * 9, yur: 0, bas: 0, eg: 0 }; let x = D.x + 54, y = D.y, f = -1;
    if (!t) { const uz = Math.max(0, Math.sin(T * 0.8)); o.u = 0.95 * uz; y -= 3 * Math.max(0, Math.sin(T * 3.2)) * (uz > 0.7 ? 1 : 0); f = 1; } // dala yetişmeye çalışır
    else if (t < Z.san) { const u = t / Z.san; x = lerp(D.x + 54, D.x + 10, ez(u)); y = lerp(D.y, sy, ez((u - 0.45) / 0.55)); o.yur = 1; o.co = 0.7 * Math.sin(ez((u - 0.4) / 0.6) * Math.PI); }
    else if (t < Z.dal) { const u = ez((t - Z.san) / (Z.dal - Z.san)); f = 1; x = lerp(D.x + 10, D.x + 40, u); y = lerp(sy, D.y - 124, u); o.u = 1; o.co = 0.5 * u; o.yur = 0.5; }
    else if (t < Z.tepe) { const u = ez((t - Z.dal) / (Z.tepe - Z.dal)); f = 1; x = lerp(D.x + 40, ux + 18, u); y = lerp(D.y - 124, D.ust, u) - Math.sin(u * Math.PI) * 10; o.yur = 1; o.co = 0.55 * (1 - u); o.eg = -0.25 * Math.sin(u * Math.PI); }
    else { const u = ez((t - Z.tepe) / (Z.son - Z.tepe)); f = -1; x = D.d + 13; y = D.ust; o.co = 0.9; o.bas = 0.5; o.u = -0.15 + 0.12 * Math.sin(T * 6) * (1 - u); if (u < 1) kokIp(c, D, u, ink, 1.8, T); }
    cocuk(c, x, y, f, ink, isik, o); }
  c.restore();
}
function kokIp(c, D, u, ink, w, T) { c.strokeStyle = ink; c.lineWidth = w; c.beginPath(); c.moveTo(D.d + 8, D.ust - 1); c.quadraticCurveTo(D.d - 6, D.ust - 3, D.d - 7, D.ust + 12); const e = D.ust + 12 + 73 * u; c.bezierCurveTo(D.d - 9 + Math.sin(T * 5) * 3 * (1 - u), lerp(D.ust, e, 0.4), D.d - 5, lerp(D.ust, e, 0.7), D.d - 7 + Math.sin(T * 5) * 4 * (1 - u), e); c.stroke(); }
