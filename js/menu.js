// Bölümler: yan yana duran on kıyı. Ulaşılan kıyıdan su çekilmiştir, ötekiler hâlâ su altındadır ve ne oldukları söylenmez
import { yunus } from './yunus.js';
import { rng, person, lantern, wreck, hoard, arches, line } from './art.js';
import { agac, egriEv, sera, parkFeneri, govde, egrelti, tasEv } from './siluet.js';
import { gunesCiz } from './gok.js';
import { t } from './dil.js';
const TAU = Math.PI * 2, W = 300, H = 390, Y = 312;
const HUE = [['#26343a', '#9db6b8', '#dfe9e4'], ['#5c2622', '#f49648', '#ffd29b'], ['#4a432f', '#b8a67a', '#ffe9a8'], ['#2b3238', '#8d8b8c', '#c9c0c0'], ['#30364a', '#8f98b4', '#e6ecff'], ['#33322f', '#8f8a80', '#ffb87a'], ['#2b332c', '#7d8c7a', '#dfe8c4'], ['#5a666c', '#ccd6d8', '#ffffff'], ['#2a1f24', '#7d6266', '#ffb79a'], ['#4c4a44', '#d8cfb8', '#fffaf0']];
const cark = (c, X, r) => { const y = Y - r * 0.9; c.lineWidth = r * 0.2; c.beginPath(); c.arc(X, y, r * 0.8, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; line(c, r * 0.17, X + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, X + Math.cos(a) * r * 1.06, y + Math.sin(a) * r * 1.06); if (i % 2) line(c, r * 0.07, X, y, X + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); } c.beginPath(); c.arc(X, y, r * 0.16, 0, TAU); c.fill(); };
const CIZ = [
  (c) => { agac(c, 216, Y, 130, rng(4)); wreck(c, 128, Y); },
  (c) => { c.save(); c.beginPath(); c.rect(0, 0, W, Y - 12); c.clip(); gunesCiz(c, 150, Y - 18, 58, 1, 0.4); c.restore(); c.fillRect(0, Y - 12, 62, 100); c.fillRect(238, Y - 12, 62, 100); },
  (c) => { hoard(c, 150, Y, rng(3)); },
  (c) => { c.save(); yunus(c, 156, Y - 92, 1.2, { scale: 0.56, dir: -1, mouth: 0.1 }); c.restore(); },
  (c) => { arches(c, 24, Y, 252, 150, 3); },
  (c) => { cark(c, 112, 62); cark(c, 212, 40); cark(c, 262, 20); },
  (c) => { const r = rng(5); egriEv(c, 78, Y, 56, 100, -0.16, r); egriEv(c, 158, Y, 66, 134, 0.14, r); egriEv(c, 238, Y, 48, 84, -0.1, r); },
  (c) => { sera(c, 46, Y, 168, 108, rng(3), {}); parkFeneri(c, 250, Y, 90); },
  (c) => { const r = rng(9); for (const x of [34, 104, 172, 262]) govde(c, x, Y, 14 + r() * 10, 190, r, { dal: 3 }); egrelti(c, 140, Y, 26, r); },
  (c) => { c.fillRect(112, Y - 178, 76, 184); c.beginPath(); c.moveTo(104, Y - 176); c.lineTo(150, Y - 224); c.lineTo(196, Y - 176); c.fill(); tasEv(c, 30, Y, 70, 48, rng(6), {}); c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(150, Y - 140, 23, 0, TAU); c.fill(); c.restore(); line(c, 3, 150, Y - 140, 150, Y - 157); line(c, 3, 150, Y - 140, 162, Y - 134); },
];
function boya(cv, i, kiz) {
  const k = cv.height / H, c = cv.getContext('2d'), r = rng(i * 7 + 2), [ust, alt, isik] = HUE[i], w = cv.width / k; c.scale(k, k); const sol = (w - W) / 2;
  let g = c.createLinearGradient(0, 0, 0, Y); g.addColorStop(0, ust); g.addColorStop(1, alt); c.fillStyle = g; c.fillRect(0, 0, w, H); g = c.createRadialGradient(w / 2, Y * 0.74, 0, w / 2, Y * 0.74, 170); g.addColorStop(0, isik); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 0.5; c.fillStyle = g; c.fillRect(0, 0, w, H); c.globalAlpha = 1;
  const o = Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height }), q = o.getContext('2d'); q.scale(k, k); q.translate(sol, 0); q.fillStyle = q.strokeStyle = '#070b0d'; q.lineCap = q.lineJoin = 'round'; q.save(); if (i !== 1) { q.translate(W / 2, Y); q.scale(0.84, 0.84); q.translate(-W / 2, -Y); } try { CIZ[i](q); } catch { /* çizim yoksa kıyı boş kalır */ } q.restore(); q.fillStyle = q.strokeStyle = '#070b0d';
  if (i !== 1) { q.beginPath(); q.moveTo(-sol, H); for (let x = -sol; x <= w; x += 10) q.lineTo(x, Y - 1 + Math.sin(x * 0.03 + i) * 2 + r() * 2); q.lineTo(w, H); q.fill(); for (let x = -sol; x < w; x += 5) line(q, 0.8, x, Y + 2, x + (r() - 0.5) * 5, Y - 2 - r() * 9); } c.drawImage(o, 0, 0, w, H);
  if (i === 1) { g = c.createLinearGradient(0, Y - 12, 0, H); g.addColorStop(0, 'rgba(180,84,44,.9)'); g.addColorStop(1, 'rgba(30,10,10,1)'); c.fillStyle = g; c.fillRect(62 + sol, Y - 12, 176, 100); c.fillStyle = 'rgba(255,226,160,.8)'; for (let j = 0; j < 14; j++) { const y = Y - 10 + (j / 14) ** 1.5 * 70, l = 10 + r() * 30; c.fillRect(w / 2 - l + (r() - 0.5) * 20, y, l * 2, 1.2); } }
  if (kiz) { c.fillStyle = c.strokeStyle = '#070b0d'; const x = w / 2 - 58; lantern(c, x + 9, Y - 16, 40); if (kiz !== true) { c.save(); c.translate(x, Y + 2); c.scale(1.12, 1.12); kiz(c); c.restore(); } else { person(c, x, Y + 2, 34, { skirt: true, a1: [0.6, 0.6] }); c.strokeStyle = '#c02a26'; line(c, 3, x - 1, Y - 22, x - 12, Y - 19, x - 21, Y - 21); } }
}
// o: names, asks, conf, cps, best, done, now, yazi, git
export function kiyilar(root, o) {
  const el = (tag, p = {}, ...k) => { const n = Object.assign(document.createElement(tag), p); n.append(...k); return n; }, acik = o.cps.map((cp) => o.done || cp <= o.best), son = Math.max(1, acik.lastIndexOf(true) + 1), kutu = el('div', { className: 'kiyilar' }); let sec = -1;
  root.append(kutu); const K = [];
  const bak = (i) => { if (i === sec) return; sec = i; K.forEach((n, j) => { n.classList.toggle('sec', j === i); n.setAttribute('aria-pressed', j === i); }); };
  for (let i = 0; i < son; i++) {
    const cv = el('canvas'), gecti = o.done || i < son - 1, b = el('button', { className: 'kiyi' }, cv, el('span', { className: 'dik', textContent: t(o.names[i]) }), el('span', { className: 'yazi' }, el('b', { textContent: t(o.names[i]) }), el('span', { textContent: t(o.asks[i]) }), el('small', { textContent: gecti ? t(o.conf[i]) : '' }), el('em', { textContent: t('Buradan başla') })));
    b.setAttribute('aria-label', `${t(o.names[i])}. ${t(o.asks[i])} ${t('Buradan başla')}`); let dokun = false;
    b.addEventListener('pointerdown', (e) => { dokun = e.pointerType === 'touch' && sec !== i; }); b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && bak(i)); b.addEventListener('focus', () => { if (!dokun) bak(i); });
    b.addEventListener('click', () => { if (dokun || sec !== i) { bak(i); dokun = false; return; } o.git(o.cps[i], i); }); K.push(b); kutu.append(b);
  }
  if (son < 10) kutu.append(el('div', { className: 'deniz', style: `flex-grow:${10 - son}` }, el('span', { textContent: t('Henüz varılmadı') })));
  bak(Math.min(o.now, son - 1)); requestAnimationFrame(() => { const d = Math.min(2, devicePixelRatio || 1), h = kutu.clientHeight || 400, w = Math.max(W * h / H, kutu.clientWidth * 0.34); K.forEach((b, i) => { const cv = b.firstChild; cv.width = w * d; cv.height = h * d; cv.style.width = `${w}px`; boya(cv, i, i === o.now && (o.kiz || true)); }); });
  return K[sec];
}
