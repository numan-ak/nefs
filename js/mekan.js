// Mekânlar: her bölümün kendi uzaklığı. Dört derinlik, her biri bir kez pişirilen karolar; sis ve suya düşen yansıma karonun içindedir
import { rng, line, disc } from './art.js';
import { kumul, hurma, kervan } from './col.js';
import { dag, agac, cam, saz, tasEv, minare, direk, tel, kayik, kemer, sarmasik, apartman, hurda, araba, vinc, pilon, baca, fabrika, tank, suKulesi, boruHat, egriEv, egriFener, sera, parmaklik, bank, parkFeneri, cardak, govde, egrelti, iskele, ayakliEv, sogut, kervansaray, puf, gur, gur2, golgele, boyali, cok } from './siluet.js';
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const tuval = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });

// Komşu karodan taşan nesne de çizilir: karo sınırında hiçbir şey kesilmez
const ser = (x, L, k, td, n, f) => { for (let j = -1; j <= 1; j++) for (let i = 0; i < n; i++) { const r = rng((k + j) * 977 + i * 131 + td * 7 + L.n * 31), px = ((i + 0.12 + r() * 0.76) / n) * L.w + j * L.w, o = f(r, i, k + j); if (!o) continue; const [g, ciz] = o; const G = g * 2 + 60; if (px + G < 0 || px - G > L.w) continue; x.save(); x.translate(px, 0); ciz(x); x.restore(); } };
const YAN = 'rgba(255,216,142,.85)';
const koyu = (pal) => css(pal[2], 0.34), acik = (pal) => css(pal[3], 0.3);
const su = (x, w, y) => x.fillRect(-2, y, w + 4, 130);

