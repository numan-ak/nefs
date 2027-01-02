// Zemin: çarpışma çizgisi dümdüzdür, görünüşü yaşar. Keseği, taşı, kökü, çimi, karı bir kez yola dökülür; her karede yalnız boyanır
import { rng } from './art.js';
import { groundY } from './level.js';
import { gur } from './siluet.js';
import { desen } from './doku.js';
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
// Bölümün toprağı: doku, çim sıklığı ve boyu, kök, taş, üstündeki döküntü
const TUR = {
  0: { d: 'toprak', ot: 3.4, boy: 12, kok: 1, tas: 1 }, 1: { d: 'toprak', ot: 3, boy: 11, kok: 1, tas: 1.4 }, 2: { d: 'toprak', ot: 3.2, boy: 13, kok: 1, tas: 0.8 },
  3: { d: 'tas', ot: 0.7, boy: 9, kok: 0, tas: 0.4, hurda: 0.5, kesme: 1 }, 4: { d: 'toprak', ot: 0.7, boy: 9, kok: 0.5, tas: 1.2, catlak: 1 }, 5: { d: 'moloz', ot: 1.1, boy: 10, kok: 0, tas: 1, hurda: 1.4 },
  6: { d: 'orme', ot: 1, boy: 8, kok: 0.4, tas: 0.5, kesme: 1 }, 7: { d: 'toprak', ot: 1.3, boy: 12, kok: 1, tas: 0.7, kar: 1 }, 8: { d: 'toprak', ot: 1.5, boy: 9, kok: 1.8, tas: 0.8, orman: 1 },
  9: { d: 'toprak', ot: 2.2, boy: 12, kok: 1.3, tas: 1, egri: 1 }, 10: { d: 'toprak', ot: 0, boy: 0, kok: 0, tas: 0, kum: 1 }, ev: { d: 'ahsap', ot: 0, boy: 0, kok: 0, tas: 0, kum: 1, ev: 1 },
};
export const turu = (th, t) => (t === 'past' && th !== 10 && th !== 'ev' ? { ...TUR[th], ot: Math.max(2.6, TUR[th].ot * 1.3), boy: TUR[th].boy + 1, kar: 0, catlak: 0, hurda: 0, cicek: 1 } : TUR[th]);
const kesek = (x) => Math.max(0, gur(x * 0.085) * 2.6 + gur(x * 0.33 + 9) * 1.5 - 1.5);
const B = [12, 30, 56, 92], BA = [0.34, 0.2, 0.1, 0.06];

function tutam(g, x, y, n, h, r, e) { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / n + (r() - 0.5) * 0.5, l = h * (0.55 + r() * 0.6), b = a * h * 0.95 + (e ? Math.sin(x + i) * 4 : 0), q = x + a * 4; g.moveTo(q - 0.75, y + 1.4); g.quadraticCurveTo(q + b * 0.15, y - l * 0.66, q + b, y - l); g.quadraticCurveTo(q + b * 0.3 + 0.9, y - l * 0.5, q + 0.9, y + 1.4); g.closePath(); } }
const tasy = (g, l, x, y, q, r) => { const n = 7, P = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, R = q * (0.8 + r() * 0.4); P.push([x + Math.cos(a) * R * 1.3, y + Math.sin(a) * R * 0.8]); } g.moveTo(...P[0]); for (const p of P) g.lineTo(...p); g.closePath(); l.moveTo(...P[4]); l.lineTo(...P[5]); l.lineTo(...P[6]); };

