// Alkış: boş bir tiyatro, bir ışık ve alkışlayan bir salon. Salondakilerin hepsi kendisidir; alkış uzadıkça gölgesi büyür
import { lantern, line, disc, rng } from './art.js';
import { golgeBeden } from './golge.js';
import { etDizi, etVar } from './et.js';
import { acikta } from './engel.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

export const sahneBas = (s) => { if (s.L.sahne && s.p.x > s.L.sahne.son) { s.sandi.add(1); s.kacti = true; } s.sh = s.L.sahne ? { st: s.sandi.has(1) ? 'sustu' : 'bos', t: 0, g: s.sandi.has(1) ? 0.6 : 0, x: 0 } : null; };
export function sahneAdim(s, dt) {
  const D = s.L.sahne, q = s.sh, p = s.p; if (!D || p.x < D.x0 - 900 || p.x > D.son + 700) return; const go = (st) => { q.st = st; q.t = 0; }; q.t += dt;
  if (q.st === 'bos') { if (p.x > D.x0 + 60 && p.x < D.x1 && p.ground) { go('isik'); s.emit('isikvur', { x: p.x }); } }
  else if (q.st === 'isik') { if (q.t > 1.2) { go('alkis'); s.emit('alkisbas'); } }
  else if (q.st === 'alkis') {
    q.g = Math.min(1, q.g + (dt / 8) * (p.low ? 2 : 1)); if ((q.a = (q.a || 0) - dt) < 0) { q.a = 0.05; s.emit('alkis', { v: clamp(q.t / 2, 0, 1) }); } if (q.t > 2.4 && !q.soz) { q.soz = 1; s.emit('sansoz', { n: 0 }); }
    if (q.t > 9 || p.x > D.x1 - 8 || p.x < D.x0 - 10) { q.x = p.x; q.f = p.face; go('dur'); s.emit('dondu', { x: p.x }); }
  } else if (q.st === 'dur') { if (q.t > 1.5 && !q.bak) { q.bak = 1; s.emit('baktilar'); } if (q.t > 2.9 || (q.t > 1.7 && p.x > D.x1 + 70)) { s.sandi.add(1); basla(s, q.x); } }
  else if (q.st === 'sustu' && !s.kacti && !s.sur && p.x > D.x && p.x < D.son) basla(s, D.x - 60);
  const w = s.sur; if (w) { w.t += dt; w.x += Math.min(111 + 12 * q.g, 30 + w.t * 80) * dt; w.x = Math.max(w.x, p.x - 165); if (w.x > p.x - 9) return s.die('shade'); if (p.x > D.son) { s.sur = null; s.kacti = true; s.emit('dagildi', { x: w.x }); } }
}
function basla(s, x) { s.sh.st = 'kos'; s.sh.t = 0; s.sur = { x: Math.min(x, s.p.x - 120), t: 0 }; s.emit('kos'); }
export const golgeBoy = (s) => { const D = s.L.sahne, k = clamp((s.p.x - D.x1) / (D.son - D.x1), 0, 1); return lerp(2.1 + 1.5 * s.sh.g, 1.15, k ** 0.8); };

