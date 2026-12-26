// Ezilme: ağırlık önce biner. Kız elleriyle tutar, titrer, dizleri çözülür; sonra cisim iner ve bedeni zemine yassıltır
import { groundY } from './level.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const RAD = [4.4, 2.7, 2.9, 1.4, 1.4, 1.4, 1.4, 1.8, 1.5, 1.8, 1.5];
const DAY = { sandik: 0.44, kaya: 0.3, tokmak: 0.34 }, SON = { sandik: 1.2, kaya: 3, tokmak: 2.6 }; // ne kadar dayanır, cisim en sonunda zeminden ne kadar yukarıda kalır

// ── Benzetim
export function ezBas(s, tip, o) {
  if (!s.dead && !s.finale) { const p = s.p, alt = tip === 'sandik' ? o.y + o.h : tip === 'kaya' ? o.cy : tip === 'tokmak' ? s.hammerY(o).y : 0, F = s.floorUnder(p.x, p.y), yer = p.ground || F - p.y < 4; s.ezen = { tip, o, x: p.x, F, h0: clamp(F - alt, 4, 60), day: yer ? DAY[tip] || 0 : 0.1, yer }; if (yer) p.vx *= 0.25; }
  s.die(tip === 'tokmak' ? 'press' : 'crush');
}
// Cismin altı ile zemin arasındaki boşluk
export function ezBos(e, u) {
  const { h0, day: d } = e, son = SON[e.tip] ?? 3, z = 7;
  if (!e.yer) return u < 0.12 ? lerp(h0, z, (u / 0.12) ** 1.6) : lerp(z, son, ez((u - 0.5) / 0.07));
  if (u < 0.08) return lerp(h0, h0 * 0.7, 1 - (1 - u / 0.08) ** 2);
  if (u < d) { const k = (u - 0.08) / (d - 0.08); return h0 * lerp(0.7, 0.5, k ** 1.7) + Math.sin(u * 88) * 0.55 * k; }
  if (u < d + 0.11) return lerp(h0 * 0.5, z, ((u - d) / 0.11) ** 1.8);
  return lerp(z, son, ez((u - d - 0.42) / 0.07)); // bir an durur, sonra altındaki de çöker
}
export function ezAdim(s, dt) {
  const e = s.ezen, u = s.dead; if (!e || e.tip === 'kiris' || e.tip === 'dam') return; const y = e.F - ezBos(e, u), o = e.o, an = (t) => u >= t && u - dt < t, d = e.yer ? e.day : 0.01;
  if (e.tip === 'sandik') { o.y = y - o.h; o.vy = 0; } else if (e.tip === 'kaya') o.cy = y;
  if (e.yer && an(0.1)) s.emit('ezdayan', { x: e.x, sure: d }); if (an(d + 0.1)) s.emit('ezcok', { x: e.x, y: e.F, w: e.tip === 'kaya' ? 300 : 46, tip: e.tip }); if (an(d + 0.47)) s.emit('ezson', { x: e.x, y: e.F, tip: e.tip });
}
export function ezTokmak(s, h) { const e = s.ezen; if (!s.dead || e?.o !== h) return null; const u = s.dead, y = lerp(e.F - ezBos(e, u), h.y0, ez((u - 1.35) / 1)); return { y, k: (y - h.y0) / (h.y1 - h.y0), down: false }; }

