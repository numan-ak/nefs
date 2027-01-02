// Damlalar: her damlanın içinde bir güneş vardır. Damlaya güvenen onunla düşer; durup bakan ışığın nereden geldiğini görür
import { lantern, line, disc, rng } from './art.js';
import { dal } from './agac.js';
import { gunesCiz } from './gok.js';
import { huzme } from './mekan.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

export const damlaBas = (s) => { const D = s.L.damla; s.dam = D ? { bak: 0, ac: 0, acik: false, dur: 0, say: 0, d: D.yer.map((q) => ({ ...q, y0: q.y, vy: 0, t: 0, st: 0 })) } : null; };
export const damlaVar = (s, o) => (o.damla === 'yol' ? s.dam.acik : !s.dam.acik && s.dam.d[o.damla].st < 2);
export const damlaBolge = (s) => { const D = s.L.damla; return D && s.p.x > D.x0 - 170 && s.p.x < D.x1 + 40; };
export function damlaAdim(s, inp, dt) {
  const D = s.L.damla, m = s.dam, p = s.p; if (!D || !damlaBolge(s)) return;
  const de = (n) => { if (!s.duyulan.has('dm' + n)) { s.duyulan.add('dm' + n); s.emit('damla', { n }); } };
  if (p.x > D.x0 - 90) de(0);
  if (!m.acik) {
    const dur = p.ground && Math.abs(p.vx) < 6 && !p.low && p.x < D.x0 + 4, hazir = dur && !inp.x && p.x > D.x0 - 45; m.dur = hazir ? m.dur + dt : 0; m.bak = clamp(m.bak + (m.dur > 0.9 ? dt * 0.9 : -dt * 1.2), 0, 2); // uçurumun başında duran, damladakinin nereden geldiğini kendisi fark eder
    if (m.bak > 1.7) { m.acik = true; s.emit('damlaAc', { x: p.x }); de(2); }
  } else { m.ac = Math.min(1, m.ac + dt * 0.42); if (p.x > D.x0 + 230) de(3); if (p.x > D.x1 - 90) de(4); }
  m.d.forEach((q, i) => {
    if (q.st === 2) return; const dx = p.x - q.x, alt = p.ground && Math.abs(dx) < 27 && Math.abs(p.y - D.y) < 3;
    if (!m.acik && q.st === 0) { q.t = alt ? q.t + dt : Math.max(0, q.t - dt * 0.4); if (q.t > 0.55) { q.st = 1; q.vy = 0; s.emit('damlaKop', { x: q.x, y: q.y }); } }
    if (q.st === 1 || (!m.acik && Math.abs(dx) < 11 && p.y - 36 < q.y + 7 && p.y > q.y)) { if (q.st === 1) { q.vy += 980 * dt; q.y += q.vy * dt; } const bas = Math.abs(dx) < 9 && q.y > p.y - s.h - 2 && q.y < p.y; if (q.st === 0 || bas || q.y > D.y - 2) { q.st = 2; m.say++; s.emit('damlaKir', { x: q.x, y: Math.min(q.y, D.y), i, bas }); de(1); } }
  });
}

