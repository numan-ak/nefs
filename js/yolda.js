// Yolda kalanlar: ufukta bekleyen çıngıraklı keçi, yere bırakılan fener, kulede yükselen akıntı
import { Hayvan, hayvanCiz } from './hayvan.js';
import { line } from './art.js';
import { fener } from './ev.js';
import { groundY } from './level.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// Keçi: otlar, sesini duyunca başını kaldırır; yaklaşanı görünce yolun ilerisine gider. Bütün yol boyunca aynı keçidir
export function uzakKeci(R, c, x0, x1, pal, T, dt) {
  const s = R.s, p = s.p; if (s.pro || s.belly) return;
  for (const q of s.L.bells) {
    if (!q.gor || q.x < x0 - 500 || q.x > x1 + 500) continue; q.hv ||= new Hayvan('keci'); q.dx ||= 0; const d = q.x + q.dx - p.x;
    if (!s.past && d < 170 && p.x > q.x - 620) q.git = true; const yer = groundY(s.L.pts, q.x + q.dx), on = Math.abs(groundY(s.L.pts, q.x + q.dx + 46) - yer) < 16; if (q.git && !on) q.son = true; // kıyıya varınca sisin içinde kaybolur
    q.v = lerp(q.v || 0, q.git && !q.son && q.dx < 860 ? 74 : 0, 1 - Math.exp(-dt * 2.2)); if (!s.past) q.dx += q.v * dt;
    q.a = lerp(q.a || 0, s.past || q.son ? 0 : 1 - ez((q.dx - 420) / 380), 1 - Math.exp(-dt * (q.son ? 1.3 : 3))); if (q.a < 0.02) continue;
    const yur = q.v > 5, ot = yur ? 0 : ez(Math.sin(T * 0.4 + q.x) * 1.8 + 0.5) * ez((d - 330) / 120), f = q.git ? 1 : -1, X = q.x + q.dx, y = yer - 5;
    q.hv.adim(0, 1, { v: q.v, dt, bas: yur ? 0.05 : lerp(-0.1, 1.45, ot), yan: yur ? 0.1 : 0.6 * (1 - ot), cene: ot * Math.max(0, Math.sin(T * 7)) * 0.14, kulak: 0 });
    c.save(); c.globalAlpha *= q.a * 0.92; hayvanCiz(c, q.hv, X, y, f, { ink: rgb(mix(pal[1], pal[2], 0.88)), uzak: rgb(mix(pal[1], pal[2], 0.66)), isik: rgb(mix(pal[1], pal[3], 0.6)), olcek: 0.78 * q.hv.ol, guc: 0.8, yon: R.sunX !== undefined ? Math.sign(R.sunX - X) || 1 : 1, goz: null }); c.restore();
  }
}
// Söndürülüp bırakılan fener: kancadaki ile aynıdır, yalnız camı karanlık
export function yerFener(c, s, T, ink) {
  const m = s.L.lamp; if (!s.lamp) return fener(c, m.x, m.y - 10.4, T, 44); const q = s.lampYer; if (s.lamp !== 2 || !q) return;
  const k = Math.exp(-s.lampT * 5), y = q.y - 10.4; if (k > 0.05) { c.save(); c.globalAlpha *= k; fener(c, q.x, y, T, 40 * k); c.restore(); }
  c.fillStyle = c.strokeStyle = ink; c.lineWidth = 1; c.beginPath(); c.arc(q.x, y - 1.6, 2.6, Math.PI, 0); c.stroke(); c.fillRect(q.x - 3.6, y, 7.2, 1.6); c.fillStyle = `rgba(70,60,52,${0.85 * (1 - k)})`; c.fillRect(q.x - 2.6, y + 1.6, 5.2, 7); c.strokeStyle = ink; c.lineWidth = 0.9; c.strokeRect(q.x - 3, y + 1.4, 6, 7.4); c.fillStyle = ink; c.fillRect(q.x - 3.8, y + 8.6, 7.6, 1.7);
}
// Dipten yükselen akıntı: seyrek kabarcıklar hep vardır; kendini bırakanın altında sıklaşır, çırpınanın çevresinde dağılır
const h = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); };
export function akintiCiz(R, c, pal, T) {
  const s = R.s, D = s.L.kule, q = s.tb, p = s.p; if (!s.past || p.x < D.x0 - 500 || p.x > D.x1 + 500) return; const w = s.L.waters.find((o) => o.tower); if (!w || w.cur > D.alt) return;
  const k = ez(q.k), hizi = (R.akH = lerp(R.akH ?? 46, q.tas ? 250 : 46 + 90 * k, 0.05)); R.akY = (R.akY || 0) + hizi * clamp(T - (R.akT ?? T), 0, 0.05); R.akT = T; const m = (D.x0 + D.x1) / 2, ust = D.ust + 2, H = D.alt + 230 - ust, mx = p.swim ? lerp(m, p.x, 0.75 * k) : m, isik = rgb(mix(pal[3], [255, 255, 255], 0.35));
  c.save(); c.beginPath(); c.rect(D.x0, ust, D.x1 - D.x0, H + 40); c.clip();
  if (k > 0.02) { const g = c.createLinearGradient(mx - 34, 0, mx + 34, 0); g.addColorStop(0, rgb(pal[3], 0)); g.addColorStop(0.5, rgb(pal[3], 0.16 * k)); g.addColorStop(1, rgb(pal[3], 0)); c.fillStyle = g; c.fillRect(mx - 34, p.y - 60, 68, H); } // suyun yükselen ipi
  c.strokeStyle = c.fillStyle = isik; const n = 26 + Math.round(60 * k); for (let i = 0; i < n; i++) {
    const yogun = i >= 26, hz = 0.7 + 0.6 * h(i), y = D.alt + 230 - ((R.akY * hz + h(i + 50) * H) % H); if (y < R.vy - 20 || y > R.vy + 900) continue; const r = (0.7 + 2.1 * h(i + 9) ** 2) * (1 + 0.3 * (D.alt - y) / H), x = (yogun ? mx + (h(i + 20) - 0.5) * 42 : m + (h(i + 20) - 0.5) * 92) + Math.sin(T * (1.6 + h(i)) + i * 2.1) * 4;
    c.globalAlpha = (yogun ? k : 0.75) * (0.35 + 0.4 * h(i + 3)); c.lineWidth = 0.7; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.globalAlpha *= 0.9; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU); c.fill();
    if (hizi > 120) { c.globalAlpha *= 0.3; line(c, 0.6, x, y + r, x, y + r + hizi * 0.05); } }
  c.restore();
}