// ── Görüntü: cismin alt yüzü tavandır, beden onunla zemin arasında kalır
export function ezKur(R, k) {
  const s = R.s, e = s.ezen || { tip: 'dam' }, f = k.f, o = e.o, F0 = e.F ?? k.y, zem = (x) => { const g = groundY(s.L.pts, x); return Math.abs(g - F0) < 12 ? g : F0; };
  const ara = e.tip === 'sandik' || e.tip === 'tokmak' ? [o.x, o.x + o.w] : e.tip === 'kaya' ? [o.x0, o.x1] : e.tip === 'kiris' ? [o.x - 29, o.x + 29] : [k.x - 60, k.x + 60];
  let yon = f; if (e.tip === 'sandik' || e.tip === 'tokmak') yon = k.x > (ara[0] + ara[1]) / 2 ? 1 : -1;
  // gövde altta kalır; yalnız baş, bir kol ve atkı kenardan dışarıda
  const kalca = e.tip === 'sandik' ? (yon > 0 ? ara[1] : ara[0]) - yon * 11 : e.tip === 'tokmak' ? clamp(k.x, ara[0] + 6, ara[1] - 6) : k.x + yon * 4;
  return { e, F0, zem, ara, yon, kalca, yassi: 0 };
}
export function ezTavan(R, z, x) {
  const s = R.s, e = z.e, o = e.o, [a, b] = z.ara; if (x < a - 1 || x > b + 1) return -1e9;
  if (e.tip === 'kaya') return o.cy;
  if (e.tip === 'tokmak') return s.hammerY(o).y;
  if (e.tip === 'sandik') { const ac = o.ac || 0, yk = (Math.abs(Math.sin(ac)) * o.w + Math.abs(Math.cos(ac)) * o.h) / 2 - o.h / 2, cx = o.x + o.w / 2, cy = o.y + o.h / 2 - yk; return cy + o.h / 2 / Math.cos(ac) + (x - cx) * Math.tan(ac); }
  if (e.tip === 'kiris') { const u = Math.max(0, s.yv.t - o.t); return u > 0.6 ? -1e9 : s.L.yuva.y - 128 + 490 * u * u + 6; }
  return s.dead < 0.4 ? z.F0 - 34 + 34 * ez(s.dead / 0.16) : -1e9;
}
export function ezPin(R, z) {
  const G = R.girl, agir = !['kiris', 'dam'].includes(z.e.tip); G.nofloor = true;
  G.pin = (P, H, n) => {
    const u = R.s.dead, y = z.yon, X = z.kalca, kx = z.e.x ?? X, d = agir ? z.e.day : 0.02, cek = (i, tx, ty, a) => { const o = P[i]; o.x += (tx - o.x) * a; if (ty !== null) o.y += (ty - o.y) * a; };
    if (agir && z.e.yer && u < d + 0.05) { // dayanma: ayaklar yerde, eller cismin altında, baş yana kaçar
      const T = ezTavan(R, z, clamp(kx, z.ara[0], z.ara[1])), b = clamp((z.F0 - T) / 34, 0, 1), a = 0.3 * ez(u / 0.05) * (1 - ez((u - d) / 0.05)), tit = Math.sin(u * 91) * 0.7 * ez((u - 0.12) / 0.2), bel = Math.max(5, 15.5 * b);
      cek(8, kx - 5, z.F0 - 1.5, a); cek(10, kx + 6, z.F0 - 1.5, a); cek(2, kx - y * 4 * (1 - b) + tit, z.F0 - bel, a * 0.8); cek(1, kx + y * (1 + 9 * (1 - b)), Math.max(T + 8, z.F0 - bel - 10.4), a * 0.7); cek(0, kx + y * (5 + 10 * (1 - b)), T + 7 + 3 * (1 - b), a * 0.6);
      cek(4, kx - 3 + tit, T + 1, a); cek(6, kx + 5 - tit, T + 1, a); cek(7, kx - y * 9 * (1 - b) + 7, null, a * 0.3); cek(9, kx + 8 * (1 - b) + 3, null, a * 0.3);
    } else { // çöküş: beden zemine serilir
      const v = u - d, c = (0.03 + 0.09 * ez(v / 0.12)) * (1 - 0.6 * ez((v - 0.5) / 0.6)), k9 = agir ? ez((v - 0.85) / 0.16) * (1 - ez((v - 1.1) / 0.8)) : 0, T = [17, 10.4, 0, 15, 24 - k9 * 3, 6.6, z.e.tip === 'sandik' ? 14 : 1, -6.4, -13, -5, -11];
      P.forEach((o, i) => { const a = c * (i < 3 ? 1.15 : i === 4 ? 0.9 : 0.6); o.x += (X + y * T[i] - o.x) * a; o.y += (z.zem(o.x) - RAD[i] * 0.8 - o.y) * a * 0.6; if (i === 4 && k9 > 0 && n === 0) o.y -= k9 * 0.14; });
    }
    z.yassi = agir ? 0.55 * ez((u - d - 0.03) / 0.08) + 0.45 * ez((u - d - 0.42) / 0.08) : 0.35 * ez((u - 0.05) / 0.15);
    P.forEach((o, i) => { const r = RAD[i] * (1 - 0.45 * z.yassi), g = z.zem(o.x) - r, t = ezTavan(R, z, o.x) + r;
      if (o.y > g) { o.y = g; if (n === 7) { o.px = lerp(o.px, o.x, 0.22); o.py = Math.max(o.py, o.y - 0.25); } }
      if (o.y < t) { o.y = Math.min(t, z.zem(o.x) - r * 0.4); if (n === 7) { o.px = lerp(o.px, o.x, 0.35); o.py = lerp(o.py, o.y, 0.4); } } });
  };
  // çizilirken de basıktır: yüksekliği gider, yana yayılır
  G.bas = (c) => { const q = z.yassi * (z.e.tip === 'sandik' ? 0.62 : 1), x = z.kalca + z.yon * 4; if (q < 0.01) return; c.translate(x, z.F0); c.scale(1 + 0.24 * q, 1 - 0.46 * q); c.translate(-x, -z.F0); };
}
// Cismin kapladığı yer: beden onun önüne geçmez
export function ezKirp(R, c) {
  const z = R.ks?.ez; if (!z || !R.s.dead) return false; const e = z.e, o = e.o, B = 4000, [a, b] = z.ara; if (e.tip === 'dam' || e.tip === 'kiris') return false;
  const ust = e.tip === 'sandik' ? o.h * 1.2 : 400; c.save(); c.beginPath(); c.rect(z.kalca - B, z.F0 - B, B * 2, B * 2); c.moveTo(a, ezTavan(R, z, a)); c.lineTo(b, ezTavan(R, z, b)); c.lineTo(b, ezTavan(R, z, b) - ust); c.lineTo(a, ezTavan(R, z, a) - ust); c.closePath(); c.clip('evenodd'); return true;
}