const KIR = (a) => [Math.round(38 + 74 * a), Math.round(9 + 16 * a), Math.round(11 + 15 * a)], rk = (q, a = 1) => `rgba(${q.join()},${a})`;
function perde(c, x, w, y0, y1, a, T, d) { // ağır kadife: kıvrımlar, dipte hafif salınım
  const n = Math.round(w / 9); for (let i = 0; i < n; i++) { const u = i / n, X = x + u * w, s = Math.sin(T * 0.6 + i * 0.7) * 1.4, k = KIR(a); const g = c.createLinearGradient(X, 0, X + w / n, 0); g.addColorStop(0, rk(k.map((v) => v * 0.28 | 0))); g.addColorStop(0.45, rk(k)); g.addColorStop(1, rk(k.map((v) => v * 0.34 | 0))); c.fillStyle = g; c.beginPath(); c.moveTo(X, y0); c.lineTo(X + w / n + 0.6, y0); c.quadraticCurveTo(X + w / n + 0.6 + d * 5, (y0 + y1) / 2, X + w / n + 0.6 + s, y1); c.lineTo(X + s, y1); c.quadraticCurveTo(X + d * 5, (y0 + y1) / 2, X, y0); c.fill(); }
}
export function sahneArka(R, c, x0, x1, ink, T, past) {
  const s = R.s, D = s.L.sahne, q = s.sh; if (!D || x1 < D.x0 - 200 || x0 > D.son + 500) return; const xa = D.x0 - 34, xb = D.x1 + 34, y = D.y, H = 214, dt = clamp(T - (R.shT ?? T), 0, 0.05); if (!past) R.shT = T;
  const yan = q.st === 'isik' ? (q.t > 0.1 ? 1 : 0) * (q.t < 0.5 ? 0.55 + 0.45 * Math.sin(q.t * 60) : 1) : q.st === 'alkis' ? 1 : q.st === 'dur' ? 0.62 : 0, al = past ? 0 : (R.shL = lerp(R.shL || 0, yan, 1 - Math.exp(-dt * (yan ? 14 : 3)))), am = 0.12 + 0.88 * al;
  c.save(); if (x1 > xa - 80 && x0 < xb + 80) {
    // sahne kutusu
    let g = c.createLinearGradient(0, y - H, 0, y); g.addColorStop(0, '#080607'); g.addColorStop(1, `rgb(${20 + 62 * al | 0},${15 + 42 * al | 0},${14 + 27 * al | 0})`); c.fillStyle = g; c.fillRect(xa - 3, y - H, xb - xa + 6, H); c.fillStyle = '#0b0808'; c.beginPath(); c.moveTo(xa - 3, y - 0.5); c.lineTo(xa - 3, y + 18); c.lineTo(D.x0 + 1, y); c.fill(); c.fillRect(D.x1, y - 0.5, xb + 3 - D.x1, 21); // sütun aralarından ve perdenin altından gök sızmaz
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.8; c.beginPath(); for (let x = xa + 26; x < xb; x += 26) { c.moveTo(x, y - H); c.lineTo(x, y); } c.stroke();
    R.shX = lerp(R.shX ?? s.p.x, q.st === 'dur' ? q.x : clamp(s.p.x, D.x0, D.x1), 1 - Math.exp(-dt * 3.4)); const sx = R.shX;
    if (al > 0.02) { g = c.createRadialGradient(sx, y - 62, 8, sx, y - 62, 150); g.addColorStop(0, `rgba(255,222,164,${0.42 * al})`); g.addColorStop(0.55, `rgba(240,176,104,${0.2 * al})`); g.addColorStop(1, 'rgba(240,170,100,0)'); c.fillStyle = g; c.fillRect(xa, y - H, xb - xa, H); }
    // perdeye düşen gölgesi: alkış uzadıkça büyür. Alkış kesilince artık onunla kıpırdamaz
    if (!past && (q.st === 'alkis' || q.st === 'dur') && R.girl.q) { const k = lerp(1.25, 2.1 + 1.5 * q.g, q.st === 'dur' ? 1 : ez(q.t / 3)), n = q.st === 'dur' ? ez((q.t - 1) / 1.5) : 0; c.save(); c.beginPath(); c.rect(xa, y - H, xb - xa, H); c.clip();
      // ışığın düşürdüğü gerçek gölge: kıyısı yumuşak, büyüdükçe daha da yumuşar
      const S = 2.6 - q.g, o = (R.shD ||= Object.assign(document.createElement('canvas'), { width: 360, height: 250 })), g2 = o.getContext('2d'); if (q.st === 'alkis' || !R.shF) { g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, 360, 250); g2.setTransform(S, 0, 0, S, (60 - s.p.x) * S, (80 - s.p.y) * S); R.girl.draw(g2, s, '#0a0302', '#0a0302'); R.shF = q.st === 'dur'; R.shS = S; R.shO = q.st === 'dur' ? s.p.x : 0; }
      const SS = R.shS, X = q.st === 'dur' ? q.x : s.p.x; if (q.st === 'alkis') R.shF = false; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const al2 = 0.66 * (q.st === 'dur' ? 1 : ez(q.t / 1.6)) * (1 - n); if (al2 > 0.01) { c.save(); c.translate(X, y); c.scale(k, k); for (const [u, v, a] of [[-0.7, 0, 0.4], [0.7, -0.5, 0.4], [0, 0.3, 0.55]]) { c.globalAlpha = a * al2; c.drawImage(o, u - 60, v - 80, 360 / SS, 250 / SS); } c.restore(); }
      // alkış kesilince perdeden kabarır: gölge ete döner
      if (n > 0.01 && R.devG.q) golgeBeden(c, R.devG, { x: q.x, y }, k * (1 + 0.06 * n), T, { px: R.view().s, al: Math.min(1, n * 2), coz: 1.1 * (1 - n), duz: 0.9 * (1 - n), ek: 0, renk: [0.4, 0.27, 0.15], isik: [clamp((sx - q.x) / 80, -0.5, 0.5), -0.9], kop: 0.4 });
      c.restore(); }
    // ışık hüzmesi
    if (al > 0.02) { c.save(); c.beginPath(); c.rect(xa, y - H, xb - xa, H + 4); c.clip(); c.globalCompositeOperation = 'lighter'; g = c.createLinearGradient(0, y - 330, 0, y); g.addColorStop(0, `rgba(255,236,196,${0.3 * al})`); g.addColorStop(1, `rgba(255,214,150,${0.09 * al})`); c.fillStyle = g; c.beginPath(); c.moveTo(sx - 40, y - 330); c.lineTo(sx - 28, y - 330); c.lineTo(sx + 58, y); c.lineTo(sx - 58, y); c.fill(); c.fillStyle = `rgba(255,232,186,${0.3 * al})`; c.beginPath(); c.ellipse(sx, y - 0.5, 60, 3, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(255,240,210,${0.5 * al})`; for (let i = 0; i < 26; i++) { const u = (i * 0.618 + T * 0.02) % 1, yy = y - 320 + u * 316, w = 10 + u * 46; disc(c, sx - 34 * (1 - u) + Math.sin(i * 7.3 + T * 0.3) * w, yy, 0.4 + (i % 3) * 0.25); } c.restore(); }
    // yan perdeler, üst perde, sütunlar
    perde(c, xa, 62, y - H, y, am * 0.9, T, 1); perde(c, xb - 62, 62, y - H, y, am * 0.9, T + 2, -1);
    { const n = 6, w = (xb - xa) / n; for (let i = 0; i < n; i++) { const X = xa + i * w, k = KIR(am * 0.8); g = c.createLinearGradient(0, y - H, 0, y - H + 44); g.addColorStop(0, rk(k.map((v) => v * 0.35 | 0))); g.addColorStop(1, rk(k)); c.fillStyle = g; c.beginPath(); c.moveTo(X, y - H - 2); c.lineTo(X + w + 0.5, y - H - 2); c.lineTo(X + w + 0.5, y - H + 16); c.quadraticCurveTo(X + w / 2, y - H + 60, X, y - H + 16); c.fill(); c.strokeStyle = `rgba(214,170,92,${0.12 + 0.4 * al})`; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X, y - H + 16); c.quadraticCurveTo(X + w / 2, y - H + 60, X + w, y - H + 16); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.8; for (const u of [0.25, 0.5, 0.75]) { c.beginPath(); c.moveTo(X + w * u, y - H); c.quadraticCurveTo(X + w * (0.5 + (u - 0.5) * 0.7), y - H + 22, X + w * u, y - H + 32 - Math.abs(u - 0.5) * 16); c.stroke(); } } }
    c.fillStyle = ink; for (const X of [xa - 20, xb + 2]) { c.fillRect(X, y - H - 20, 18, H + 20); c.fillRect(X - 4, y - H - 26, 26, 8); c.fillRect(X - 4, y - 12, 26, 32); c.strokeStyle = `rgba(236,204,150,${0.1 + 0.16 * al})`; c.lineWidth = 0.8; c.beginPath(); for (const u of [5, 9, 13]) { c.moveTo(X + u, y - H - 14); c.lineTo(X + u, y - 14); } c.stroke(); } c.fillRect(xa - 26, y - H - 40, xb - xa + 52, 42); c.fillRect(xa - 34, y - H - 46, xb - xa + 68, 8);
    // tahta zemin ve sahne önü
    c.fillStyle = `rgb(${24 + 52 * al | 0},${17 + 33 * al | 0},${12 + 18 * al | 0})`; c.fillRect(D.x0, y, D.x1 - D.x0, 5); c.strokeStyle = 'rgba(0,0,0,.6)'; c.beginPath(); for (let x = D.x0 + 14; x < D.x1; x += 22) { c.moveTo(x, y); c.lineTo(x - 3, y + 5); } c.stroke(); c.fillStyle = '#0d0908'; c.fillRect(D.x0, y + 5, D.x1 - D.x0, 22); c.strokeStyle = `rgba(214,170,92,${0.1 + 0.24 * al})`; c.lineWidth = 0.8; for (let x = D.x0 + 8; x < D.x1 - 30; x += 43) c.strokeRect(x, y + 9, 34, 14);
    for (let x = D.x0 + 30; x < D.x1; x += 54) { c.fillStyle = '#080606'; c.beginPath(); c.arc(x, y + 3, 5, Math.PI, 0); c.fill(); if (al > 0.05) { c.save(); c.globalAlpha = al; lantern(c, x, y - 3, 22, '255,206,130'); c.restore(); } }
  } c.restore(); c.fillStyle = c.strokeStyle = ink;
  // kaçış: perdeden inen gölge. Alkıştan uzaklaştıkça küçülür
  const sA = ez(R.surA || 0), sO = s.sur || R.surO; if (sO && sA > 0.004 && !past && R.devG?.q) { const w = sO, k = R.surK || 1, yk = clamp(1 - (s.p.x - w.x) / 220, 0, 1), g = c.createLinearGradient(w.x - 460, 0, w.x + 10, 0); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(0.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha = sA; c.fillStyle = g; c.fillRect(w.x - 900, s.p.y - 700, 910, 1400); c.globalAlpha = 1; acikta(c, s, w.x, 90 * k); golgeBeden(c, R.devG, { x: w.x - 9 * k, y: R.devY }, k, T, { px: R.view().s, bos: R.devB, halesiz: 1, al: Math.min(1, sA * 2.2), coz: 1.8 * (1 - sA), kop: 0.5 + 0.8 * (1 - sA), ek: ez((k - 1.15) / 0.8), renk: R.pl ? R.pl[3].map((v) => v / 290) : undefined, isik: R.isik, cok: s.dead ? ez(s.dead / 0.45) : 0 }); c.restore(); }
}
export function devAdim(R, dt, T, gy) {
  const s = R.s, D = s.L.sahne, h = s.sh, G = R.devG; if (s.sur) { R.surO = s.sur; R.surA = Math.min(1, (R.surA || 0) + dt / 1.8); R.surK = golgeBoy(s); } else { R.surA = s.kacti && s.p.x > D?.son - 400 ? Math.max(0, (R.surA || 0) - dt / 1.6) : 0; if (!R.surA) R.surO = null; else R.surO.x -= 30 * dt; }
  const w = R.surO; if (!w) { R.devY = R.devH = R.surX = undefined; if (h?.st === 'dur' && Math.abs(s.p.x - h.x) < 500) { const n = ez((h.t - 1.3) / 1.2), yn = Math.sign(s.p.x - h.x) || h.f || 1; G.yuru({ x: h.x, y: D.y, vx: 0, vy: 0, f: h.t > 1.9 ? yn : h.f || 1, g: true, s: 'free' }, dt, T, { bu: 0.9 * n, kb: n, egri: 0.3 * n, hl: 0 }); } else if (G.q) G.sil(); return; }
  const k = R.surK, X = w.x - 9 * k, yk = clamp(1.3 - (s.p.x - w.x) / 190, 0, 1), v = R.surX === undefined ? 100 : clamp((X - R.surX) / Math.max(dt, 1e-3), 40, 190); R.surX = X; const yer = (x) => Math.min(gy(x), s.floorUnder ? s.floorUnder(x, (R.devY ?? s.p.y) - 90) : 1e9);
  let H = R.devH, vy = 0; if (R.devY === undefined) { let x = X; while (yer(x) > s.p.y + 130 && x > X - 400) x -= 8; R.devY = yer(x); } // boşluğu yürüyerek geçemez: toplanır, atlar, ağırlığıyla iner
  if (!H) { const on = yer(X + 9 * k); if (Math.abs(on - R.devY) > 15) { let x = X + 9 * k; while (x < X + 420 && (yer(x) > R.devY + 110 || yer(x + 7) > R.devY + 110)) x += 5; x = Math.max(x + 9, X + 34); H = R.devH = { x0: X, y0: R.devY, x1: x, y1: yer(x), h: 14 + 8 * k + 0.1 * (x - X) }; } else R.devY = lerp(R.devY, yer(X), 1 - Math.exp(-dt * 14)); }
  if (H) { const u = clamp((X - H.x0) / (H.x1 - H.x0), 0, 1), o = R.devY; R.devY = lerp(H.y0, H.y1, u * u * (1.6 - 0.6 * u)) - H.h * 4 * u * (1 - u); vy = (R.devY - o) / Math.max(dt, 1e-3); if (u >= 1) { R.devY = H.y1; R.devH = H = null; R.devI = 0.34; R.shake = Math.max(R.shake || 0, 2.5 + 1.6 * k); R.burst('dust', X + 6, R.devY - 1, 8 + 4 * k | 0, { v: 60, r: 2, w: 26 * k, spread: 2.6 }); G.yog = 1; } }
  R.devB = !!H; R.devI = Math.max(0, (R.devI || 0) - dt); G.evx = 140; G.cokus = ez(R.devI / 0.34);
  G.yuru({ x: X, y: R.devY, vx: clamp(v, 40, 140), vy, f: 1, g: !H, s: 'free' }, dt / k ** 0.5, T, { bu: clamp((k - 1.15) / 2, 0, 1), kb: 0.8 + 0.2 * clamp((k - 1.1) / 0.8, 0, 1), av: 1, hl: H ? 1 : 0.2 + 0.8 * yk });
}

// Salondakiler: sırtları bize dönük, omuzları, enseleri, çarpan elleri var. Bir kez pişer, sonra yalnız basılır
const kem = (a, b, r0, r1, z = 0, m = 0) => [...a, ...b, r0, r1, z, z, m, 0, 0], SK = [-22, -38, 22, 6], SN = 150; let PIS = null;
function seyirci(ac, o = {}) { // ac: avuçlar arası (0..1), o: in (eller indi), at (atkı ve örgü), eg (başı yana), don (bize dönmüş)
  const K = [], eg = o.eg || 0, bx = Math.sin(eg) * 5, hy = -20.5; K.push(kem([-4.6, 9], [-4.4, -5], 6, 5.2), kem([4.6, 9], [4.4, -5], 6, 5.2), kem([-6.6, -7.2], [6.6, -7.2], 3.5, 3.5, 0.5), kem([0, -8], [bx * 0.5, -15], 3, 2.3, 0.5));
  K.push(kem([bx, hy - 1.4], [bx * 0.86, hy + 2.4], 5.3, 4.2, 0)); if (!o.don) K.push(kem([bx * 0.9, hy], [bx * 0.7, hy + 5], 4.9, 2.9, 1.4));
  for (const d of [-1, 1]) { const A = [d * 8.6, -6.4], E = o.in ? [d * 11.4, 2] : [d * (11.8 + ac), -13.6], W = o.in ? [d * 9, 8] : [d * (2 + ac * 5.4), -24.6 - 0.8 * (1 - ac)]; K.push(kem(A, E, 2.5, 1.8, 0.5), kem(E, W, 1.8, 1.2, 1)); if (!o.in) { const a = -Math.PI / 2 - d * (0.22 - ac * 0.5), c = Math.cos(a), n = Math.sin(a), P = (x, y) => [W[0] + x * c - y * n, W[1] + x * n + y * c]; K.push(kem(P(0.4, 0), P(3, 0), 1.5, 1.9, 1.4)); for (let i = 0; i < 4; i++) { const y = (i - 1.5) * 1.05; K.push(kem(P(3.6, y), P(7.2 - Math.abs(i - 1.4) * 0.5, y * 1.3), 0.66, 0.4, 1.6)); } K.push(kem(P(1, d * 1.5), P(4, d * 3), 0.75, 0.45, 1.8)); } }
  if (o.at) { K.push(kem([-3.4, -12.6], [3.6, -12.2], 2.1, 2.2, 2.6, 1), kem([3.2, -11.6], [6.2, -3], 1.7, 1.9, 3.4, 1), kem([6.2, -3], [6.6, 6], 1.9, 1.5, 3.4, 1)); if (!o.don) for (let i = 0; i < 5; i++) K.push(kem([bx * (0.7 - i * 0.13) - 0.6 + (i % 2) * 0.9, hy + 5 + i * 3.2], [bx * (0.6 - i * 0.13) - 0.3 - (i % 2) * 0.7, hy + 7.2 + i * 3.2], 2 - i * 0.16, 1.9 - i * 0.16, 4.4)); }
  return { K, yum: 0.7, kat: 0.35, V: SK, yuz: o.don ? [bx, hy + 0.6, 3.6] : null };
}
function pisir() { if (PIS || !etVar()) return PIS; const L = [0, 0.2, 0.42, 0.66, 1, 1].map((a, i) => seyirci(i === 5 ? 0.85 : a)); L.push(seyirci(0, { in: 1 }), seyirci(0, { in: 1, at: 1 }), seyirci(0, { in: 1, at: 1, eg: 0.55 }), seyirci(0, { in: 1, at: 1, eg: -0.5 }), seyirci(0, { in: 1, at: 1, don: 1, eg: 0.3 }), seyirci(0, { in: 1, at: 1, don: 1, eg: -0.35 }));
  PIS = [[1, 0.72, 0.42, 1.25], [0.2, 0.17, 0.16, 0.5]].map(([r, g, b, k]) => { for (const q of L) q.o = { renk: [r * k, g * k, b * k], isik: [0, -1], coz: 0, isl: 0.35, yon: 1 }; const cv = etDizi(L, SN, 4, 3), o = Object.assign(document.createElement('canvas'), { width: SN * 4, height: SN * 3 }); o.getContext('2d').drawImage(cv, 0, 0); return o; }); return PIS; }
// Salon: sırtı bize dönük sıralar. Alkış kesilince hepsinin örgüsü ve kırmızı atkısı görünür
export function sahneOn(R, c, x0, x1, T, past) {
  const s = R.s, D = s.L.sahne, q = s.sh; if (!D || x1 < D.x0 - 260 || x0 > D.x1 + 260) return; const y = D.y, al = past ? 0 : R.shL || 0, xa = D.x0 - 60, xb = D.x1 + 60, var2 = past || q.st === 'bos' || q.st === 'sustu' ? 0 : q.st === 'isik' ? ez((q.t - 0.5) / 0.6) : q.st === 'kos' ? 1 - ez(q.t / 0.7) : 1, dur = q.st === 'dur' ? q.t : q.st === 'kos' ? 3 : 0;
  c.save(); let g = c.createLinearGradient(0, y + 24, 0, y + 150); g.addColorStop(0, `rgba(196,132,76,${0.1 + 0.42 * al})`); g.addColorStop(1, 'rgba(60,34,20,0)'); c.fillStyle = g; c.fillRect(xa, y + 27, xb - xa, 124);
  c.save(); c.beginPath(); c.rect(xa, y + 20, xb - xa, 320); c.clip(); // salonun duvarından taşan koltuk olmaz
  for (let r = 0; r < 3; r++) { const z = [0.82, 1.05, 1.4][r], ar = 30 * z, by = y + [58, 88, 130][r], n = Math.ceil((xb - xa) / ar); 
    for (let i = 0; i < n; i++) { const x = xa + (i + 0.5 + (r % 2) * 0.5) * ar, id = i * 7 + r * 31, h = Math.abs(Math.sin(id * 12.9) * 43758) % 1, m = Math.abs(x - D.x) / (D.x1 - D.x0); c.save(); c.translate(x, by); c.scale(z, z);
      // koltuk sırtı
      c.fillStyle = ['#120b0a', '#0d0808', '#080505'][r]; c.beginPath(); c.roundRect(-12, -8, 24, 70, 7); c.fill(); c.strokeStyle = `rgba(214,150,96,${(0.1 + 0.3 * al) * [1, 0.7, 0.45][r]})`; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-12, -8, -5, -8); c.lineTo(5, -8); c.quadraticCurveTo(12, -8, 12, 0); c.stroke();
      const P = var2 > 0.01 && pisir(); if (P) { const iner = ez(dur / 0.5), cl = Math.abs(Math.sin(T * (8.5 + h * 3) + h * 9)), tan = ez((dur - 0.35 - m * 0.7) / 0.45), bak = ez((dur - 1.1 - h * 0.9) / 0.6), sal = Math.sin(T * 2 + id) * 0.5 * (1 - iner), ic = h * 7919 % 1;
        const bas = (k, a) => { if (a < 0.01) return; const x = (k % 4) * SN, y = (k / 4 | 0) * SN, w = SK[2] - SK[0], f = k > 7 || h > 0.5 ? 1 : -1; c.save(); c.scale(f, 1); for (const [o, g] of [[P[1], 1], [P[0], al * [1, 0.62, 0.34][r]]]) if (g > 0.01) { c.globalAlpha = var2 * a * g; c.drawImage(o, x, y, SN, SN, SK[0], SK[1] + sal - h * 2, w, w); } c.restore(); };
        bas(Math.min(4, cl * 5 | 0), iner < 1 ? 1 : 0); if (iner > 0) { bas(6, iner * (tan < 1 ? 1 : 0)); bas(7, tan * (bak < 1 ? 1 : 0)); bas(r === 2 && ic < 0.45 ? (ic < 0.22 ? 10 : 11) : ic < 0.7 ? 8 : 9, bak); } c.globalAlpha = 1;
      } c.restore(); } } c.restore();
  if (q.st === 'kos' && q.t < 0.5 && !past) for (let i = 0; i < 3; i++) R.burst('smoke', lerp(xa, xb, Math.random()), y + 30 + Math.random() * 60, 1, { v: 60, r: 3.4, life: 1.2, w: 20 });
  g = c.createLinearGradient(0, y + 110, 0, y + 190); g.addColorStop(0, 'rgba(4,3,3,0)'); g.addColorStop(1, 'rgba(4,3,3,1)'); c.fillStyle = g; c.fillRect(xa - 20, y + 110, xb - xa + 40, 220); c.restore();
}