const YER = {
  // ── I. Kıyı: sisli göl, adalar, ölü ağaçlar, sazlık
  0: [
    (x, L, k, p) => { dag(x, L.w, k, 22, 100, 0.0052, 3, 0.9); },
    (x, L, k, p) => { dag(x, L.w, k, -8, 66, 0.011, 40, 0.3); ser(x, L, k, 1, 15, (r) => [30, (c) => cam(c, 0, -2 - r() * 20, 22 + r() * 34, r)]); if (k % 2 === 0) { x.fillRect(300, -30, 34, 40); minare(x, 350, 2, 92, 5); } },
    (x, L, k, p, pal) => { dag(x, L.w, k, -14, 30, 0.013, 9, 0); su(x, L.w, 4); ser(x, L, k, 2, 3, (r) => [90, (c) => agac(c, 0, 4, 120 + r() * 80, r, { kat: 6, egim: (r() - 0.5) * 0.3, yaprak: p ? 1.5 : 0 })]); ser(x, L, k, 3, 5, (r) => [40, (c) => saz(c, 0, 8, 26, 60, 30 + r() * 16, r)]); if (p) ser(x, L, k, 5, 2, (r) => [50, (c) => tasEv(c, 0, 6, 44, 30, r, { isik: YAN })]); else if (k % 2) kayik(x, 470, 12, 0.9, -0.12); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -16, 26, 0.012, 71, 0); ser(x, L, k, 7, 2, (r, i, q) => [170, (c) => agac(c, 0, 12, 250 + r() * 130, r, { kat: 7, egim: (r() - 0.5) * 0.42, yaprak: p ? 1.4 : 0 })]); ser(x, L, k, 8, 6, (r) => [60, (c) => saz(c, 0, 20, 30, 90, 48 + r() * 30, r)]); },
  ],
  // ── II. Batık köy: yamaca yığılmış evler, sudan çıkan çatılar ve yarım minare
  1: [
    (x, L, k, p) => { dag(x, L.w, k, 28, 122, 0.0046, 11, 1); x.save(); x.globalCompositeOperation = 'destination-out'; const r = rng(k * 7 + 3); for (let i = 0; i < 24; i++) { x.fillStyle = `rgba(0,0,0,${0.16 + r() * 0.2})`; const a = r() * L.w, b = -26 - r() * 62; x.beginPath(); x.moveTo(a, b); x.lineTo(a, b - 4); x.arc(a + 2.6, b - 4, 2.6, Math.PI, 0); x.lineTo(a + 5.2, b); x.fill(); } x.restore(); },
    (x, L, k, p, pal) => { dag(x, L.w, k, 6, 54, 0.008, 21, 0.3); const o = { isik: p ? YAN : 0, bos: koyu(pal) }; for (let kat = 0; kat < 4; kat++) ser(x, L, k, 10 + kat, 6, (r) => r() < 0.14 ? 0 : [44, (c) => tasEv(c, -20, -44 + kat * 15, 24 + r() * 24, 24 + r() * 16, r, { ...o, duz: r() > 0.4, yik: !p && r() > 0.7, dip: 90 })]); if (k % 2 === 0) minare(x, 410, -14, 128, 7); ser(x, L, k, 15, 5, (r) => [20, (c) => agac(c, 0, -4, 40 + r() * 20, r, { kat: 4, yaprak: p ? 2 : 0 })]); },
    (x, L, k, p, pal) => { const o = { isik: p ? YAN : 0, bos: koyu(pal) }; if (p) { dag(x, L.w, k, -6, 20, 0.012, 5, 0); ser(x, L, k, 20, 6, (r) => [70, (c) => tasEv(c, -34, 10, 50 + r() * 32, 44 + r() * 30, r, { ...o, duz: r() > 0.6 })]); ser(x, L, k, 21, 3, (r) => [60, (c) => agac(c, 0, 10, 100 + r() * 50, r, { kat: 5, yaprak: 1.8 })]); } else { su(x, L.w, 2); ser(x, L, k, 20, 4, (r, i) => [70, (c) => tasEv(c, -34, 30 + r() * 20, 54 + r() * 34, 38 + r() * 16, r, { ...o, yik: r() > 0.5, dip: 60 })]); if (k % 2) minare(x, 180, 62, 176, 11, 0.045); ser(x, L, k, 22, 2, (r) => [60, (c) => agac(c, 0, 10, 92 + r() * 60, r, { kat: 5, egim: (r() - 0.5) * 0.4 })]); const r = rng(k); let once = null; for (let i = 0; i < 4; i++) { const q = direk(x, 60 + i * 190, 8, 78 + ((i * 37) % 16), (((i * 53) % 10) - 5) * 0.022, r); if (once) tel(x, once, q, 15); once = q; } } },
    (x, L, k, p, pal) => { const o = { isik: p ? 'rgba(255,206,130,.8)' : 0, bos: koyu(pal) }; dag(x, L.w, k, -20, 24, 0.01, 33, 0); ser(x, L, k, 30, 2, (r, i, q) => (((q + i) % 3 + 3) % 3 === 0 ? [140, (c) => tasEv(c, -70, 16, 108 + r() * 30, 74 + r() * 30, r, { ...o, yik: !p })] : [150, (c) => agac(c, 0, 14, 210 + r() * 110, r, { kat: 7, egim: (r() - 0.5) * 0.34, yaprak: p ? 1.4 : 0 })])); ser(x, L, k, 31, 3, (r) => [50, (c) => saz(c, 0, 20, 20, 70, 36 + r() * 20, r)]); },
  ],
  // ── IV. Göl: karşı kıyı, kavaklar, ayaklı evler, iskeleler, söğüt
  2: [
    (x, L, k, p) => { dag(x, L.w, k, 30, 96, 0.0036, 61, 0.35); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -4, 40, 0.007, 27, 0.1); ser(x, L, k, 40, 4, (r) => [70, (c) => { for (let i = 0; i < 6; i++) { const h = 40 + r() * 34, q = -40 + i * 14; c.beginPath(); c.moveTo(q, -2); c.bezierCurveTo(q - h * 0.13, -h * 0.3, q - h * 0.1, -h * 0.8, q, -h); c.bezierCurveTo(q + h * 0.1, -h * 0.8, q + h * 0.13, -h * 0.3, q, -2); c.fill(); } }]); ser(x, L, k, 41, 4, (r) => [40, (c) => tasEv(c, 0, 2, 26 + r() * 18, 16 + r() * 12, r, { isik: p ? YAN : 0, bos: koyu(pal) })]); if (k % 2 === 0) minare(x, 520, 2, 84, 5); },
    (x, L, k, p, pal) => { su(x, L.w, 2); ser(x, L, k, 44, 2, (r, i) => [110, (c) => { ayakliEv(c, -40, 2, 62 + r() * 24, 34 + r() * 14, r, { isik: p ? YAN : 0, bos: koyu(pal), yik: !p && r() > 0.55 }); iskele(c, 46, 6, 66, 12, r); }]); ser(x, L, k, 45, 3, (r) => [44, (c) => { kayik(c, 0, 6, 0.55 + r() * 0.3, (r() - 0.5) * 0.1); if (r() > 0.5) line(c, 1.3, 2, 0, 5, -46 - r() * 14); }]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -24, 20, 0.01, 88, 0); ser(x, L, k, 47, 2, (r, i, q) => (((q + i) % 2 + 2) % 2 ? [170, (c) => sogut(c, 0, 16, 230 + r() * 70, r, p)] : [110, (c) => iskele(c, -80, 20, 170, 22, r)])); ser(x, L, k, 48, 5, (r) => [60, (c) => saz(c, 0, 22, 26, 80, 44 + r() * 30, r)]); },
  ],
  // ── VI. Çark: soğutma kuleleri, fabrika, pilonlar, boru köprüsü
  3: [
    (x, L, k, p) => { dag(x, L.w, k, 6, 30, 0.006, 14, 0.2); ser(x, L, k, 50, 2, (r) => [70, (c) => { const h = 130 + r() * 50; c.beginPath(); c.moveTo(-46, 6); c.bezierCurveTo(-26, -h * 0.5, -26, -h * 0.7, -31, -h); c.lineTo(31, -h); c.bezierCurveTo(26, -h * 0.7, 26, -h * 0.5, 46, 6); c.fill(); golgele(c, -46, 46, -h, h, 0.2); const g = c.globalAlpha; for (let i = 0; i < 12; i++) { c.globalAlpha = g * 0.5 * (1 - i / 12); puf(c, i * 9, -h - 12 - i * 8, 30 + i * 5); } c.globalAlpha = g; }]); ser(x, L, k, 51, 4, (r) => [40, (c) => baca(c, 0, 4, 90 + r() * 70, 6, 1, r)]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -8, 18, 0.01, 31, 0); ser(x, L, k, 53, 3, (r) => [120, (c) => fabrika(c, -70, 8, 110 + r() * 80, 52 + r() * 40, r, { isik: p ? 'rgba(255,170,90,.85)' : 0 })]); ser(x, L, k, 54, 4, (r) => [40, (c) => baca(c, 0, 8, 130 + r() * 70, 8, p || r() > 0.5, r)]); ser(x, L, k, 55, 2, (r) => [44, (c) => tank(c, 0, 8, 46 + r() * 22, 44 + r() * 22)]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -14, 16, 0.01, 51, 0); const r0 = rng(k + 5); boruHat(x, -2, L.w + 2, 14, 66, r0); ser(x, L, k, 57, 3, (r, i) => (i === 0 ? [90, (c) => pilon(c, 0, 14, 216 + r() * 50)] : i === 1 ? [70, (c) => suKulesi(c, 0, 14, 150 + r() * 30, r)] : p ? [170, (c) => vinc(c, 0, 14, 210, r() > 0.5 ? 1 : -1, 0.4)] : [70, (c) => { tank(c, -22, 14, 56, 74 + r() * 20); tank(c, 38, 14, 40, 50); }])); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -22, 20, 0.011, 77, 0); ser(x, L, k, 59, 2, (r, i, q) => (((q + i) % 2 + 2) % 2 ? [120, (c) => pilon(c, 0, 20, 300 + r() * 70)] : [150, (c) => { fabrika(c, -90, 20, 150 + r() * 40, 78 + r() * 26, r, { isik: p ? 'rgba(255,160,80,.8)' : 0 }); baca(c, 92, 20, 210, 13, 0, r); }])); },
  ],
  // ── X. Kuru göl: çatlak düzlük, karaya oturmuş tekneler, uzakta köy
  4: [
    (x, L, k, p) => { dag(x, L.w, k, 30, 128, 0.0052, 91, 0.9); },
    (x, L, k, p, pal) => { dag(x, L.w, k, 20, 46, 0.007, 53, 0.1); if (!p) { x.save(); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = 'rgba(0,0,0,.1)'; x.lineWidth = 2; for (let q = 0; q < 5; q++) { x.beginPath(); for (let i = -4; i <= L.w + 4; i += 12) x.lineTo(i, -14 + q * 8 + gur((k * L.w + i) * 0.02 + q) * 3); x.stroke(); } x.restore(); } ser(x, L, k, 60, 12, (r) => [44, (c) => tasEv(c, 0, -14 - r() * 22, 26 + r() * 24, 24 + r() * 22, r, { duz: r() > 0.35, isik: p ? YAN : 0, bos: koyu(pal), dip: 110 })]); if (k % 2 === 0) minare(x, 300, -24, 128, 7); ser(x, L, k, 61, 5, (r) => [20, (c) => agac(c, 0, -10, 46 + r() * 24, r, { kat: 4, yaprak: p ? 2 : 0 })]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -14, 15, 0.011, 15, 0); if (k % 2) { x.save(); x.translate(400, 12); vapur(x, 0.95, p ? 0 : -0.1); x.restore(); } else ser(x, L, k, 64, 1, (r) => [110, (c) => iskele(c, -70, 14, 150, 28, r)]); ser(x, L, k, 65, 3, (r) => [70, (c) => { kayik(c, 0, 12, 0.9 + r() * 0.5, p ? 0 : (r() - 0.5) * 0.5, !p && r() > 0.5); if (r() > 0.4) line(c, 1.6, 4, 4, 20, -58); }]); ser(x, L, k, 66, 2, (r) => [60, (c) => agac(c, 0, 12, 100 + r() * 50, r, { kat: 6, egim: (r() - 0.5) * 0.4, yaprak: p ? 1.6 : 0 })]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -24, 16, 0.012, 65, 0); ser(x, L, k, 68, 2, (r, i, q) => (((q + i) % 2 + 2) % 2 ? [150, (c) => agac(c, 0, 14, 220 + r() * 90, r, { kat: 7, egim: (r() - 0.5) * 0.5, yaprak: p ? 1.4 : 0 })] : [110, (c) => { kayik(c, 0, 20, 2.3, -0.16, 1); }])); for (let i = 0; i < 6; i++) line(x, 4, 60 + i * 26, 30, 62 + i * 26 + (i % 3), -18 - ((i * 7) % 16)); },
  ],
  // ── III. Hurda şehir: üst üste binmiş apartmanlar, hurda tepeleri, vinçler
  5: [
    (x, L, k, p) => { ser(x, L, k, 70, 11, (r) => [50, (c) => { const w = 30 + r() * 34, h = 90 + r() * 150; c.fillRect(-w / 2, 40 - h, w, h + 70); if (r() > 0.5) c.fillRect(-w / 4, 24 - h, w / 2, 20); if (r() > 0.6) line(c, 1.2, 0, 30 - h, 0, -h); }]); },
    (x, L, k, p, pal) => { ser(x, L, k, 72, 8, (r) => [70, (c) => apartman(c, -30, 20, 46 + r() * 36, 96 + r() * 150, r, { isik: p ? YAN : 0 })]); if (k % 2) vinc(x, 200, 20, 300, 1, 0.3); },
    (x, L, k, p, pal) => { ser(x, L, k, 74, 2, (r) => [90, (c) => apartman(c, -40, 26, 66 + r() * 30, 74 + r() * 90, r, { isik: p ? YAN : 0 })]); ser(x, L, k, 75, 3, (r) => [150, (c) => hurda(c, 0, 26, 190 + r() * 80, 62 + r() * 34, r)]); const r = rng(k + 9); let once = null; for (let i = 0; i < 4; i++) { const q = direk(x, 90 + i * 190, 20, 128 + r() * 20, (r() - 0.5) * 0.08, r); if (once) { tel(x, once, q, 20); tel(x, [once[0] + 6, once[1] + 9], [q[0] + 6, q[1] + 9], 26); } once = q; } },
    (x, L, k, p, pal) => { dag(x, L.w, k, -18, 20, 0.012, 7, 0); ser(x, L, k, 77, 2, (r, i, q) => (((q + i) % 2 + 2) % 2 ? [190, (c) => hurda(c, 0, 22, 260 + r() * 60, 96 + r() * 40, r)] : [110, (c) => { for (let i = 0; i < 5; i++) araba(c, (r() - 0.5) * 14, 18 - i * 19, 1.15, (r() - 0.5) * 0.12); }])); },
  ],
  // ── V. Yankı: kemer kemer içinde, aralarından ışık geçer
  6: [
    (x, L, k, p) => { dag(x, L.w, k, 18, 60, 0.005, 44, 0.5); kemer(x, -2, 20, L.w + 4, 96, 9, rng(1), { ac: 0.36 }); },
    (x, L, k, p, pal) => { const r = rng(k + 2); kemer(x, -2, 24, L.w + 4, 250, 4, r, { kat2: 1, ac: 0.35, om: 0.52, orgu: 1 }); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -14, 18, 0.01, 12, 0); const r = rng(k + 4), y = ((k % 2) + 2) % 2, a = 70 + r() * 60, w = 470; kemer(x, a, 20, w, 300, 2, r, { yik: y && !p, ac: 0.34, om: 0.6, orgu: 1 }); for (let i = 0; i < 6; i++) sarmasik(x, a + 20 + r() * (w * 0.45), -280 + r() * 10, 40 + r() * 70, r); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -22, 18, 0.011, 17, 0); const r = rng(k + 6), a = 120 + r() * 260, w = 66; x.fillRect(a, -470, w, 520); x.fillRect(a - 12, -14, w + 24, 60); x.fillRect(a - 7, -24, w + 14, 12); golgele(x, a, a + w, -470, 500, 0.3); for (const d of [-1, 1]) { const X = d > 0 ? a + w : a; x.beginPath(); x.moveTo(X, -250); x.quadraticCurveTo(X + d * 20, -380, X + d * 130, -470); x.lineTo(X, -470); x.fill(); } sarmasik(x, a + 8, -300, 120 + r() * 80, r); sarmasik(x, a + w - 9, -330, 150, r); x.beginPath(); for (let i = 0; i < 9; i++) { const q = a + (r() - 0.5) * 260, b = 8 + r() * 16; x.rect(q, 14 - b * 0.6, b * 1.5, b + 20); } x.fill(); },
  ],
  // ── VIII. Kış bahçesi: karlı tepeler, demir sera, parmaklık, kara ağaçlar
  7: [
    (x, L, k, p) => { dag(x, L.w, k, 20, 74, 0.0045, 23, 0.1); ser(x, L, k, 80, 16, (r) => [20, (c) => cam(c, 0, -22, 26 + r() * 22, r)]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -6, 24, 0.008, 71, 0); ser(x, L, k, 82, 7, (r) => [60, (c) => agac(c, 0, 0, 76 + r() * 60, r, { kat: 5, yaprak: p ? 1.9 : 0 })]); parmaklik(x, 0, L.w, 6, 26, rng(k)); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -14, 12, 0.01, 19, 0); const r = rng(k + 11), y = ((k % 2) + 2) % 2; if (y) sera(x, 190 + r() * 90, 14, 300, 156, r, { cam: p ? 'rgba(255,232,170,.5)' : 'rgba(255,255,255,.3)' }); else { cardak(x, 210 + r() * 60, 14, 96, 118); bank(x, 470, 14, 1); } ser(x, L, k, 84, 2, (r) => [90, (c) => agac(c, 0, 14, 150 + r() * 60, r, { kat: 6, yaprak: p ? 1.6 : 0 })]); parkFeneri(x, 610, 14, 84, p ? YAN : 0); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -24, 14, 0.012, 29, 0); const r = rng(k + 13); ser(x, L, k, 86, 1, (r) => [200, (c) => agac(c, 0, 16, 290 + r() * 90, r, { kat: 7, w: 9, yaprak: p ? 1.3 : 0 })]); if (k % 2) parmaklik(x, 30, 290, 20, 54, r); parkFeneri(x, 560 + r() * 90, 20, 132, p ? YAN : 0); },
  ],
  // ── IX. Orman: sonu görünmeyen gövdeler
  8: [
    (x, L, k, p) => { dag(x, L.w, k, 40, 70, 0.009, 83, 0.4); ser(x, L, k, 90, 22, (r) => [30, (c) => cam(c, 0, -30, 70 + r() * 60, r)]); },
    (x, L, k, p) => { dag(x, L.w, k, -4, 20, 0.01, 8, 0); ser(x, L, k, 91, 15, (r) => [40, (c) => govde(c, 0, 4, 5 + r() * 6, 480, r, { dal: 2 })]); },
    (x, L, k, p) => { dag(x, L.w, k, -14, 20, 0.012, 38, 0); ser(x, L, k, 93, 6, (r) => [90, (c) => govde(c, 0, 14, 13 + r() * 10, 500, r, { dal: 4 })]); ser(x, L, k, 94, 6, (r) => [40, (c) => egrelti(c, 0, 14, 24 + r() * 14, r)]); },
    (x, L, k, p) => { dag(x, L.w, k, -24, 20, 0.012, 68, 0); ser(x, L, k, 95, 2, (r) => [160, (c) => govde(c, 0, 24, 30 + r() * 20, 520, r, { dal: 3 })]); ser(x, L, k, 96, 5, (r) => [60, (c) => egrelti(c, 0, 24, 40 + r() * 20, r)]); },
  ],
  // ── VII. Eğri evler: birbirine yaslanan, üstüne eğilen bir kasaba
  9: [
    (x, L, k, p) => { dag(x, L.w, k, 20, 70, 0.006, 73, 0.8); ser(x, L, k, 100, 12, (r) => [40, (c) => egriEv(c, -14, -6, 18 + r() * 14, 40 + r() * 46, (r() - 0.5) * 0.4, r)]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -4, 24, 0.008, 3, 0); ser(x, L, k, 101, 10, (r) => [70, (c) => egriEv(c, -24, 8, 34 + r() * 22, 62 + r() * 60, (r() - 0.5) * 0.44, r, { isik: p ? YAN : 0 })]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -14, 16, 0.01, 47, 0); ser(x, L, k, 103, 4, (r) => [130, (c) => egriEv(c, -34, 18, 56 + r() * 26, 100 + r() * 66, (r() - 0.5) * 0.46, r, { isik: p ? YAN : 0 })]); ser(x, L, k, 104, 2, (r) => [60, (c) => agac(c, 0, 16, 100 + r() * 40, r, { kat: 5, yay: 1.5, yaprak: p ? 1.5 : 0 })]); ser(x, L, k, 107, 5, (r) => [110, (c) => tel(c, [-100, -110 - r() * 60], [100, -100 - r() * 70], 30 + r() * 26)]); },
    (x, L, k, p, pal) => { dag(x, L.w, k, -24, 16, 0.011, 57, 0); ser(x, L, k, 106, 2, (r, i, q) => (((q + i) % 2 + 2) % 2 ? [170, (c) => agac(c, 0, 18, 210 + r() * 70, r, { kat: 7, yay: 1.7, egim: (r() - 0.5) * 0.7, yaprak: p ? 1.3 : 0 })] : [60, (c) => egriFener(c, 0, 18, 150 + r() * 30, r)])); },
  ],
  // ── Çöl: bıçak sırtı kumullar, kervan, yıkık han
  10: [
    (x, L, k, p) => { kumul(x, L.w, [[128, 1, 0.3], [92, 2, 0.1], [60, 3, 0.62]], rng(k), 0.14); },
    (x, L, k, p) => { const r = rng(k + 3); kumul(x, L.w, [[96, 1, 0.55], [62, 2, 0.24]], r, 0.18); if (k % 2) kervan(x, 150 + r() * 160, -40, 0.72, 6); },
    (x, L, k, p, pal) => { const r = rng(k + 5); if (k % 2 === 0) { kervansaray(x, 330, -14, 210, 70, r); for (let i = 0; i < 4; i++) hurma(x, 250 + i * 26 + r() * 12, 30, 70 + r() * 40, r); } kumul(x, L.w, [[62, 1, 0.12], [36, 3, 0.5]], r, 0.22); },
    (x, L, k, p) => { const r = rng(k + 8); kumul(x, L.w, [[70, 1, 0.4], [34, 2, 0.05]], r, 0.26); if (k % 3 === 1) for (let i = 0; i < 2; i++) hurma(x, 300 + i * 70, 20, 150 + r() * 60, r); },
  ],
};
// Karaya oturmuş vapur: eğik gövde, köşk, baca; altında kuruyan gölün izi
const vapur = (c, s, a) => { c.save(); c.rotate(a); c.scale(s, s); c.beginPath(); c.moveTo(-96, -26); c.quadraticCurveTo(-88, 4, -66, 8); c.lineTo(72, 8); c.quadraticCurveTo(92, -2, 102, -34); c.lineTo(80, -24); c.closePath(); c.fill(); c.fillRect(-58, -46, 108, 22); c.fillRect(-64, -49, 120, 4); c.fillRect(-30, -66, 56, 18); c.fillRect(-34, -69, 64, 4); c.save(); c.translate(2, -66); c.rotate(-0.08); c.fillRect(-9, -34, 18, 36); c.fillRect(-11, -36, 22, 5); c.restore(); line(c, 1.6, 66, -26, 72, -92); line(c, 1.6, -78, -24, -76, -66); line(c, 0.8, 72, -90, 10, -98); line(c, 0.8, 72, -90, 100, -34); boyali(c, 'rgba(0,0,0,.28)', () => { for (let i = 0; i < 8; i++) c.fillRect(-50 + i * 12.6, -42, 7, 8); for (let i = 0; i < 4; i++) c.fillRect(-24 + i * 12, -62, 7, 8); for (let i = 0; i < 9; i++) disc(c, -62 + i * 16, -9, 2.4); }); c.restore(); };
const SULU = { 0: 2, 1: 2, 2: 2 }; // yansıması olan katman
export const LAYERS = [
  { n: 0, p: 0.035, w: 860, res: 0.6, d: 0.17, y: -26, fog: 0.5 },
  { n: 1, p: 0.1, w: 760, res: 0.8, d: 0.31, y: -12, fog: 0.5 },
  { n: 2, p: 0.22, w: 740, res: 0.95, d: 0.47, y: 2, fog: 0.44 },
  { n: 3, p: 0.44, w: 780, res: 0.9, d: 0.64, y: 22, fog: 0.4 },
];
// Karonun dolu boyu: boş gök boşuna boyanmaz
const BOY = [{ 3: 290, 5: 270, 9: 170, 8: 220 }, { 5: 360, 6: 290, 8: 460, 3: 300, 9: 260 }, {}, {}];
export const boyu = (L, ch) => BOY[L.n][ch] ?? [235, 230, 460, 460][L.n];
export const taban = (L, fog, ink) => mix(mix(fog, ink, L.d * 0.35), fog, L.fog);
export const FRONT = { n: 9, p: 1.45, w: 900, res: 0.2, d: 1, draw(x, r, k, t, ch, pal) { // odak dışı ön plan: bölümün kendi eşyası
  if (ch === 10) return; x.fillStyle = x.strokeStyle = css(pal[2], 0.94); x.lineCap = 'round'; const n = r() > 0.45 ? 1 : 2;
  for (let q = 0; q < n; q++) { const bx = 180 + q * 370 + r() * 160; if (ch === 3) { x.lineWidth = 16; x.beginPath(); x.moveTo(bx - 130, 20); x.lineTo(bx, -6); x.quadraticCurveTo(bx + 20, -10, bx + 20, 20); x.lineTo(bx + 20, 110); x.stroke(); disc(x, bx, -4, 18); } else if (ch === 5) { x.lineWidth = 9; line(x, 9, bx, 110, bx + 24, -50); line(x, 7, bx - 50, 100, bx + 70, 0); x.beginPath(); x.arc(bx - 50, 70, 34, 0, TAU); x.arc(bx - 50, 70, 15, 0, TAU, true); x.fill(); } else if (ch === 6) { for (let i = 0; i < 4; i++) { x.save(); x.translate(bx + i * 46, 70 - r() * 30); x.rotate((r() - 0.5) * 0.7); x.fillRect(-30, -20, 60, 70); x.restore(); } } else if (ch === 8) egrelti(x, bx, 70, 120 + r() * 40, r); else if (ch === 7) { agac(x, bx, 110, 260, r, { kat: 4, w: 9, egim: 0.3 }); } else for (let i = 0; i < 15; i++) { const h = 60 + r() * 120, b = (r() - 0.5) * 90, px = bx + (r() - 0.5) * 150; x.lineWidth = 3 + r() * 4; x.beginPath(); x.moveTo(px, 100); x.quadraticCurveTo(px + b * 0.2, 60 - h * 0.6, px + b, 60 - h); x.stroke(); if (ch < 3 && r() > 0.6) disc(x, px + b, 60 - h, 5, 15); } }
} };