export function parca(S, t, th, bos, wet, dv) {
  const tr = turu(th, t), g = new Path2D(), g0 = g, ust = new Path2D(), isik = new Path2D(), kok = new Path2D(), kar = new Path2D(), kar2 = new Path2D(), g2 = new Path2D(), cic = new Path2D(), band = B.map(() => new Path2D()), kum = tr.kum || dv;
  for (const [ax, ya, bx, yb] of S) {
    const r = rng(Math.round((((ax % 960) + 960) % 960) * 7 + ya * 3 + (yb - ya)));
    if (ax === bx) { // yüz: oyuk oyuk toprak ya da sıra sıra taş
      const d = yb < ya ? -1 : 1, y0 = Math.min(ya, yb), y1 = Math.max(ya, yb); if (y1 - y0 < 3) continue;
      if (tr.kesme) { let n = 0; for (let y = y0 + 1; y < y1; n++) { const h = 11 + r() * 5, w = 0.6 + r() * 2.2; g.rect(d < 0 ? ax - w : ax - 1, y, w + 1, Math.min(h - 1.4, y1 - y)); isik.moveTo(ax + d * w, y + 0.6); isik.lineTo(ax - d * 9, y + 0.6); y += h; } }
      else { const g = d < 0 ? g2 : g0; g.moveTo(ax - d * 2, y0 - 0.5); for (let y = y0; y <= y1; y += 6) { const u = Math.min(1, (y - y0) / 14 + 0.5) * Math.min(1, (y1 - y) / 10); g.lineTo(ax + d * u * (gur(y * 0.055 + ax) * 3.6 + gur(y * 0.21 + ax) * 1.9), y); } g.lineTo(ax - d * 2, y1); g.closePath(); }
      if (!tr.kesme) for (let y = y0 + 12 + r() * 20; y < Math.min(y1, y0 + 260) - 8; y += 20 + r() * 34) tasy(g, isik, ax + d * (0.5 + r() * 1.4), y, 2.4 + r() * 3, r);
      if (!kum) { for (let i = 0, n = Math.round((3 + r() * 4) * tr.kok); i < n; i++) { const y = y0 + 2 + r() * 12, l = 10 + r() * 36, e = d * (2.5 + r() * 6); kok.moveTo(ax - d * 2, y); kok.bezierCurveTo(ax + e, y + 2, ax + e * 1.3, y + l * 0.5, ax + e * (0.3 + r() * 0.8), y + Math.min(l, y1 - y0 - 6)); }
        const u = 4 + r() * 4, h = 5 + r() * 4, G = d < 0 ? g2 : g, K = d < 0 ? kar2 : kar; G.moveTo(ax - d * 8, y0 + 0.5); G.quadraticCurveTo(ax + d * u * 0.6, y0 - 1.2, ax + d * u, y0 + 1.6); G.quadraticCurveTo(ax + d * (u + 0.6), y0 + h * 0.7, ax + d * u * 0.5, y0 + h); G.quadraticCurveTo(ax + d, y0 + h * 1.5, ax - d * 2, y0 + h * 2); G.closePath(); if (tr.ot > 1) tutam(g, ax + d * u * 0.5, y0 + 0.6, 4, tr.boy * 0.6, r, tr.egri);
        if (tr.kar && y1 - y0 > 20) { K.moveTo(ax - d * 10, y0 - 1.5); K.quadraticCurveTo(ax + d * u, y0 - 2.4, ax + d * (u + 1.6), y0 + 1); K.quadraticCurveTo(ax + d * (u + 1), y0 + 6, ax + d * u * 0.6, y0 + 3); K.quadraticCurveTo(ax, y0 + 6, ax - d * 10, y0 + 2); K.closePath(); } }
      [5, 12, 22].forEach((w, i) => band[i].rect(d < 0 ? ax : ax - w, y0, w, y1 - y0)); continue;
    }
    const len = bx - ax, sl = (yb - ya) / len, Y = (x) => ya + (x - ax) * sl, alt = Math.max(ya, yb);
    g.rect(ax - 0.4, alt, len + 0.8, 1500); g.moveTo(ax - 0.4, ya); g.lineTo(bx + 0.4, yb); g.lineTo(bx + 0.4, alt + 1); g.lineTo(ax - 0.4, alt + 1); g.closePath();
    band.forEach((p, i) => { if (tr.ev) { if (!i) p.rect(ax, ya, len, 8.6); return; } const D = B[i]; p.moveTo(ax - 0.4, ya); p.lineTo(bx + 0.4, yb); for (let q = 4; q >= 0; q--) { const x = ax + (len * q) / 4; p.lineTo(x + (q === 4 ? 0.4 : q ? 0 : -0.4), Y(x) + D * (0.75 + 0.5 * gur(x * 0.016 + i * 7))); } p.closePath(); });
    if (kum) { ust.moveTo(ax, ya); ust.lineTo(bx, yb); if (tr.ev) for (let q = Math.ceil(ax / 27) * 27; q < bx; q += 27) { isik.moveTo(q, ya + 0.6); isik.lineTo(q, ya + 8); } if (tr.ev) { isik.moveTo(ax, ya + 8.6); isik.lineTo(bx, yb + 8.6); } continue; } // ev: döşeme tahtaları
    const islak = wet((ax + bx) / 2); // kesekler çizginin üstüne taşar, ayaklar arkasında durmaz
    g.moveTo(ax - 0.4, ya + 2); for (let x = ax; x < bx; x += 5) g.lineTo(x, Y(x) - kesek(x)); g.lineTo(bx + 0.4, yb - kesek(bx)); g.lineTo(bx + 0.4, yb + 2); g.closePath();
    let on = false; for (let x = ax; x < bx; x += 5) { const var2 = gur(x * 0.07 + 31) > 0.34; if (var2) { ust[on ? 'lineTo' : 'moveTo'](x, Y(x) - kesek(x)); } on = var2; }
    if (tr.kesme) { for (let q = r() * 12; q < len; q += 20 + r() * 16) { const x = ax + q; isik.moveTo(x, Y(x) + 0.6); isik.lineTo(x - 0.5, Y(x) + 9); } if (r() > 0.3) { isik.moveTo(ax, ya + 9.5); isik.lineTo(bx, yb + 9.5); } }
    for (let i = 0, n = Math.round((len / 60) * tr.ot * (islak ? 0.8 : 1) + r() * 0.8); i < n; i++) { const x = ax + r() * len; if (bos(x)) { r(); continue; } tutam(g, x, Y(x), 3 + (r() * 5 | 0), tr.boy * (0.45 + r() * 0.75), r, tr.egri); if (tr.cicek && r() > 0.5) { const h = tr.boy * (0.7 + r() * 0.6), b = (r() - 0.5) * 6; cic.moveTo(x + b + 1.5, Y(x) - h); cic.arc(x + b, Y(x) - h, 1.5, 0, TAU); } }
    for (let i = 0, n = Math.round((len / 60) * tr.tas * 1.5 + r()); i < n; i++) { const x = ax + r() * len, q = 1.6 + r() ** 2 * 5; if (!bos(x)) tasy(g, isik, x, Y(x) + 0.4, q, r); }
    if (r() < 0.5 * tr.kok) { const x = ax + r() * len, l = 22 + r() * 34, d = r() > 0.5 ? 1 : -1, y = Y(x) + 2; isik.moveTo(x, y); isik.bezierCurveTo(x + d * l * 0.16, y + 11, x + d * l * 0.5, y + 6, x + d * l * 0.72, y + 15 + r() * 8); isik.quadraticCurveTo(x + d * l * 0.86, y + 21, x + d * l, y + 20 + r() * 14); isik.moveTo(x + d * l * 0.46, y + 9); isik.quadraticCurveTo(x + d * l * 0.5, y + 18, x + d * l * 0.42, y + 24 + r() * 10); }
    if (tr.orman) { for (let i = 0; i < 9; i++) { const x = ax + r() * len; g.moveTo(x - 2.6, Y(x) + 0.6); g.quadraticCurveTo(x - 0.6, Y(x) - 2.4 - r() * 1.6, x + 2.8, Y(x) + 0.2); g.closePath(); } if (r() > 0.5) { const x = ax + r() * len * 0.6, l = 20 + r() * 26, h = 3 + r() * 4; g.moveTo(x, Y(x) + 2); g.quadraticCurveTo(x + l * 0.4, Y(x) - h * 2, x + l, Y(x + l) + 2); g.quadraticCurveTo(x + l * 0.45, Y(x) - h * 2 + 5.5, x + 5, Y(x) + 3); g.closePath(); } if (r() > 0.72) { const x = ax + r() * len; for (let i = 0; i < 3; i++) { const q = x + i * 4, h = 3.5 + r() * 4; g.rect(q - 0.5, Y(q) - h, 1, h + 1); g.moveTo(q + 2.6, Y(q) - h); g.ellipse(q, Y(q) - h, 2.6, 1.8, 0, Math.PI, 0); g.closePath(); } } }
    if (tr.hurda) for (let i = 0; i < tr.hurda * 1.4; i++) { const x = ax + r() * len, z = r(), y = Y(x); if (r() > 0.6) continue; if (z < 0.34) { const a = (r() - 0.5) * 0.7, w = 5 + r() * 4; g.moveTo(x - w, y + 1); g.lineTo(x - w * 0.9, y - 3.6 + a * 3); g.lineTo(x + w * 0.9, y - 3.6 - a * 3); g.lineTo(x + w, y + 1); g.closePath(); } else if (z < 0.6) { kok.moveTo(x, y + 1); kok.quadraticCurveTo(x + 2, y - 8, x + 8 + r() * 6, y - 9 - r() * 5); } else { g.rect(x, y - 1.6, 12 + r() * 12, 2.2); } }
    if (tr.catlak && Math.abs(sl) < 0.1) { const x = ax + r() * len; for (const d of [-1, 1]) { const g = d < 0 ? g2 : g0; g.moveTo(x, y9(Y, x)); g.quadraticCurveTo(x + d * 8, Y(x) - 0.4, x + d * 13, Y(x) - 3.4); g.lineTo(x + d * 12, Y(x) + 1); g.closePath(); } }
    if (tr.kar) { kar.moveTo(ax - 0.5, ya + 1.2); for (let x = ax; x < bx; x += 6) kar.lineTo(x, Y(x) - kesek(x) - 1.5 - gur(x * 0.06 + 3) * 1.8); kar.lineTo(bx + 0.5, yb - kesek(bx) - 1.5 - gur(bx * 0.06 + 3) * 1.8); for (let x = bx; x >= ax; x -= 7) kar.lineTo(x, Y(x) + 1.4 + gur(x * 0.19) ** 2 * 5); kar.closePath(); }
  }
  return { g, g2, kar2, ust, isik, kok, kar, cic, band, tr };
}
const y9 = (Y, x) => Y(x) + 1;