export function damlaCiz(R, c, ink, T) {
  const s = R.s, D = s.L.damla, m = s.dam; if (!D || Math.abs(s.p.x - (D.x0 + D.x1) / 2) > 1100) return; const ac = ez(m.ac), gz = Math.max(ac, ez(m.bak / 1.7) * 0.5), kx = (D.x0 + D.x1) / 2, ky = D.y - 620;
  c.save(); c.lineCap = 'round';
  if (gz > 0.01) { // ışığın geldiği yer damlaların üstündedir; her damlaya aynı ışık iner
    c.save(); c.globalCompositeOperation = 'lighter'; for (const q of m.d) { const dx = q.x - kx, dy = D.y + 20 - ky, L = Math.hypot(dx, dy); c.save(); c.translate(kx, ky); c.rotate(-Math.atan2(dx, dy)); c.globalAlpha = 0.5 * gz; c.drawImage(huzme('rgba(255,234,190,1)'), 0, 0, 64, 110, -34, 0, 68, L * 1.25); c.restore(); } c.restore();
    lantern(c, kx, ky + 60, 420 * gz, '255,238,204');
  }
  // eski bir dal: damlalar ucunda birikir
  c.strokeStyle = c.fillStyle = ink; const by = D.y - 176, gx = D.x0 - 226, hi = `rgba(${R.pl[3].map((v) => v | 0).join()},.2)`; for (const [d, l] of [[-1, 58], [-0.5, 30], [1, 52], [0.5, 26]]) { c.beginPath(); c.moveTo(gx - 16, D.y - 34); c.quadraticCurveTo(gx + d * 20, D.y - 3, gx + d * l, D.y + 3); c.lineTo(gx, D.y + 5); c.lineTo(gx + 16, D.y - 30); c.fill(); }
  const gv = dal(c, [[gx, D.y + 4], [gx - 4, D.y - 90], [gx + 3, D.y - 200], [gx - 8, D.y - 320], [gx - 18, D.y - 470]], 21, 11, 1, 2, 0.07), kl = dal(c, [[gx, D.y - 226], [gx + 30, D.y - 258], [D.x0 - 90, by - 34], [D.x0 + 60, by - 20], [D.x0 + 260, by], [D.x0 + 430, by + 4], [D.x0 + 604, by - 16]], 11, 1.4, 1, 5, 0.1); c.strokeStyle = hi; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < 46; i++) { const t = i / 50, a = gv(t), b = gv(t + 0.03), o = Math.sin(i * 2.9) * 13 * (1 - t * 0.4); c.moveTo(a[0] + o, a[1]); c.lineTo(b[0] + o + Math.sin(i) * 2, b[1]); } for (let i = 2; i < 60; i++) { const a = kl(i / 62), w = 7.6 * (1 - i / 66); c[i % 9 > 1 ? 'lineTo' : 'moveTo'](a[0], a[1] - w); } c.stroke(); c.fillStyle = ink;
  for (const [t, l, d] of [[0.12, 60, -1], [0.3, 46, -1], [0.44, 54, -1], [0.58, 40, 1], [0.7, 44, -1], [0.86, 30, -1]]) { const a = kl(t); dal(c, [a, [a[0] + l * 0.35, a[1] + d * l * 0.3], [a[0] + l * 0.6, a[1] + d * l * 0.75], [a[0] + l, a[1] + d * l]], 3.2 * (1 - t * 0.5), 0.5, 1, t * 9, 0.1); }
  m.d.forEach((q, i) => {
    const sal = R.ruzgar(q.x) * 1.6 + Math.sin(T * 0.9 + i) * 0.7, top = by + (i < 3 ? -19 + Math.abs(i - 1.6) * 4 : 1), u = q.y0 - 27; c.strokeStyle = ink; c.lineWidth = 1.7; c.beginPath(); c.moveTo(q.x - 16, top); c.quadraticCurveTo(q.x - 3 + sal * 0.4, lerp(top, u, 0.4), q.x + sal, u); c.stroke(); c.lineWidth = 0.9; c.beginPath(); c.moveTo(q.x - 6, lerp(top, u, 0.42)); c.lineTo(q.x - 15 + sal, lerp(top, u, 0.66)); c.stroke();
    if (q.st === 2) { if (m.acik) return; q.yn = Math.min(1, (q.yn || 0) + 0.002); lantern(c, q.x + sal, u + 2, 5 * q.yn, '200,220,255'); return; }
    // dalın ucundan uzayıp sarkan iri su damlası; içinde ters duran küçük bir ufuk ve güneş
    const as = q.st === 0, tit = as && q.t > 0 ? Math.sin(T * 47) * q.t * 1.4 : 0, x = q.x + (as ? sal + tit : 0), es = as ? Math.sin(T * 1.7 + i * 2) * 0.05 + q.t * 0.25 : 0, b = 8.4 * (1 - es * 0.35), y = q.y + (as ? es * 5 : 0), H = 1 + es, uc = as ? u - 1 : y - b * 1.9, al = 0.2 + 0.5 * ac; c.save(); c.globalAlpha *= al; lantern(c, x, y + 2, 30 + 24 * ac, '255,226,170'); c.restore();
    const yol = () => { c.beginPath(); c.moveTo(x - 1.1, uc); c.bezierCurveTo(x - 1.4, lerp(uc, y, 0.55), x - b, y - b * 0.7 * H, x - b, y + b * 0.12); c.bezierCurveTo(x - b, y + b * 1.16 * H, x + b, y + b * 1.16 * H, x + b, y + b * 0.12); c.bezierCurveTo(x + b, y - b * 0.7 * H, x + 1.4, lerp(uc, y, 0.55), x + 1.1, uc); c.closePath(); };
    yol(); const gr = c.createLinearGradient(0, uc, 0, y + b); gr.addColorStop(0, 'rgba(214,232,250,.5)'); gr.addColorStop(0.5, 'rgba(96,120,150,.55)'); gr.addColorStop(0.75, 'rgba(150,160,176,.6)'); gr.addColorStop(1, 'rgba(226,238,250,.85)'); c.fillStyle = gr; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(20,28,44,.5)'; c.beginPath(); c.ellipse(x, y - b * 0.3, b * 0.82, b * 0.5, 0, 0, TAU); c.fill(); gunesCiz(c, x - 0.4, y + b * 0.36, 2.7, 1, 0.12, 1, 0.55); c.strokeStyle = 'rgba(255,240,206,.7)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x - b, y + b * 0.1); c.quadraticCurveTo(x, y + b * 0.22, x + b, y + b * 0.1); c.stroke(); c.restore();
    yol(); c.strokeStyle = 'rgba(236,246,255,.75)'; c.lineWidth = 0.7; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.3; c.beginPath(); c.arc(x, y, b * 0.72, Math.PI * 1.02, Math.PI * 1.36); c.stroke(); c.fillStyle = 'rgba(255,255,255,.95)'; disc(c, x + b * 0.45, y + b * 0.5, 0.8);
  });
  // damlanın yere düşürdüğü ışık: üstünde durulur
  c.save(); c.globalCompositeOperation = 'lighter'; const yama = (x, w, a, i) => { // kenarı eriyen pırıltı: taş değil, yere düşmüş ışık
    const g = c.createLinearGradient(x - 8, 0, x + w + 8, 0), e = Math.min(0.3, 14 / w); g.addColorStop(0, 'rgba(255,206,130,0)'); g.addColorStop(e, `rgba(255,214,146,${0.3 * a})`); g.addColorStop(1 - e, `rgba(255,214,146,${0.3 * a})`); g.addColorStop(1, 'rgba(255,206,130,0)'); c.fillStyle = g; const g1 = c.globalAlpha; for (let k = 0; k < 8; k++) { const o = k * k * 0.5 + Math.sin(k * 2.1 + i + T * 0.8) * 2; c.globalAlpha = g1 * (1 - k / 8) ** 1.5; c.fillRect(x - 8 + o, D.y + k * 2, w + 16 - o * 2, 2); } c.globalAlpha = g1; c.fillStyle = `rgba(255,246,222,${0.95 * a})`; c.beginPath(); c.moveTo(x - 4, D.y + 0.5); c.quadraticCurveTo(x + w / 2, D.y - 1.6, x + w + 4, D.y + 0.5); c.quadraticCurveTo(x + w / 2, D.y + 3, x - 4, D.y + 0.5); c.fill(); c.beginPath(); for (let k = 0; k < w / 6; k++) { const d = 4 + ((k * 7 + i * 3) % 13), u = x + 4 + ((k * 23 + i * 11) % Math.max(1, w - 8)), l = (3 + ((k * 5) % 6)) * (0.4 + 0.6 * Math.sin(T * 1.7 + k * 1.9 + i) ** 2); c.moveTo(u - l, D.y + d); c.quadraticCurveTo(u, D.y + d - 0.9, u + l, D.y + d); c.quadraticCurveTo(u, D.y + d + 0.9, u - l, D.y + d); } c.fillStyle = `rgba(255,232,186,${0.7 * a})`; c.fill(); };
  if (m.acik) yama(D.x0, D.x1 - D.x0, 0.35 + 0.65 * ac, 0); else m.d.forEach((q, i) => { if (q.st < 2) yama(q.x - 23, 46, (q.st ? 1 - clamp(q.vy / 420, 0, 0.6) : 1) * (q.t > 0.2 ? 0.75 + 0.25 * Math.sin(T * 40) : 1), i); }); c.restore();
  c.restore();
}
// Işık kızın göğsüne de düşer: o da bir damladır
export function damlaGogus(R, c, T) { const s = R.s, D = s.L.damla; if (!D || !s.dam?.acik || s.p.x < D.x0 - 60 || s.p.x > D.x1 + 420 || !R.girl.q || s.dead) return; const k = ez((s.p.x - D.x0) / (D.x1 - D.x0)) * (1 - ez((s.p.x - D.x1 - 180) / 240)), h = R.girl.toWorld(s.p, 2.6, R.girl.q.hip - 7); lantern(c, h[0], h[1], 8 + 40 * k + Math.sin(T * 1.9) * 2 * k, '255,226,170'); c.fillStyle = `rgba(255,250,232,${0.9 * k})`; disc(c, h[0], h[1], 1.5 * k); }
