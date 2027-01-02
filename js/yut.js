// Yutulma: kaçılamaz. Su çekilir, arkadan bir karanlık yükselir, ağız kapanır; sonra derine inilir
import { groundY } from './level.js';
import { yunus } from './yunus.js';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export const YUT = { ac: 0.55, cek: 1.3, kapan: 2.2, dal: 2.45, son: 4.2 };

export function yutBas(s) { const f = s.fish, p = s.p; if (s.yut) return; f.on = false; f.done = true; if (s.past) s.setPast(false); p.state = 'free'; p.rope = p.pull = p.ride = null; s.yut = { t: 0, x: p.x, y: p.y, fx: Math.max(f.x, p.x - 230) }; s.emit('yut', { x: p.x }); }
// Balığın yeri: ağız köşesi, dönüşü, açıklığı
export function yutYer(s) {
  const q = s.yut, t = q.t, y0 = s.L.chase.y, X = q.x - 44; const a = ez(t / 0.75), d = ez((t - YUT.dal) / 1.5), sars = t > YUT.kapan && t < 2.6 ? Math.sin(t * 40) * 2 * (2.6 - t) : 0;
  return { x: lerp(q.fx, X, a) + Math.max(0, t - YUT.kapan) * 40 * (1 - d) + d * 46, y: lerp(y0 + 46, q.y - 12, ez(t / 0.9)) - Math.sin(ez((t - 1.6) / 0.9) * Math.PI) * 16 + d * 330 + sars, rot: lerp(0.1, -0.34, ez(t / 0.8)) + ez((t - 2) / 1.3) * 1.35, agiz: t < YUT.cek + 0.2 ? 0.2 + 1.1 * ez((t - 0.15) / (YUT.ac + 0.1)) : 1.3 * (1 - ez((t - YUT.cek - 0.2) / (YUT.kapan - YUT.cek - 0.2)) ** 1.5) };
}
export function yutAdim(s, dt) {
  const q = s.yut, p = s.p, o = q.t; q.t += dt; const t = q.t, an = (u) => o < u && t >= u, m = yutYer(s); s.breath = s.maxBreath;
  if (t < YUT.cek - 0.25) { p.vx = 0; p.face = t > 0.35 ? -1 : 1; p.ground = true; } // arkasındaki karanlığa döner
  else { const k = ez((t - YUT.cek + 0.25) / 0.5), i = ez((t - YUT.cek - 0.35) / 0.5); p.ground = false; p.swim = true; p.vx = -60; p.x = lerp(q.x, m.x + 34 - i * 34, k); p.y = lerp(q.y, m.y + 26, k) - Math.sin(k * Math.PI) * 10; q.ic = k; } p.fall = p.y;
  if (an(YUT.cek - 0.25)) s.emit('yutcek', { x: p.x, y: p.y }); if (an(YUT.kapan)) s.emit('yutkapan', { x: m.x, y: s.L.chase.y }); if (an(YUT.dal + 0.35)) s.emit('yutdal', { x: m.x, y: s.L.chase.y });
  if (t > YUT.son) { s.yut = null; p.swim = false; s.belly = { t: 0, still: 0, strug: 0 }; s.emit('belly'); }
}
export function yutCiz(R, c, ink, sun, T, kat) {
  const s = R.s, q = s.yut, m = yutYer(s), w = s.L.chase; c.save(); c.beginPath(); { const x0 = q.x - 520, x1 = q.x + 520; c.moveTo(x0, -1e5); for (let x = x0; x <= x1; x += 6) c.lineTo(x, groundY(s.L.pts, x) + 1); c.lineTo(x1, -1e5); c.closePath(); } c.clip();
  c.fillStyle = c.strokeStyle = ink; yunus(c, m.x - 6, m.y, T * 1.2 + 1, { kat, scale: 1.12, mouth: m.agiz, rot: m.rot, isik: `rgb(${sun.map((v) => v | 0).join()})`, suY: w.y, sur: `rgb(${R.pl[4].map((v) => v | 0).join()})` }); c.restore();
  if (kat === 'ic') return;
  // kararan ağız: kızın gördüğü son şey
  const k = ez((q.t - 2.75) / 1.2); if (k > 0) { const v = R.view(); c.save(); c.fillStyle = `rgba(1,2,4,${k})`; c.fillRect(R.vx - 60, R.vy - 60, v.w + 120, v.h + 120); c.restore(); }
}
