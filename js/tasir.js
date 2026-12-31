// Çağrılan taşıyıcı: az önce yutup taşıyan, bu kez çağrılınca gelir. Sırtındayken kımıldayanın altından dalar, duranı karşıya geçirir
import { yunus } from './yunus.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const toward = (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));
const HIZ = 122, GEL = 3.1, DAL = 0.62;
export const SIRTW = 92;
// st: yok, gelir, bekler, tasir, vardi, dalar. Yalnız sırtı su yüzündeyken üstünde durulur
export const tasirBas = (s) => { const D = s.L.tasir; s.cagir = false; s.tsr = D ? { st: 'yok', kati: false, t: 0, x: D.x0 + 5, y: D.y + 1, w: SIRTW, h: 8, dy: 0, vx: 0, sik: 0, bat: 1, look: 'sirt' } : null; };
export const sirtta = (s) => { const q = s.tsr, p = s.p; return !!q && q.kati && p.ground && Math.abs(p.y - q.y) < 3 && p.x > q.x - 5 && p.x < q.x + q.w + 5; };
export function tasirAdim(s, inp, dt) {
  const D = s.L.tasir, q = s.tsr, p = s.p; if (!D || p.x < D.x0 - 700 || p.x > D.x1 + 900) return; q.t += dt; q.dy = 0;
  const L0 = D.x0 + 5, L1 = D.x1 - SIRTW - 5, on = sirtta(s), git = (st) => { q.st = st; q.t = 0; q.kati = st === 'bekler' || st === 'tasir' || st === 'vardi'; };
  if (s.cagir) { s.cagir = false; if (q.st === 'yok') { q.x = L1 + 40; q.sik = 0; git('gelir'); s.emit('sirtgel', { x: q.x }); } }
  if (q.st === 'gelir') { const u = ez(q.t / GEL); q.x = lerp(L1 + 40, L0, u); q.bat = 1 - ez((q.t - GEL * 0.72) / (GEL * 0.5)); if (q.t > GEL * 1.22) { q.x = L0; git('bekler'); s.emit('sirtvar', { x: q.x + 50 }); } return; }
  if (q.st === 'dalar') { q.bat = Math.min(1, q.bat + dt * 1.2); q.x += 40 * dt; if (q.t > 2.6) git('yok'); return; }
  if (q.st === 'yok') { q.bat = 1; return; }
  const kim = on && (!!inp.x || !!inp.jump || Math.abs(p.vx) > 16);
  if (q.st === 'bekler') { if (on && s.dur > 0.5) { git('tasir'); s.emit('sirtgit', { x: p.x }); } return; }
  if (q.st === 'tasir') {
    q.sik = clamp(q.sik + (kim || !on ? dt : -dt * 0.7), 0, 1); if (kim && !q.uy) { q.uy = true; s.emit('sirtkim', {}); } if (!kim) q.uy = false;
    if (q.sik > DAL) { q.vx = 0; git('dalar'); s.emit('sirtdal', { x: q.x + 50 }); if (on) { p.ground = false; p.vy = 40; } return; }
    q.vx = toward(q.vx, kim ? 34 : HIZ * clamp((L1 - q.x) / 90, 0.12, 1), 110 * dt); const ox = q.x; q.x = Math.min(L1, q.x + q.vx * dt); if (on) { p.x += q.x - ox; p.fall = p.y; }
    const y = D.y + 1 + q.sik * 15, o = q.y; q.y = y; if (on) p.y = p.fall = y; q.dy = y - o; if (q.x >= L1) { q.vx = 0; git('vardi'); s.emit('sirtson', { x: q.x + q.w }); }
  } else if (q.st === 'vardi') { const o = q.y; q.y = toward(q.y, D.y + 1, 30 * dt); q.dy = q.y - o; if (on) p.y = p.fall = q.y; if (p.x > D.x1 + 46 && p.ground) { git('dalar'); s.emit('sirtin', { x: q.x + 50 }); } }
}
export function tasirCiz(R, c, col, sun, T) {
  const s = R.s, D = s.L.tasir, q = s.tsr; if (!D || q.st === 'yok' || Math.abs(s.p.x - (D.x0 + D.x1) / 2) > 1500) return; const w = s.L.waters.find((o) => o.x0 === D.x0); if (!w) return;
  const hz = q.st === 'gelir' ? -1 : 1, yon = q.st === 'gelir' && q.t < GEL * 0.86 ? -1 : 1, y = q.y + 37 + q.bat * 96 + Math.sin(T * 1.6) * (q.kati ? 0.6 : 5), x = yon > 0 ? q.x + SIRTW + 8 : q.x - 8;
  c.save(); c.beginPath(); c.rect(D.x0, D.y - 60, D.x1 - D.x0, 380); c.clip(); c.globalAlpha = lerp(0.95, 0.55, q.bat); c.fillStyle = c.strokeStyle = col;
  yunus(c, x, y, T * (q.st === 'tasir' || q.st === 'gelir' ? 1.1 : 0.5), { scale: 1.06, dir: yon, rot: q.st === 'dalar' ? 0.5 * ez(q.t / 0.8) : hz * 0 , isik: sun, eye: 'rgba(255,240,210,.9)' }); c.restore(); c.fillStyle = c.strokeStyle = col;
}