let T1 = null, T2 = null;
export function karo(L, k, t, ch, pal) {
  const c = tuval(L.w * L.res, 560 * L.res), x = c.getContext('2d'), [, fog, ink, sun] = pal; x.scale(L.res, L.res); x.translate(0, 460);
  if (L.n === 9) { L.draw(x, rng(k * 101 + 63 + ch * 31 + (t === 'past' ? 3 : 0)), k, t, ch, pal); return c; }
  const past = t === 'past', d = L.d * (ch === 7 ? 0.9 : ch === 10 ? 0.74 : ch === 4 ? [2, 1.5, 1.25, 1.1][L.n] : 1), g = x.createLinearGradient(0, -300, 0, 70); g.addColorStop(0, css(mix(fog, ink, d))); g.addColorStop(0.72, css(mix(fog, ink, d * 0.66))); g.addColorStop(1, css(mix(fog, ink, L.d * 0.35)));
  x.fillStyle = x.strokeStyle = g; x.lineCap = x.lineJoin = 'round'; YER[ch][L.n](x, L, k, past, pal);
  // ışık alan kenar: üstü açık her yüz ince bir çizgi kadar aydınlanır
  const W = c.width, H = c.height; T1 ||= tuval(8, 8); if (T1.width < W || T1.height < H) { T1.width = Math.max(T1.width, W); T1.height = Math.max(T1.height, H); } const q = T1.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'destination-out'; const e = Math.max(1, 1.5 * L.res); q.drawImage(c, -e, e); q.clearRect(W - e - 1, 0, e + 1, H); q.globalCompositeOperation = 'source-in'; q.fillStyle = css(mix(sun, [255, 255, 255], 0.1)); q.fillRect(0, 0, W, H); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = [0.07, 0.17, 0.26, 0.26][L.n] * (past ? 1.25 : 1); x.drawImage(T1, 0, 0, W, H, 0, 0, W, H); x.restore();
  if (SULU[ch] === L.n && !past) { // su: kıyıdakiler ters düşer, çizgi çizgi dağılır
    const y0 = 460 + 6, n = 20, b = 94 / n; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(c, 0, 0); x.fillStyle = css(mix(fog, ink, L.d * 0.3)); x.fillRect(0, y0 * L.res, W, H); for (let i = 0; i < n; i++) { const s = y0 - (i + 1) * b * 1.5, o = Math.sin(i * 2.1) * (0.6 + i * 0.16) * L.res; x.globalAlpha = 0.62 * (1 - i / n); x.save(); x.translate(o, (y0 + (i + 1) * b) * L.res); x.scale(1, -1); x.drawImage(T1, 0, Math.max(0, s * L.res), W, b * 1.5 * L.res, 0, 0, W, b * L.res + 0.4); x.restore(); } x.restore(); x.strokeStyle = css(sun, 0.2); x.lineWidth = 0.8; x.beginPath(); const r = rng(k + 70); for (let i = 0; i < 34; i++) { const l = 6 + r() * 34, a = 2 + r() * (L.w - l - 4), y = 8 + r() ** 1.6 * 70; x.moveTo(a, y); x.lineTo(a + l, y); } x.stroke(); }
  // sis: dibe çöker, katmanları birbirinden ayırır
  const s = x.createLinearGradient(0, -210, 0, 34); s.addColorStop(0, css(fog, 0)); s.addColorStop(0.6, css(fog, L.fog * 0.42)); s.addColorStop(1, css(fog, L.fog)); x.fillStyle = s; x.fillRect(-1, -460, L.w + 2, 562); return c;
}
// Kaynağından yelpaze gibi açılan huzme
const HZ = new Map();
export function huzme(renk) { if (HZ.has(renk)) return HZ.get(renk); if (HZ.size > 30) HZ.clear(); const W = 64, H = 160, o = tuval(W, H), x = o.getContext('2d'); for (let j = 0; j < H; j++) { const t = (j + 0.5) / H, w = lerp(0.1, 0.5, t) * W, g = x.createLinearGradient(W / 2 - w, 0, W / 2 + w, 0), a = Math.min(1, t * 3.4) ** 1.6 * (1 - t) ** 1.2; g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, j, W, 1); } x.globalCompositeOperation = 'source-in'; x.fillStyle = renk; x.fillRect(0, 0, W, H); HZ.set(renk, o); return o; }
// Bulut: bir kez örülür, bölümün ışığına boyanır
let BU = null; const BC = new Map();
export function bulut(renk) { if (BC.has(renk)) return BC.get(renk); if (BC.size > 16) BC.clear(); if (!BU) { const W = 256, H = 96; BU = tuval(W, H); const x = BU.getContext('2d'), I = x.createImageData(W, H), h = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); }, vn = (u, v, p) => { const a = Math.floor(u), b = Math.floor(v), e = (q) => q * q * (3 - 2 * q), f = e(u - a), g = e(v - b), m = (q) => ((q % p) + p) % p; return lerp(lerp(h(m(a), b), h(m(a + 1), b), f), lerp(h(m(a), b + 1), h(m(a + 1), b + 1), f), g); }; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let v = 0, a = 0.5; for (let o = 0, f = 1; o < 5; o++, f *= 2) { v += a * vn((i / W) * 4 * f, (j / H) * 3.4 * f + o * 9, 4 * f); a *= 0.5; } const e = Math.sin((Math.PI * (j + 0.5)) / H) ** 0.7; I.data[(j * W + i) * 4 + 3] = 255 * clamp((v - 0.4) * 2.6, 0, 1) * e; } x.putImageData(I, 0, 0); } const o = tuval(256, 96), x = o.getContext('2d'); x.drawImage(BU, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = renk; x.fillRect(0, 0, 256, 96); BC.set(renk, o); return o; }