export function zeminCiz(R, c, x0, x1, t, pal) {
  const [, fog, ink, sun] = pal, past = t === 'past', inkS = css(ink), CW = R.CW; c.lineCap = c.lineJoin = 'round'; for (let k = Math.floor(x0 / CW); k <= Math.floor(x1 / CW); k++) {
    const o = R.terrainPath(k, t); if (!o) continue; c.fillStyle = c.strokeStyle = inkS; c.fill(o.g); c.fill(o.g2); c.lineWidth = 1.2; c.stroke(o.kok);
    const p = desen(c, o.tr.d, mix(mix(fog, ink, 0.25), sun, 0.3)); c.fillStyle = p; const ga = c.globalAlpha; for (let i = 0; i < B.length; i++) { c.globalAlpha = ga * BA[i] * (past ? 1.1 : 1); c.fill(o.band[i]); } c.globalAlpha = ga;
    c.strokeStyle = css(sun, past ? 0.2 : 0.13); c.lineWidth = 0.9; c.stroke(o.isik); c.strokeStyle = css(sun, past ? 0.42 : 0.34); c.lineWidth = 0.9; c.stroke(o.ust);
    if (o.tr.kar) { c.fillStyle = css(mix(fog, sun, 0.5)); c.fill(o.kar); c.fill(o.kar2); } if (o.tr.cicek) { c.fillStyle = css(mix(sun, [214, 120, 70], 0.45), 0.9); c.fill(o.cic); }
  }
}
// Zeminin arkaya uzanan yüzü: uzak kenarı cetvel değil, sırt sırt çim ve taş
export function arkaYuz(R, c, T, X, Y, pal, th, t, son) {
  const [, fog, ink, sun] = pal, tr = turu(th, t), uz = (x) => (tr.kum ? 0 : gur(x * 0.045 + 77) * 5.5 + gur(x * 0.17) * 2.4), E = (g, n, o, y2) => { c.moveTo(g[0] - 0.4, g[1]); for (let i = 0; i <= n; i++) { const x = lerp(g[0], g[2], i / n), y = lerp(g[1], g[3], i / n); c.lineTo(lerp(x, X(x), o), lerp(y, Y(y), o) - uz(x) * y2); } c.lineTo(g[2] + 0.4, g[3]); c.closePath(); };
  c.fillStyle = css(mix(mix(fog, ink, tr.kar ? 0.3 : 0.56), sun, 0.06)); c.beginPath(); for (const g of T) E(g, 6, 1, 1);
  if (!tr.kum && !son) for (const g of T) for (let i = 0; i < 3; i++) { if (R.ciplak((g[0] + g[2]) / 2)) break; const s1 = Math.sin(g[0] * 12.9 + i * 78.2) * 43758.5, h1 = s1 - Math.floor(s1), s2 = h1 * 97.3, h2 = s2 - Math.floor(s2), s3 = h2 * 61.7, h3 = s3 - Math.floor(s3); if (h3 * 4 > tr.ot + 0.6) continue; const x = lerp(g[0], g[2], h1), y = lerp(g[1], g[3], h1), px = X(x), py = Y(y) - uz(x) + 1.6, h = 2.5 + h2 * h2 * 9, n = 2 + (h3 * 5 | 0), e = (h2 - 0.5) * 6; for (let q = 0; q < n; q++) { const u = q - (n - 1) / 2, k = 1 - ((q * 37 + (h1 * 50 | 0)) % 7) * 0.09; c.moveTo(px + u * 1.1 - 0.6, py); c.quadraticCurveTo(px + u * 1.5, py - h * 0.5 * k, px + u * 2.6 + e * k, py - h * k); c.quadraticCurveTo(px + u * 1.5 + 0.8, py - h * 0.45 * k, px + u * 1.1 + 0.7, py); } } c.fill();
  c.fillStyle = css(mix(mix(fog, ink, tr.kar ? 0.5 : 0.78), sun, 0.04)); c.beginPath(); for (const g of T) E(g, 5, 0.5, 0.45); c.fill();
}
