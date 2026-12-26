// Engel: hiçbir canlı duvarın, sandığın, kapının ya da toprağın içinden geçerken görünmez
import { groundY } from './level.js';
const katilar = (s, x0, x1) => { const past = s.past, o = [], ek = (q, y = q.y, h = q.h) => { if (q.x < x1 && q.x + q.w > x0 && (!q.t || (q.t === 'past') === past)) o.push([q.x, y, q.w, h]); }; for (const q of s.L.solids) ek(q); for (const q of s.gates) { const f = q.full ?? q.h; ek(q, q.y - f * (q.vk ?? q.k ?? 0), f); } for (const q of s.crates) if (!q.trap && !q.hung) ek(q); return o; };
// Gövdenin önünde ve arkasında ne kadar boşluk var
export function bosluk(s, x, y, yon, en) {
  const K = katilar(s, x - en, x + en); for (let d = 0; d <= en; d += 4) { const X = x + yon * d; if (groundY(s.L.pts, X) < y - 9) return d; for (const [a, b, w, h] of K) if (X >= a && X <= a + w && b < y - 14 && b + h > y - 18) return d; } return en;
}
// Çizimi açık havayla sınırlar: katı olan her şey onun önündedir
export function acikta(c, s, x, r, ust = 700, cati = true) {
  c.beginPath(); c.moveTo(x - r, -1e5); for (let u = -r; u <= r; u += 3) c.lineTo(x + u, groundY(s.L.pts, x + u) + 0.8); c.lineTo(x + r, -1e5); c.closePath(); c.clip();
  if (cati) for (const [a, b, w, h] of katilar(s, x - r, x + r)) { c.beginPath(); c.rect(x - r - 50, b - 3000, r * 2 + 100, 6000); c.rect(a, b, w, h); c.clip('evenodd'); }
}
