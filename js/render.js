import { VIEW } from './ekran.js';
import { groundY, kaziklar } from './level.js';
import { hayvanlar, avciCiz, aslanCiz, serbestCiz, lambaHayvan, lambaGoz, fareler, dipAgzi, keciCiz } from './canavar.js';
import { evArka, evOrtu, yerSofrasi, fener, fenerSalla } from './ev.js';
import { yuvaCiz, yuvaOn } from './yuva.js';
import { ezKur, ezPin, ezKirp } from './ezil.js';
import { bosluk, acikta } from './engel.js';
import { yunus, karinCiz } from './yunus.js';
import { yutCiz } from './yut.js';
import { kapla, desen, sandikDoku } from './doku.js';
import { yukCiz } from './yuk.js';
import { yuzCiz, yuzBolge } from './yuz.js';
import { sahneArka, sahneOn, devAdim } from './sahne.js';
import { Nefs, nefisAdim, nefisCiz } from './golge.js';
import { vesveseAdim, vesveseCiz, kollar } from './vesvese.js';
import { uzakKeci, yerFener, akintiCiz } from './yolda.js';
import { kokCiz } from './kok.js';
import { COL_PAL, kumul, hurma, kervan, kumZemin, firtinaOn } from './col.js';
import { agaclar, dal } from './agac.js';
import { sinekCiz, ekmekCiz, kusCiz } from './bocek.js';
import { damlaCiz, damlaGogus, damlaBolge } from './damla.js';
import { ipAdim, ipCiz } from './ip.js';
import { makine, karincalar, deveCiz, uzakAslan, tasCiz, duvarCiz, moloz, gulleCiz, mekanik, kapiYeri, carkCiz, nabizCiz } from './canliciz.js';
import { rng, person, lantern, minaret, poplar, cart, line, disc, arches } from './art.js';
import { Girl } from './girl.js';
import { elCiz } from './elciz.js';
import { Post } from './post.js';
import { kapiArka, kapiYuz, terazi, kefe, bantKefe, asansor, kol, levha, zincirDirek, tutamak, yapiArka, yapi, bant, dekor, zincir, makara, boya, kaya, savak } from './esya.js';
import { gokAdim, gokPal, gokCiz, yolCiz, yer, yildizCiz, ayCiz, gunesCiz } from './gok.js';
import { gur } from './siluet.js';
import { parca, zeminCiz, arkaYuz, turu } from './zemin.js';
import { LAYERS, FRONT, karo, taban, huzme, bulut, boyu } from './mekan.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease3 = (k) => k * k * (3 - 2 * k), BOXY = new Set(['block', 'beam', 'ledge', 'ledge2', 'quay', 'pier', 'plank', 'pole', 'roof', 'lintel', 'slate', 'silt', 'bridge']);
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// Her bölüm için bugün ve geçmiş paleti: üst gök, alt gök (sis), mürekkep, ışık, su
const PAL = {
  now: [
    ['#26343a', '#a3b4b1', '#070b0d', '#dfe9e4', '#3c5357'],
    ['#0e1830', '#5a76a4', '#03060d', '#f2e2b8', '#1e3050'],
    ['#2c2429', '#b39a90', '#0b0709', '#ffe2c8', '#5a4a4c'],
    ['#2a2d2f', '#a09f95', '#070707', '#e2dfd0', '#434a47'],
    ['#a39a86', '#ece5d3', '#1d1915', '#fffaf0', '#8b8876'],
    ['#3f3a2e', '#c4b388', '#0c0a06', '#ffeebc', '#5c5540'],
    ['#1c1830', '#9388ae', '#07060d', '#e2d8f4', '#3a3558'],
    ['#4d5558', '#ccd3d2', '#121516', '#f6faf8', '#7d8a8b'],
    ['#130c11', '#6e4c57', '#040203', '#e6b2a4', '#33222a'],
    ['#0f1a15', '#6a8068', '#030604', '#ccdcb0', '#25352c'],
  ],
  past: [
    ['#c98a5c', '#ffe2b4', '#2f1712', '#fff3d2', '#e0b482'],
    ['#b9704b', '#ffd29b', '#29120f', '#ffe9c0', '#d79c6c'],
    ['#84403a', '#f2ab7c', '#210d0d', '#ffd7a4', '#b9694f'],
    ['#45201f', '#cf7449', '#160808', '#ffb87a', '#7f3e30'],
    ['#06171c', '#3c7a7a', '#02090b', '#bfeee2', '#14474c'],
    ['#a8702c', '#ffd98a', '#261505', '#fff0be', '#c79a4c'],
    ['#6b4a72', '#f3b9a6', '#1c0f1c', '#ffe3cf', '#a87c8e'],
    ['#b98f6a', '#fff0d2', '#33221a', '#fffaea', '#d9bd98'],
    ['#2f1114', '#94504a', '#0f0304', '#e8a892', '#5c2626'],
    ['#4b5430', '#c9c68a', '#141608', '#f3efc0', '#7c8250'],
  ],
};
PAL.now.push(COL_PAL.now); PAL.past.push(COL_PAL.past);
const P = { now: PAL.now.map((r) => r.map(hex)), past: PAL.past.map((r) => r.map(hex)) };
const RED = { now: '#a3262b', past: '#c02a26' };

const ILIK = [[104, 70, 44], [236, 190, 122], [28, 16, 9], [255, 234, 184], [156, 122, 82]];
const GECE = [[5, 9, 20], [46, 58, 84], [3, 4, 8], [198, 212, 234], [16, 22, 36]];
const s0 = (a) => ease3(a ?? 1);
export class Renderer {
  constructor(canvas, sim) {
    this.cv = canvas; this.post = new Post(canvas);
    this.a = document.createElement('canvas'); this.b = document.createElement('canvas');
    this.girl = new Girl(); this.cam = { x: 0, y: 0, init: false }; this.parts = []; this.motes = [];
    this.cache = new Map(); this.q = 1; this.calm = 1; this.shake = 0; this.flash = 0; this.fade = 0; this.fadeT = 1;
    this.trans = { t: 9, to: false }; this.crack = 0; this.traces = []; this.zoom = 1; this.off = 0; this.dk = 0; this.sh2 = 0; this.lights = [];
    const r = rng(77); for (let i = 0; i < 70; i++) this.motes.push({ x: r(), y: r(), z: 0.3 + r() * 1.1, s: r() * TAU, r: 0.5 + r() * 1.2 });
    this.echoG = new Nefs(); this.shadeG = new Nefs(); this.nefsG = new Nefs(); this.devG = new Nefs(); this.izG = new Nefs(); this.kollar = kollar; this.elG = new Girl(); this.springs = new Map(); this.birds = []; this.setSim(sim); this.resize();
  }
  // Dönen yolda dünya geri sararken görüntü kesintisiz kalsın
  shift(dx) { this.cam.x += dx; this.off -= dx; for (const ch of [this.girl.scarf, this.girl.braid]) for (const q of ch.p) { q.x += dx; q.px += dx; } for (const q of this.parts) q.x += dx; }
  setSim(sim) { this.off = 0; { const k = sim.L.sky, x = sim.p.x; this.skyOn = x > k.x0 - 20 && x < k.x1 + 60; this.gk = this.skyOn ? 1 : 0; this.gp = null; } this.dk = 0; this.sh2 = 0; this.springs.clear(); this.echoG.q = this.shadeG.q = this.nefsG.q = this.izG.q = null; this.izk = 0; this.hs = null; this.vsv = null; this.ld2 = 0; this.flock(sim); this.s = sim; this.L = sim.L; this.buildTerrain(); }
  resize() {
    const w = VIEW.w, h = VIEW.h, d = Math.min(devicePixelRatio || 1, 2);
    const px = Math.min(1, Math.sqrt((1500 * 850) / (w * h * d * d))) * this.q;
    const W = Math.max(2, Math.round(w * d * px)), H = Math.max(2, Math.round(h * d * px));
    for (const c of [this.cv, this.a, this.b]) { c.width = W; c.height = H; }
    this.W = W; this.H = H;
    this.portrait = h > w;
    const vis = this.portrait ? 400 : 345; // görünür yükseklik ya da dikeyde görünür genişlik
    this.baseS = this.portrait ? W / vis : Math.min(H / vis, W / 480);
  }

  // ── Zemin: parçalara bölünmüş yol, üstünde ot ve taş
  buildTerrain() {
    const pts = this.L.pts, seg = (this.seg = []);
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.ceil(Math.abs(bx - ax) / 60));
      for (let k = 0; k < n; k++) seg.push([lerp(ax, bx, k / n), lerp(ay, by, k / n), lerp(ax, bx, (k + 1) / n), lerp(ay, by, (k + 1) / n)]);
    }
    const CW = (this.CW = 480); this.tch = new Map();
    for (const s of seg) { const k = Math.floor(((s[0] + s[2]) / 2) / CW); if (!this.tch.has(k)) this.tch.set(k, []); this.tch.get(k).push(s); }
    this.tpath = new Map(); this.tkap = null;
  }
  // Havzanın içini (zemin çizgisinin üstünü) kırpma yolu olarak ver
  basin(w) {
    if (w.clip) return w.clip; const g = new Path2D(), pts = this.L.pts, top = Math.min(w.top, w.alt ?? w.top) - 40;
    g.moveTo(w.x0, top); g.lineTo(w.x0, groundY(pts, w.x0 + 0.01) + 1); for (const q of pts) if (q[0] >= w.x0 && q[0] <= w.x1) g.lineTo(q[0], q[1] + 2); g.lineTo(w.x1, top); g.closePath(); return (w.clip = g);
  }
  wetAt(x) { return this.L.waters.some((w) => !w.inv && x > w.x0 + 4 && x < w.x1 - 4); }
  chapterF(x) { const c = this.L.iklim; let i = 0; while (i < c.length - 1 && x > c[i + 1].x) i++; const nx = c[i + 1]; const k = nx ? ease3(clamp((x - (nx.x - Math.min(900, nx.x - c[i].x))) / Math.min(900, nx.x - c[i].x), 0, 1)) : 0; return { i, k }; }
  pal(t, x) { const { i, k } = this.chapterF(x), C = this.L.iklim, a = P[t][C[i].th], b = P[t][C[Math.min(C.length - 1, i + 1)].th]; return k ? a.map((c, j) => mix(c, b[j], k)) : a; }
  // Yalancı yerler toprağın kendisinden kesilir: gizli boşluk sahici zemin, olmayan uçurum sahici uçurum gibi görünür
  parcalar(k, t) {
    const CW = this.CW, S = this.tch.get(k) || [], F = this.L.fakes.filter((f) => f.x1 > k * CW - 60 && f.x0 < (k + 1) * CW + 60 && this.ortu(f, t)); if (!F.length) return [S, '']; const ad = F.map((f) => f.x0 | 0).join(), key = k + '|' + ad; this.tkap ||= new Map(); if (this.tkap.has(key)) return [this.tkap.get(key), ad];
    let O = S; const ic = (x) => Math.floor(x / CW) === k, duz = (x0, x1, y) => { const n = Math.ceil((x1 - x0) / 60); for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n); if (ic((a + b) / 2)) O.push([a, y, b, y]); } };
    for (const f of F) { const N = []; for (const g of O) { const [ax, ya, bx, yb] = g; if (ax === bx ? ax < f.x0 - 0.5 || ax > f.x1 + 0.5 : bx <= f.x0 + 0.01 || ax >= f.x1 - 0.01) { N.push(g); continue; } if (ax === bx) continue; if (ax < f.x0 - 0.5) N.push([ax, ya, f.x0, ya]); if (bx > f.x1 + 0.5) N.push([f.x1, yb, bx, yb]); } O = N; if (f.kind === 'floor') duz(f.x0, f.x1, f.y); else { if (ic(f.x0)) O.push([f.x0, f.y, f.x0, f.y + 200]); duz(f.x0, f.x1, f.y + 200); if (ic(f.x1)) O.push([f.x1, f.y + 200, f.x1, f.y]); } }
    this.tkap.set(key, O); return [O, ad];
  }
  // Gözün gördüğü zemin
  zy(x, t = this.pastDraw ? 'past' : 'now') { for (const f of this.L.fakes) if (x > f.x0 && x < f.x1 && this.ortu(f, t)) return f.kind === 'floor' ? f.y : f.y + 200; return groundY(this.L.pts, x); }
  // Ot bitmeyen yerler: ev içi, yürüyen bant
  ciplak(x) { const Y = this.L.yuva; return (Y && Math.abs(x - Y.x) < 156) || this.L.belts.some((b) => x > b.x - 8 && x < b.x + b.w + 8); }
  terrainPath(k, t) {
    const [S, ad] = this.parcalar(k, t), key = k + t + ad; if (this.tpath.has(key)) return this.tpath.get(key); if (!S.length) return null;
    const dv = this.L.deve, m = (k + 0.5) * this.CW, o = parca(S, t, this.zth(m), (x) => this.ciplak(x), (x) => this.wetAt(x), dv && k * this.CW > dv.x0 - 300 && k * this.CW < dv.x1 + 60); this.tpath.set(key, o); return o;
  }
  zth(x) { const e = this.L.pro; if (x > e.x0 - 700 && x < e.x1 + 320) return 'ev'; const { i, k } = this.chapterF(x), C = this.L.iklim; return C[k > 0.5 ? Math.min(C.length - 1, i + 1) : i].th; }

  // ── Paralaks katmanları düşük çözünürlükte bir kez çizilir; büyütülünce doğal bulanıklık olur
  // Boş karelerde bir parça hazırlar: yürürken önündeki, nefes tutunca görünecek olan. Böylece ilk nefeste takılmaz
  isit(ms = 5) {
    const v = this.view(), s = this.s, hor = this.vx + v.w / 2, { i, k: ck } = this.chapterF(hor), C = this.L.iklim, a = C[i].th, b = C[Math.min(C.length - 1, i + 1)].th, chs = ck < 0.02 ? [a] : ck > 0.98 ? [b] : [a, b], simdi = s.past || s.pro ? 'past' : 'now', t0 = performance.now(), yon = s.p.face > 0 ? 1 : -1;
    for (const t of [simdi, simdi === 'now' ? 'past' : 'now']) for (const L of [...LAYERS, FRONT]) { const px = (this.vx + this.off) * L.p, k0 = Math.floor(px / L.w), k1 = Math.floor((px + v.w) / L.w); for (let k = k0 - (yon < 0 ? 1 : 0); k <= k1 + (yon > 0 ? 1 : 0); k++) for (const ch of chs) if (!this.cache.has(`${L.n}|${k}|${t}|${ch}`)) { this.layer(L, k, t, ch); if (performance.now() - t0 > ms) return; } }
  }
  layer(L, k, t, ch) {
    const key = `${L.n}|${k}|${t}|${ch}`; let c = this.cache.get(key); if (c) { this.cache.delete(key); this.cache.set(key, c); return c; }
    c = karo(L, k, t, ch, P[t][ch]); this.cache.set(key, c); if (this.cache.size > 84) this.cache.delete(this.cache.keys().next().value);
    return c;
  }

  // Işık hüzmeleri güneşten çıkar, uzak siluetlerin önünden, yakındakilerin ardından geçer
  huzmeler(c, v, sx, sy, sun, T, past, pay) {
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const pk = pay((q) => ([3, 2, 4, 0, 4, 3, 4, 4, 4, 2, 3][q] > i ? 1 : 0)); if (pk * (1 - this.dk) * (1 - (this.gk || 0)) < 0.02) continue; c.save(); c.globalAlpha = pk * (1 - this.dk) * (1 - (this.gk || 0)) * (0.2 + 0.1 * Math.sin(T * 0.3 + i * 2.1)) * (past ? 1.4 : 1); c.translate(sx, sy); c.rotate([0.34, -0.5, 1.0, -1.06, 0.02, 0.66][i] + Math.sin(T * 0.05 + i) * 0.03); const w = v.w * (0.17 + (i % 3) * 0.06); c.drawImage(huzme(css(sun)), 4, 6, 56, 130, -w / 2, v.h * 0.04, w, v.h * 0.82); c.restore(); } c.restore();
  }
  view() { const s = this.baseS * this.zoom * (this.calm ? this.hzoom || 1 : 1); return { s, w: this.W / s, h: this.H / s }; }
  updateCam(dt, snap) {
    const rd = this.s.dead && this.girl.rd, p = rd ? { ...this.s.p, x: rd[2].x, y: Math.max(rd[2].y, this.s.p.y - 160), vx: 0 } : this.s.p, v = this.view();
    let tx = p.x + p.face * 26 + clamp(p.vx, -140, 140) * 0.28, ty = p.y - v.h * (this.portrait ? 0.02 : 0.2);
    const w = this.L.waters.find((q) => p.x > q.x0 - 60 && p.x < q.x1 + 60 && !q.inv && !q.deep);
    if (w && !this.portrait) ty = Math.min(ty + 0, w.top + 8 + Math.max(0, p.y - w.top - 110) * 0.55);
    { const e = this.s.e1; this.elK = lerp(this.elK || 0, e && (e.k === 2 || (e.k === 3 && e.t < 1.2)) ? 1 : 0, 1 - Math.exp(-dt * 1.6)); tx += 170 * this.elK; } if (this.s.fish.on) tx -= 38; const vw = this.L.views.find((q) => p.x > q.x0 && p.x < q.x1); if (vw) ty += vw.dy; const yq = this.s.yv; if (yq && ((yq.st === 'ip' && yq.t > 0.5) || (yq.st === 'yikik' && yq.t < 1.2)) && Math.abs(p.x - this.L.yuva.x) < 520) tx = (this.L.yuva.x + p.x) / 2 + 26; const pr = this.s.pro; if (pr) { const E = this.L.pro; tx = clamp(p.x + p.face * 40, E.x0 + v.w / 2 - 40, E.x1 - v.w / 2 + 40); if (v.w > E.x1 - E.x0 + 80) tx = (E.x0 + E.x1) / 2; ty = E.y - (this.portrait ? 50 : 52) - (pr.st === 'son' ? ease3(clamp(pr.t / 9, 0, 1)) * 110 : 0); if (pr.st === 'son') tx = E.masa + 20; } if (pr?.n === 2 && pr.st === 'uyku') { const a = ease3(clamp((pr.t - 1.3) / 3.1, 0, 1)); tx = lerp(this.L.pro.masa, tx, a); ty = lerp(this.L.pro.y - 112, ty, a); } const ff = this.s.finale || 0; if (ff > 3) ty -= 150 * ease3(clamp((ff - 3) / 6, 0, 1)); const zt = pr ? (pr.n === 2 && pr.st === 'uyku' ? lerp(3.4, 1.75, ease3(clamp((pr.t - 0.5) / 3.8, 0, 1))) : pr.st === 'uyku' ? 1.75 : pr.st === 'son' ? 0.66 : 1.5) : vw ? vw.z : 1; this.zoom = !this.cam.init || snap ? zt : lerp(this.zoom, zt, 1 - Math.exp(-dt * 1.3));
    const c = this.cam;
    if (snap || !c.init || Math.abs(c.x - tx) > 900) { c.x = tx; c.y = ty; c.init = true; }
    c.x = lerp(c.x, tx, 1 - Math.exp(-dt * 2.6)); c.y = lerp(c.y, ty, 1 - Math.exp(-dt * (Math.abs(ty - c.y) > 90 ? 4.6 : 2.4)));
    { const g = groundY(this.L.pts, c.x); this.gyS = snap || this.gyS === undefined || Math.abs(this.gyX - c.x) > 300 ? g : lerp(this.gyS, g, 1 - Math.exp(-dt * 1.8)); this.gyX = c.x; { const S = this.L.sahne, ya = (S && p.x > S.x0 - 30 && p.x < S.x1 + 30) || this.ilikK() > 0.1 ? 1 : 0; this.yaK = lerp(this.yaK ?? ya, ya, 1 - Math.exp(-dt * 2)); } const ic = this.L.solids.some((o) => o.look === 'plant' && p.x > o.x - 60 && p.x < o.x + o.w + 60) ? 1 : 0; this.icK = lerp(this.icK ?? ic, ic, 1 - Math.exp(-dt * 2.5)); }
    { const f = this.s.deve?.fir || 0; if (f > 0.02) { const T = this.T, es = 0.6 + 0.4 * Math.sin(T * 2.3) * Math.sin(T * 0.9 + 1); c.x += (-46 * f * es * dt) * 2.6; this.shake = Math.max(this.shake, 1.5 * f * es); } }
    this.shake *= Math.exp(-dt * 5);
    const k = this.shake * this.calm;
    this.vx = c.x - v.w / 2 + Math.sin(this.T * 61) * k; this.vy = c.y - v.h / 2 + Math.cos(this.T * 53) * k;
  }

  burst(kind, x, y, n = 10, o = {}) {
    for (let i = 0; i < n && this.parts.length < 260; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * (o.spread ?? 1.8), v = (o.v ?? 90) * (0.3 + Math.random());
      this.parts.push({ kind, x: x + (Math.random() - 0.5) * (o.w ?? 10), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (o.r ?? 1.6) * (0.5 + Math.random()), rot: Math.random() * TAU, spin: (Math.random() - 0.5) * 3, life: 0, max: (o.life ?? 0.8) * (0.6 + Math.random() * 0.7) });
    }
  }

  update(dt, T) { if (!this.s.dead) this.oP = { x: this.s.p.x, y: this.s.p.y };
    this.T = T; const s = this.s, p = s.p;
    const chN = Math.max(0, this.L.chapters.filter((q) => q.x <= p.x).length - 1), ev = !!s.pro, acik = !ev && !this.L.solids.some((o) => o.look === 'plant' && p.x > o.x - 60 && p.x < o.x + o.w + 60);
    this.girl.ruz = ev ? 0 : this.ruzgar(p.x); this.girl.yagis = acik && !s.past && (chN === 2 || chN === 3 || chN === 8); this.girl.soguk = !ev && !s.past && !p.swim && (this.girl.yagis || chN === 1 || (this.girl.wet || 0) > 0.4); this.es = (this.es || 0) + (ev ? 0 : this.ruzgar(p.x)) * dt;
    this.girl.update(s, dt, T); const G0 = this.girl;
    if (!s.dead && !p.swim && G0.q) { // ıslak elbiseden damlar, bastığı yerde iz kalır
      if (G0.wet > 0.06 && Math.random() < dt * 11 * G0.wet) { const h = G0.toWorld(p, (Math.random() - 0.5) * 9, G0.q.hip + 7); this.burst('drop', h[0], h[1], 1, { v: 7, r: 1, w: 2, life: 0.6 }); }
      const a = Math.floor(G0.ph * 2); if (a !== this.adim0) { this.adim0 = a; if (G0.wet > 0.1 && p.ground && !p.ride && !s.waterAt(p.x, p.y)) { (this.izs ||= []).push({ x: p.x + p.face * 5, y: groundY(this.L.pts, p.x + p.face * 5), t: 0, k: G0.wet, sl: p.sl || 0 }); if (this.izs.length > 26) this.izs.shift(); } }
    } if (this.izs) for (const q of this.izs) q.t += dt;
    if (G0.puff) { const e = G0.puff, f = Math.sign(G0.face || 1), h = G0.q ? G0.toWorld(p, 6.5, G0.q.hip - 13.5) : [p.x, p.y - 28]; G0.puff = 0; if (!p.swim && !s.dead) for (let i = 0; i < 3 + e * 8; i++) this.parts.push({ kind: 'breath', x: h[0] + f * i * 0.7, y: h[1] + (Math.random() - 0.5), vx: f * (16 + e * 44) * (0.6 + Math.random() * 0.6) + p.vx * 0.7, vy: 3 + Math.random() * 7 * e, r: 0.5 + e * 0.6 * Math.random(), rot: Math.random() * TAU, spin: Math.random() - 0.5, life: -i * 0.02, max: 0.9 + e * 0.8 }); this.onBreath?.(false, e); }
    if (G0.inh) { this.onBreath?.(true, G0.inh); G0.inh = 0; }
    const hz = s.dead ? 1.13 : s.past ? 1.035 + 0.05 * ease3((G0.low || 0)) : 1 + 0.16 * Math.min(1, this.vsv?.lv || 0); this.hzoom = lerp(this.hzoom || 1, hz, 1 - Math.exp(-dt * (s.past ? 1.4 : 4)));
    const fake = (G, e, a) => { if (!e) { G.q = null; G.scarf.init = G.braid.init = false; return; } G.update({ p: { x: e.x, y: e.y, vx: e.vx, vy: e.vy, face: e.f, ground: e.g, state: ['mantle', 'hang', 'climb'].includes(e.s) ? 'free' : e.s, swim: false, push: false, low: e.low, kn: e.kn }, past: false, dead: 0, cause: '', load: e.n }, dt, T + a); };
    // Hiçbir varlık bir anda belirip bir anda yok olmaz: karanlıktan ağarır, giderken son durduğu yerde dağılır
    { const B = (this.bel ||= {}), sil = this.oluydu && !s.dead; this.oluydu = !!s.dead; const kar = (ad, o, gir, cik) => { const q = (B[ad] ||= { a: 0, o: null }); if (sil) { q.a = 0; q.o = null; } if (o) { q.o = o; q.a = Math.min(1, q.a + dt / gir); } else { q.a = Math.max(0, q.a - dt / cik); if (!q.a) q.o = null; else if (q.o && !['yanki', 'balik', 'golge', 'nefs'].includes(ad) && Math.random() < dt * 34) this.burst('smoke', q.o.x + (Math.random() - 0.5) * 12, q.o.y - 6 - Math.random() * 26, 1, { v: 16, r: 2.6, life: 1.4, w: 10 }); } return q.o; }, dur = (o, g) => o && (g ? o : { ...o, vx: 0, vy: 0, g: true });
      { const e = s.e2, g = kar('elden', s.past && e?.g && e.kay && !e.g.gitti && !s.dead ? e.g : null, 0.45, 0.6); fake(this.elG, g, 13); if (g && this.elG.q && g.yukari) this.elG.q = { ...this.elG.q, head: this.elG.q.head - 0.85 * ease3(g.yukari), lean: this.elG.q.lean - 0.12 * g.yukari }; this.elH = lerp(this.elH || 0, s.past ? 1 : 0, 1 - Math.exp(-dt * 6)); }
      vesveseAdim(this, dt, T); nefisAdim(this, dt, T, kar('yanki', s.echo && s.echoAt(), 0.3, 0.7), dur(kar('golge', s.shade, 1.3, 1.1), s.shade), dur(kar('nefs', s.nefs && { ...s.nefs, s: 'free' }, 1.5, 1.3), s.nefs)); kar('kov', s.well.on ? s.well : null, 1.7, 0.5); const f = s.fish; kar('balik', f.on ? { x: f.x, y: this.L.chase.y } : null, 1.5, s.belly ? 0.01 : 1.9); }
    devAdim(this, dt, T, (x) => groundY(this.L.pts, x));
    hayvanlar(this, dt, T); this.deathScene(dt, T); this.life(dt, T); this.updateCam(dt);
    const sk = this.L.sky, ph = s.skyPhase().i; this.skyOn = p.x > sk.x0 - 20 && p.x < sk.x1 + 60;
    this.dk = lerp(this.dk, this.skyOn ? (ph === 3 ? 0.84 : ph < 0 ? (s.gok.st === 'gece' ? 0.9 : 0.74) : lerp([0.6, 0.46, 0.06][ph], 0.74, clamp((s.skyPhase().k - 0.62) / 0.38, 0, 1) ** 1.4)) : damlaBolge(s) ? 0.8 - 0.66 * s.dam.ac : yuzBolge(s) ? (s.past && s.yz.st === 'yitik' ? 0.5 : 0.84 - 0.12 * s.yz.k) : 0, 1 - Math.exp(-dt * 2.2));
    gokAdim(this, dt); if (s.loopOpen) this.sh2 = Math.min(1, this.sh2 + dt * 0.7);
    this.trans.t += dt; this.flash = Math.max(0, this.flash - dt * 1.5);
    this.fade += (this.fadeT - this.fade) * (1 - Math.exp(-dt * (this.fadeT > this.fade ? 2.6 : 5)));
    for (const q of this.parts) {
      q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.kind === 'bubble') { q.vy = lerp(q.vy, -34, dt * 3); q.vx = Math.sin(T * 5 + q.r * 9) * 9; } else if (q.kind === 'breath') { q.vx += ((s.pro ? 0 : this.ruzgar(q.x) * 34) - q.vx * 0.4) * dt; q.vx *= 1 - dt * 2.2; q.vy = lerp(q.vy, -7, dt * 1.6); } else if (q.kind === 'drop' && s.waterAt(q.x, q.y)) { this.poke(q.x, 5 + q.r * 4, 0); q.life = q.max; } else if (q.kind === 'drop' && q.vy > 0 && q.y > groundY(this.L.pts, q.x)) { q.life = q.max; } else if (q.kind === 'smoke') { q.vy = lerp(q.vy, -16, dt * 2); q.vx *= 0.97; } else if (q.kind === 'chip') { q.vy += 620 * dt; const g = groundY(this.L.pts, q.x); if (q.y > g) { q.y = g; q.vy *= -0.3; q.vx *= 0.6; } } else if (q.kind === 'dust') { q.vx = q.vx * 0.94 + (s.pro ? 0 : this.ruzgar(q.x)) * 70 * dt; q.vy = q.vy * 0.94 - 3 * dt; } else q.vy += 420 * dt;
    }
    this.parts = this.parts.filter((q) => q.life < q.max);
    if (s.past && !s.dead && s.p.swim && Math.random() < dt * 7) { const h = this.girl.toWorld(p, 6, -28); this.burst('bubble', h[0], h[1], 1, { v: 14, r: 1.5, life: 1.8, w: 2 }); }
    if (s.fish.on && Math.random() < dt * 60) this.burst('drop', s.fish.x + 30, this.L.chase.y, 3, { v: 210, r: 2.4, w: 70 });
  }
  // ── Canlı ayrıntılar: yay gibi salınan su yüzeyi ve ürkünce kaçan kuşlar
  flock(sim) {
    const r = rng(41), L = sim.L; this.birds = [];
    for (let x = 300; x < L.end; x += 620 + r() * 700) { if (L.waters.some((w) => x > w.x0 - 60 && x < w.x1 + 60) || L.spikes.some((q) => x > q.x0 - 60 && x < q.x1 + 60)) continue; const n = 2 + (r() * 4 | 0); for (let i = 0; i < n; i++) { const bx = x + r() * 70; if (L.belts.some((b) => bx > b.x - 30 && bx < b.x + b.w + 30) || (L.yuva && Math.abs(bx - L.yuva.x) < 200)) continue; this.birds.push({ x: bx, hx: bx, y: groundY(L.pts, bx), fly: 0, vx: 0, vy: 0, s: r() * 9, d: r() > 0.5 ? 1 : -1 }); } }
    for (const f of L.fakes) if (f.kind === 'pit') for (const u of [0.3, 0.66]) { const bx = f.x0 + (f.x1 - f.x0) * u; this.birds.push({ x: bx, hx: bx, y: f.y, fly: 0, vx: 0, vy: 0, s: r() * 9, d: u > 0.5 ? 1 : -1 }); } // uçurum yalansa üstüne kuş konar
  }
  spring(w) { let q = this.springs.get(w); if (!q) { const n = Math.max(4, Math.ceil((w.x1 - w.x0) / 9)); q = { n, h: new Float32Array(n + 2), v: new Float32Array(n + 2) }; this.springs.set(w, q); } return q; }
  poke(x, power, wide = 2) { for (const w of this.L.waters) if (x > w.x0 && x < w.x1 && w.cur < w.floor - 2) { const q = this.spring(w), i = Math.round((x - w.x0) / 9); for (let k = -wide; k <= wide; k++) if (i + k > 0 && i + k <= q.n) q.v[i + k] += power * (1 - Math.abs(k) / (wide + 1)); } }
  waveAt(w, x) { const q = this.springs.get(w); if (!q) return 0; const u = (x - w.x0) / 9, i = Math.max(0, Math.min(q.n, u | 0)); return lerp(q.h[i], q.h[i + 1], u - i); }
  // Tek rüzgâr: esinti dünyayı soldan sağa tarar; ot, atkı, ip, toz ve sis aynı anda eğilir
  ruzgar(x) { const T = this.T, a = Math.sin(T * 0.23 - x * 0.0011), b = Math.sin(T * 0.61 - x * 0.0034 + 1.7), d = Math.sin(T * 1.9 - x * 0.011); return (0.16 + 0.84 * Math.max(0, a * 0.7 + b * 0.5) ** 1.5) * (1 + 0.22 * d) * (this.s.past ? 0.45 : 1) + (this.s.deve?.fir || 0) * -(2.6 + 0.9 * Math.sin(T * 2.3) * Math.sin(T * 0.9 + 1)); }
  // Basılan tahta esner, çöken taş yaylanır; kızın ayağı da onunla iner
  esneme(dt) {
    const s = this.s, p = s.p; let c = 0; for (const q of s.slabs) { if (Math.abs(q.x - p.x) > 500 || q.gone) continue; const on = p.ground && Math.abs(p.y - q.y) < 3 && p.x > q.x - 5 && p.x < q.x + q.w + 5; q.sg ??= 0; q.sv ??= 0; if (on) q.sx = p.x; const u = on ? 1 - Math.abs((p.x - q.x) / q.w - 0.5) * 1.5 : 0; q.sv += (((on ? (1.6 + 3.4 * (q.age / q.hold || 0)) * Math.max(0.2, u) : 0) - q.sg) * 330 - q.sv * 12) * dt; if (on && !q.on0) q.sv += 26; q.on0 = on; q.sg += q.sv * dt; if (on) c = q.sg; }
    for (const o of this.L.solids) if (o.sira !== undefined && o.bk && p.ground && Math.abs(p.y - o.y) < 3 && Math.abs(p.x - o.x - 15.5) < 16) c = Math.max(c, o.bk);
    this.cokme = lerp(this.cokme || 0, c, 1 - Math.exp(-dt * 26));
    // çekiç inince yer sıçrar, yakındaki taşlar da
    for (const h of this.L.hammers) { if (Math.abs(h.x - p.x) > 700) continue; const k = s.hammerY(h).k; if (k > 0.98 && !(h.k0 > 0.98) && s.past) { this.zip = { x: h.x + h.w / 2, y: h.y1, t: 0 }; const u = 1 - Math.abs(h.x - p.x) / 700; this.shake = Math.max(this.shake, 5 * u * u); this.burst('dust', h.x + h.w / 2, h.y1, 9, { v: 90, w: h.w, r: 2.6, spread: 3 }); this.burst('chip', h.x + h.w / 2, h.y1, 3, { v: 80, w: h.w, r: 1.1, life: 0.7 }); } h.k0 = k; } if (this.zip) { this.zip.t += dt; if (this.zip.t > 0.6) this.zip = null; }
  }
  sicra(x, y) { const z = this.zip; if (!z || Math.abs(x - z.x) > 260 || Math.abs(y - z.y) > 90) return 0; const t = z.t - Math.abs(x - z.x) / 1500, v = 70 * (1 - Math.abs(x - z.x) / 260), h = v * t - 490 * t * t; return t > 0 && h > 0 ? h : 0; }
  life(dt, T) {
    mekanik(this, dt); ipAdim(this, dt); this.esneme(dt);
    const s = this.s, p = s.p, w = s.waterAt(p.x, p.y);
    if (w && Math.abs(p.y - 34 - w.cur) < 60 && p.y > w.cur) this.poke(p.x + p.face * 5, Math.abs(p.vx) * dt * 5 * (Math.random() + 0.4), 1);
    for (const c of s.crates) if (c.vy && Math.abs(c.x - p.x) < 500 && Math.abs(c.vy) > 8) this.poke(c.x + c.w / 2, clamp(c.vy, -60, 60) * dt * 3, 2);
    if (s.fish.on) this.poke(s.fish.x + 40, 900 * dt, 5);
    for (const [w2, q] of this.springs) { if (w2.x1 < p.x - 900 || w2.x0 > p.x + 900) { this.springs.delete(w2); continue; } for (let it = 0; it < 2; it++) { for (let i = 1; i <= q.n; i++) { q.v[i] += ((q.h[i - 1] + q.h[i + 1] - 2 * q.h[i]) * 210 - q.h[i] * 26) * dt * 0.5; q.v[i] *= 0.988; } for (let i = 1; i <= q.n; i++) q.h[i] = clamp(q.h[i] + q.v[i] * dt * 0.5, -13, 13); } }
    for (const b of this.birds) {
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (!b.fly && d < 105 + b.s * 5 && (Math.abs(p.vx) > 60 || !p.ground)) { b.fly = 0.01; b.vx = Math.sign(b.x - p.x || 1) * (70 + b.s * 8); b.vy = -120 - b.s * 9; this.onBird?.(b); }
      if (b.fly) { b.fly += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (Math.sin(T * 5 + b.s) * 40 - 14) * dt; if (b.fly > 9 && d > 900) { b.fly = 0; b.x = b.hx; b.y = groundY(this.L.pts, b.hx); } }
    }
  }
  drawLife(c, x0, x1, ink, sun, T, dry) {
    const p = this.s.p; c.strokeStyle = c.fillStyle = ink; c.lineCap = 'round';
    const inPlant = this.L.solids.some((o) => o.look === 'plant' && p.x > o.x - 40 && p.x < o.x + o.w + 40);
    const bare = this.L.dooms.concat(this.L.fakes.filter((f) => f.kind === 'pit' && this.ortu(f, this.pastDraw ? 'past' : 'now')));
    // kızın yanından geçtikçe eğilen uzun otlar
    c.lineWidth = 1.1; c.beginPath();
    for (let k = Math.floor(x0 / 13); k < x1 / 13; k++) {
      const m = ((k % 960) + 960) % 960, r = rng(m + 91), q = r(); if (q < (dry ? 0.9 : 0.66) || inPlant) continue; const x = k * 13 + r() * 9; if (this.L.deve && x > this.L.deve.x0 - 120 && x < this.L.deve.x1 + 60) continue; if (bare.some((f) => x > f.x0 - 4 && x < f.x1 + 4) || this.s.crates.some((o) => o.trap && x > o.x - 22 && x < o.x + o.w + 22)) continue; if (this.ciplak(x)) continue; const y = this.zy(x); if (Math.abs(this.zy(x + 3) - y) > 8 || this.L.spikes.some((g) => x > g.x0 - 16 && x < g.x1 + 16 && this.zy(x) > g.y - 20)) continue;
      const st = (r() - 0.5) * 15, h = 7 + r() ** 1.6 * 17, d = x - p.x, near = Math.abs(d) < 30 && Math.abs(p.y - y) < 40 ? (1 - Math.abs(d) / 30) : 0, b = st + this.ruzgar(x) * (9 + h * 0.35) + Math.sin(T * 3.1 + x * 0.05) * 1.1 + near * (Math.sign(d || 1) * 9 + p.vx * 0.05); c.moveTo(x, y + 1); c.quadraticCurveTo(x + b * 0.25, y - h * 0.6, x + b, y - h * (1 - near * 0.35));
    }
    c.stroke();
    for (const b of this.birds) if (b.x > x0 && b.x < x1) kusCiz(c, b, b.fly ? b.y : groundY(this.L.pts, b.x), T);
  }
  mist(c, v, X, T, col, a, seed, n = 3) {
    this.pf ||= (() => { const o = document.createElement('canvas'); o.width = 256; o.height = 96; const x = o.getContext('2d'), r = rng(5); for (let i = 0; i < 46; i++) { const px = 40 + r() * 176, py = 34 + r() * 30, q = 14 + r() * 24, g = x.createRadialGradient(px, py, 0, px, py, q); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px - q, py - q, q * 2, q * 2); } return o; })();
    const key = col.map((n) => n >> 3).join(); this.pc ||= new Map(); let o = this.pc.get(key); if (!o) { if (this.pc.size > 24) this.pc.clear(); o = document.createElement('canvas'); o.width = 256; o.height = 96; const x = o.getContext('2d'); x.drawImage(this.pf, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = css(col); x.fillRect(0, 0, 256, 96); this.pc.set(key, o); }
    for (let i = 0; i < n; i++) { const w = 330 + i * 90, sp = v.w + w, x = ((((i * 211 + seed * 97 + T * (3 + i * 1.2) + (this.es || 0) * (16 + i * 6) - X * (0.55 + i * 0.12)) % sp) + sp) % sp) - w; c.globalAlpha = a * (0.65 + 0.35 * Math.sin(T * 0.2 + i * 2 + seed)); c.drawImage(o, x, v.h * (0.44 + ((i * 0.37 + seed * 0.21) % 0.42)), w, 110 + i * 14); }
    c.globalAlpha = 1;
  }
  // Derinlik: her yüzey kaçış noktasına doğru uzanır, böylece kamera kaydıkça yan ve üst yüzler açılıp kapanır
  depth(c, x0, x1, t, pal, v) {
    const s = this.s, past = t === 'past', [, fog, ink, sun] = pal, vx = this.vx + v.w / 2, vy = this.vy + v.h * 0.4, K = 0.075, X = (x) => x + (vx - x) * K, Y = (y) => y + (vy - y) * K;
    const top = css(mix(mix(fog, ink, 0.66), sun, 0.06)), side = css(mix(fog, ink, 0.8)), low = css(mix(fog, ink, 0.9)), quad = (ax, ay, bx, by) => { c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(X(bx), Y(by)); c.lineTo(X(ax), Y(ay)); c.closePath(); };
    const T = [], S = []; for (let k = Math.floor((x0 - 60) / this.CW); k <= Math.floor((x1 + 60) / this.CW); k++) for (const g of this.parcalar(k, t)[0]) (g[0] === g[2] ? S : T).push(g);
    // yan yüzün uzak kenarı da kaya: cetvel gibi inerse ardındaki dalı bıçak gibi keser
    const tz = turu(this.zth(vx), t), yuz = (o, gu) => { c.beginPath(); for (const g of S) { const x = g[0], a = Math.min(g[1], g[3]), b = Math.max(g[1], g[3]), d = Math.sign(X(x) - x) || 1, al = Math.min(1, Math.abs(X(x) - x) / 14) * gu, ya = clamp(a, this.vy - 40, this.vy + v.h + 40), yb = clamp(b, this.vy - 40, this.vy + v.h + 40); if (b - a < 24 || tz.ev || al < 0.05) { if (o === 1) quad(x, a, x, b); continue; } if (yb - ya < 1) continue;
      const U = (y) => { const f = Math.min(1, (y - a) / 16, (b - y) / 16), q = tz.kesme ? Math.floor(y / 15) * 15 : y; return d * al * f * (tz.kesme ? (gur(q * 0.37 + x) > 0 ? 2.4 : 0) : 5 + gur(q * 0.021 + x) * 7 + gur(q * 0.075 + x * 3) * 4 + gur(q * 0.27 + x) * 1.8); }; c.moveTo(x, ya); c.lineTo(x, yb); const n = Math.ceil(ya / 7), m = Math.floor(yb / 7); c.lineTo(lerp(x, X(x), o) + U(yb) * o, lerp(yb, Y(yb), o)); for (let i = m; i >= n; i--) { const y = i * 7; c.lineTo(lerp(x, X(x), o) + U(y) * (o < 1 ? 0.8 + 0.5 * gur(y * 0.05 + 40 + x) : 1), lerp(y, Y(y), o)); } c.lineTo(lerp(x, X(x), o) + U(ya) * o, lerp(ya, Y(ya), o)); c.closePath(); } };
    c.fillStyle = side; yuz(1, 1); c.fill(); { const d = turu(this.zth(vx), t); c.fillStyle = desen(c, d.d, mix(mix(fog, ink, 0.25), sun, 0.3)); const ga = c.globalAlpha; c.globalAlpha = ga * 0.3; c.fill(); c.globalAlpha = ga; if (!d.ev) { c.fillStyle = low; yuz(0.5, 1); c.fill(); } }
    arkaYuz(this, c, T, X, Y, pal, this.zth(vx), t);
    yapiArka(this, c, x0, x1, t, pal, X, Y); kapiArka(this, c, x0, x1, pal, X, Y);
    const box = (o) => { const { x, y, w, h } = o; if (h < 1 || x > x1 || x + w < x0) return; c.fillStyle = side; c.beginPath(); if (vx < x) quad(x, y, x, y + h); else if (vx > x + w) quad(x + w, y, x + w, y + h); c.fill(); if (vy > y + h) { c.fillStyle = low; c.beginPath(); quad(x, y + h, x + w, y + h); c.fill(); } if (vy < y) { c.fillStyle = top; c.beginPath(); quad(x, y, x + w, y); c.fill(); } };
    for (const o of this.L.solids) if (BOXY.has(o.look) && (!o.cur || !s.flags[o.cur]) && (!o.t || (o.t === 'past') === past)) box(o);
    for (const o of s.gates) if (!o.t || (o.t === 'past') === past) box(o); for (const o of s.crates) if (Math.abs(o.ac || 0) < 0.045) box(o); for (const o of s.slabs) if (!o.gone) box(o); for (const q of s.scales) { box(q.A); box(q.B); } for (const q of s.lifts) box(q);
  }
  // İp, kök ve merdiven
  ropes(c, x0, x1, t, inkS, pal, T) {
    const s = this.s, p = s.p, hi = css(pal[3], 0.22);
    for (const r of s.ropes) {
      const on = !r.t || (r.t === 'past') === (t === 'past'); if (r.x < x0 - 240 || r.x > x1 + 240) continue; if (!on) continue;
      const mine = p.rope === r && p.state === 'climb'; c.strokeStyle = c.fillStyle = inkS; c.lineCap = 'round';
      if (r.rail) { c.save(); c.translate(r.x, r.y0 - 5); c.rotate(r.x * 0.12); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) line(c, 1.3, 0, 0, Math.cos(i * TAU / 4) * 8, Math.sin(i * TAU / 4) * 8); c.restore(); }
      if (r.agac !== undefined) continue;
      if (r.kind === 'ladder') { const a = r.x - 6.5, b = r.x + 6.5, y1 = r.y0 + r.len + 14; for (const x of [a, b]) { line(c, 2.4, x, r.y0 - 4, x, y1); c.strokeStyle = hi; line(c, 0.5, x - 0.9, r.y0 - 3, x - 0.9, y1); c.strokeStyle = inkS; } for (let y = Math.ceil(r.y0 / 11) * 11; y < y1; y += 11) { const k = Math.sin(y * 3.7) * 0.9; line(c, 2, a - 1.6, y + k, b + 1.6, y - k); c.strokeStyle = hi; line(c, 0.5, a, y + k - 0.9, b, y - k - 0.9); c.strokeStyle = inkS; } for (const x of [a, b]) { c.beginPath(); c.moveTo(x - 1.4, y1 - 1); c.lineTo(x, y1 + 5); c.lineTo(x + 1.4, y1 - 1); c.fill(); } continue; }
      if (r.kind === 'root') { const q = rng(r.x | 0); for (let i = 0; i < 5; i++) { const o = (i - 2) * 2.6, end = r.y0 + r.len * (i === 2 ? 1 : 0.35 + q() * 0.55), f = q() * 6; c.lineWidth = i === 2 ? 3.4 : 1.2 + q(); c.beginPath(); c.moveTo(r.x + 14 + o, r.y0 - 3); c.quadraticCurveTo(r.x + 3 + o, r.y0 - 6, r.x + o * 0.6, r.y0 + 12); for (let y = r.y0 + 12; y < end; y += 9) c.lineTo(r.x + o * 0.8 + Math.sin(y * 0.09 + f) * 2 + (y - r.y0) / r.len * Math.sin(T * 1.1 + i) * 1.4, y); c.stroke(); } c.strokeStyle = hi; c.lineWidth = 0.6; c.beginPath(); for (let y = r.y0 + 12; y < r.y0 + r.len; y += 9) c.lineTo(r.x - 1.6 + Math.sin(y * 0.09) * 2, y); c.stroke(); for (let y = r.y0 + 22; y < r.y0 + r.len; y += 27) { const d = (y / 27 | 0) % 2 ? 1 : -1; c.save(); c.translate(r.x + d * 4, y); c.rotate(d * 0.7 + Math.sin(T * 1.6 + y) * 0.12); c.beginPath(); c.ellipse(0, 0, 3.6, 1.5, 0, 0, TAU); c.fill(); c.restore(); } continue; }
      if (r.B) { ipCiz(this, c, r, inkS, hi); continue; }
      // ip: tutulan yere kadar gergin, aşağısı geriden gelir
      const g = Math.sin(r.th), k = Math.cos(r.th), h = mine ? Math.min(r.len, p.rr + p.rlen - 4) : r.len * 0.5, hx = r.x + g * h, hy = r.y0 + k * h, lag = clamp(r.om * (mine ? 0.42 : 0.26), -0.8, 0.8), rest = Math.max(mine ? 10 : 0, r.len - h), th2 = r.th - lag, ex = hx + Math.sin(th2) * rest, ey = hy + Math.cos(th2) * rest, mx = hx + g * rest * 0.5, my = hy + k * rest * 0.5, sl = mine ? 0 : Math.sin(T * 0.9 + r.x) * 2;
      const way = (o) => { c.beginPath(); c.moveTo(r.x + o, r.y0); c.lineTo(hx + o + sl * 0.4, hy); c.quadraticCurveTo(mx + o + sl * 0.7, my, ex + o + sl, ey); c.stroke(); };
      c.lineWidth = 2.6; way(0); c.strokeStyle = hi; c.lineWidth = 0.55; c.setLineDash([2.2, 2.4]); way(-0.7); c.setLineDash([]); c.strokeStyle = inkS; c.beginPath(); c.ellipse(r.x, r.y0, 4, 2.6, 0, 0, TAU); c.fill(); disc(c, ex + sl, ey, 2.7, 3.2); for (const f of [-1, 0, 1]) line(c, 0.7, ex + sl, ey + 2, ex + sl + f * 2.4 - lag * 4, ey + 8);
    }
  }
  // Yumuşak kenarlı duman, toz ve buhar için bir kez hazırlanan bulut
  puffImg(col) { this.pz ||= new Map(); let o = this.pz.get(col); if (o) return o; if (this.pz.size > 60) this.pz.clear(); o = document.createElement('canvas'); o.width = o.height = 64; const x = o.getContext('2d'), q = rng(9); for (let i = 0; i < 16; i++) { const a = q() * TAU, d = q() * 14, R = 9 + q() * 10, px = 32 + Math.cos(a) * d, py = 32 + Math.sin(a) * d, g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(${col},.2)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); } this.pz.set(col, o); return o; }
  particles(c, pal, past, inkS) {
    const [, fog, ink, sun, wat] = pal, q3 = (a) => a.map((n) => (n >> 3) << 3).join(), dust = q3(mix(fog, ink, 0.28)), vap = q3(mix(fog, [255, 255, 255], 0.55));
    for (const q of this.parts) {
      const u = q.life / q.max, a = 1 - u;
      switch (q.kind) {
        case 'bubble': c.strokeStyle = css(past ? [255, 248, 230] : sun, 0.6 * a); c.lineWidth = 0.55; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.stroke(); c.fillStyle = css([255, 255, 255], 0.5 * a); disc(c, q.x - q.r * 0.35, q.y - q.r * 0.35, q.r * 0.22); break;
        case 'dust': case 'smoke': case 'breath': { const R = q.kind === 'breath' ? 2.4 + Math.sqrt(u) * 13 * q.r : q.r * (2.2 + Math.sqrt(u) * 5), al = q.kind === 'breath' ? Math.min(1, u * 9) * a * a * 0.3 : q.kind === 'smoke' ? 0.75 * a : 0.7 * a * Math.min(1, u * 14); c.save(); c.globalAlpha *= al; c.translate(q.x, q.y); c.rotate(q.rot + u * q.spin); c.drawImage(this.puffImg(q.kind === 'smoke' ? '4,2,3' : q.kind === 'breath' ? vap : dust), -R, -R * 0.8, R * 2, R * 1.6); c.restore(); break; }
        case 'chip': { c.save(); c.translate(q.x, q.y); c.rotate(q.rot + q.life * q.spin * 4); c.fillStyle = inkS; c.globalAlpha *= Math.min(1, a * 3); c.beginPath(); c.moveTo(-q.r, -q.r * 0.5); c.lineTo(q.r * 0.3, -q.r); c.lineTo(q.r * 1.2, q.r * 0.2); c.lineTo(-q.r * 0.2, q.r * 0.9); c.fill(); c.strokeStyle = css(sun, 0.3); c.lineWidth = 0.35; c.beginPath(); c.moveTo(-q.r, -q.r * 0.5); c.lineTo(q.r * 0.3, -q.r); c.lineTo(q.r * 1.2, q.r * 0.2); c.stroke(); c.restore(); break; }
        case 'spark': c.fillStyle = `rgba(255,214,120,${a})`; disc(c, q.x, q.y, q.r * 0.8); break;
        default: { const k = 0.02, sp = Math.hypot(q.vx, q.vy) * k; c.strokeStyle = css(mix(wat, sun, 0.7), 0.75 * a); c.lineCap = 'round'; line(c, q.r * 0.95, q.x, q.y, q.x - q.vx * k * 0.8, q.y - q.vy * k * 0.8); if (sp > 1 || q.r > 1.3) { c.fillStyle = css([255, 255, 255], 0.6 * a); disc(c, q.x - q.r * 0.2, q.y - q.r * 0.2, q.r * 0.28); } }
      }
    }
  }
  // Işığın kızdan bakınca geldiği yön
  toLight(sx, sy, v) { const x = sx - (this.s.p.x - this.vx), y = sy - (this.s.p.y - 20 - this.vy), d = Math.hypot(x, y * 1.4) || 1; return [x / d, Math.min(-0.35, (y * 1.4) / d)]; }
  footShade(c, s, f, ink) { // gölge zemini adım adım izler: zeminin bittiği yerde o da biter
    const p = s.p, dv = p.state === 'deve'; if (s.dead || p.swim || p.state === 'climb') return; const X = dv ? s.deve.x : p.x, Y = dv ? s.deve.y - 4 : p.y, fl = (x, y) => { const q = s.floorUnder ? s.floorUnder(x, y - 7) : y, z = this.zy(x); return z < q - 1 && z > y - 8 ? z : q; }, g = fl(X, Y), h = Math.max(0, g - Y); if (!dv && h > 60) return;
    const iz = (d, L, w, a) => { const n = 14, A = [], B = []; let y = g; for (let i = 0; i <= n; i++) { const u = i / n, x = X + d * L * u, q = i ? fl(x, y) : g; if (Math.abs(q - y) > 7) break; y = q; const e = w * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.86)) ** 0.7; A.push([x, y - e * 0.34]); B.push([x, y + e * 0.66]); } if (A.length < 3) return; const G = c.createLinearGradient(X, 0, X + d * L, 0); G.addColorStop(0, css(ink, a)); G.addColorStop(1, css(ink, 0)); c.fillStyle = G; c.beginPath(); A.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); B.reverse().forEach((q) => c.lineTo(...q)); c.fill(); };
    const k = 1 - h / 60, d = -Math.sign(f[0] || 1); if (dv) { iz(1, 54, 5, 0.6); iz(-1, 54, 5, 0.6); return; } iz(d, s.whole && !s.past ? 74 : 17, s.whole && !s.past ? 5 : 3.6, 0.66 * k); iz(-d, 11, 3.2, 0.5 * k); }
  switchTime(to) { this.trans = { t: 0, to }; }

  // ── Bir zamanın bütün sahnesi
  scene(cv, t) {
    const c = cv.getContext('2d', { alpha: false }), v = this.view(), s = this.s, T = this.T, X = this.vx, Y = this.vy, past = t === 'past';
    const mid = X + v.w / 2, pal = (this.pl = gokPal(this, this.pal(t, mid).map((q, j) => mix(mix(q, ILIK[j], t === 'past' ? 0 : this.ilikK() * 0.8), GECE[j], Math.max(this.gceK() * 0.9, t === 'past' ? 0 : this.kvK() * 0.85))))), [top, fog, ink, sun, wat] = pal, { i: ci, k: ck } = this.chapterF(mid), chA = this.L.iklim[ci].th, chB = this.L.iklim[Math.min(this.L.iklim.length - 1, ci + 1)].th, ch = ck > 0.5 ? chB : chA, pay = (f) => f(chA) * (1 - ck) + f(chB) * ck; // bölüm değişirken iki dünya üst üste geçer, hiçbir şey bir anda değişmez
    this.pastDraw = past;
    c.setTransform(v.s, 0, 0, v.s, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // gök
    let g = c.createLinearGradient(0, 0, 0, v.h); g.addColorStop(0, css(top)); g.addColorStop(0.68, css(fog)); g.addColorStop(1, css(mix(fog, ink, 0.12))); c.fillStyle = g; c.fillRect(0, 0, v.w, v.h);
    const sx = v.w * (past ? 0.7 : 0.6) - 30 * (1 + Math.sin(X * 0.0004)), sy = v.h * (past ? 0.34 : 0.2) - clamp(Y * 0.03, -30, 30), sr = v.h * (past ? 1.0 : 0.8); this.gun = [sx / v.w, sy / v.h]; const acikGol = this.gk > 0.995; if (this.gk > 0.5 && this.skyOn && s.skyPhase().i >= 0 && s.skyPhase().i < 3) { const q = yer(this, v); this.gun = [q.x / v.w, Math.min(q.y, q.h) / v.h]; }
    g = c.createRadialGradient(sx, sy, 0, sx, sy, sr); g.addColorStop(0, css(sun, past ? 0.95 : 0.72)); g.addColorStop(0.09, css(sun, past ? 0.62 : 0.4)); g.addColorStop(1, css(sun, 0)); c.fillStyle = g; c.fillRect(0, 0, v.w, v.h);
    if (!acikGol) { const w = v.w * 1.7, q3 = (q) => css(q.map((n) => Math.round(n / 10) * 10)); for (const [i, h, a, hz] of [[0, 0.6, 0.4, 2.6]]) { const bx = -(((X + this.off) * 0.02 + T * hz + i * 500) % w); c.globalAlpha = a; for (const q of [0, 1]) if (bx + q * w < v.w) c.drawImage(bulut(q3(i ? mix(fog, sun, 0.45) : mix(top, ink, 0.25))), bx + q * w, v.h * (i ? 0.1 : -0.12), w + 1, v.h * h); } c.globalAlpha = 1; }
    // paralaks
    const hor = this.portrait ? 0.56 : 0.66;
    if (!acikGol) for (const L of LAYERS) {
      const px = (X + this.off) * L.p, by = v.h * hor + L.y - clamp((Y + v.h * 0.55) * L.p * 0.55, -300, 220), k0 = Math.floor(px / L.w), bo = (q) => boyu(L, q);
      for (let k = k0; k * L.w < px + v.w; k++) { const X9 = Math.floor((k * L.w - px) * v.s) / v.s, W9 = Math.floor(((k + 1) * L.w - px) * v.s) / v.s - X9, on = clamp(ck * 2 - 0, 0, 1), of = clamp((chA === 10 ? 1.1 : 2) - ck * 2, 0, 1); const yb = past && this.L.yuz && mid > this.L.yuz.x0 - 500 && mid < this.L.yuz.x1 + 420; if (of > 0.004 && !(yb && chA === 8)) { c.globalAlpha = of; c.drawImage(this.layer(L, k, t, chA), 0, (460 - bo(chA)) * L.res, L.w * L.res, (100 + bo(chA)) * L.res, X9, by - bo(chA), W9, 100 + bo(chA)); } if (on > 0.004 && !(yb && chB === 8)) { c.globalAlpha = on; c.drawImage(this.layer(L, k, t, chB), 0, (460 - bo(chB)) * L.res, L.w * L.res, (100 + bo(chB)) * L.res, X9, by - bo(chB), W9, 100 + bo(chB)); } c.globalAlpha = 1; }
      if (by + 99 < v.h) { c.fillStyle = css(taban(L, fog, ink)); c.fillRect(0, by + 99, v.w, v.h); }
      if (L.n === 2 && !s.finaleHeld && !past) { const q = pay((z) => (z < 3 ? 1 : 0)); if (q > 0.02) { c.save(); c.globalAlpha = q; this.seeker(c, v, Y, hor, ink, T, by + 7, q); c.restore(); } }
      if (L.n === 1 && !this.gceK()) this.huzmeler(c, v, sx, sy, sun, T, past, pay);
    }
    gokCiz(this, c, v, pal, T); this.heavens(c, v); if (s.finaleHeld) this.seeker(c, v, Y, hor, ink, T);
    { const sis = past ? pay((q) => (q === 4 ? 0 : 1)) : 1; if (sis > 0.01) this.mist(c, v, X + this.off, T, fog, 0.8 * sis, 1); }
    // kızın ardındaki sis biraz açıktır: nerede olursa olsun ilk o okunur
    if (!s.pro && !s.belly) { const q = s.p, w = v.h * 0.66, gx = q.x - X, gy = q.y - Y, kar9 = (1 - 0.8 * Math.max(this.dk, this.gk || 0)) * (past ? 0.5 : 1) * (1 - 0.25 * this.gceK()), al = pay((z) => [0.24, 0.34, 0.3, 0.7, 0.42, 0.12, 0.66, 0.3, 0.86, 0.8, 0.3][z]) * kar9, is = pay((z) => [0, 0.16, 0, 0.3, 0, 0, 0.32, 0, 0.5, 0.42, 0][z]) * kar9 * (1 - (this.icK || 0)), rk = mix(fog, sun, 0.62).map((n) => (n >> 3) << 3);
      if (is > 0.02) { const dx = gx - sx, dy = gy + 10 - sy, L = Math.hypot(dx, dy); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = is; c.translate(sx, sy); c.rotate(-Math.atan2(dx, dy)); c.drawImage(huzme(css(rk)), 4, 4, 56, 118, -w * 0.5, 0, w, L * 1.3); c.restore(); } // güneşten ona inen huzme, düştüğü yerdeki sis
      if (al > 0.02) { const o = this.puffImg(rk.join()); c.globalAlpha = Math.min(1, al); c.drawImage(o, gx - w * 0.8, gy - 24 - w * 0.5, w * 1.6, w); c.globalAlpha = 1; } }
    // ── dünya uzayı
    c.setTransform(v.s, 0, 0, v.s, -X * v.s, -Y * v.s);
    const x0 = X - 80, x1 = X + v.w + 80, inkS = css(ink), back = css(mix(fog, ink, 0.72));
    c.fillStyle = c.strokeStyle = back;
    for (const d of this.L.decor) if (!(s.pro?.n === 2 && d.kind === 'house' && Math.abs(d.x + 60 - this.L.pro.masa) < 260) && d.x > x0 - 260 && d.x < x1 + 160 && (!d.t || (d.t === 'past') === past)) { const g = d.x > this.L.sky.x1 && d.x < this.L.sky.x1 + 900 ? this.gk || 0 : 0; c.globalAlpha = 1 - 0.88 * g; this.decor(c, d, t, T, back, pal); c.globalAlpha = 1; } // göğün karanlığı sürerken ötedeki eşya parlamaz
    // suyun arkası
    for (const w of this.L.waters) if (w.x1 > x0 && w.x0 < x1 && w.cur < w.floor - 1 && (w.her || !past) && !w.inv) {
      const a = Math.max(x0, w.x0 - 1), e = Math.min(x1, w.x1 + 1); g = c.createLinearGradient(0, w.cur, 0, w.cur + 230); g.addColorStop(0, css(mix(wat, fog, 0.3), 0.5)); g.addColorStop(1, css(mix(wat, ink, 0.55), 0.95)); c.fillStyle = g; c.fillRect(a, w.cur, e - a, w.floor - w.cur + 4);
    }
    // çalışan balık ve pusudaki balık
    this.calmFish(c, css(mix(ink, wat, 0.28)), T);
    if (!past) this.fishBack(c, css(mix(ink, wat, 0.28)), T);
    { const d = clamp(T - (this.uaT ?? T), 0, 0.05); uzakAslan(this, c, x0, x1, pal, T, d); uzakKeci(this, c, x0, x1, pal, T, d); } this.uaT = T;
    this.depth(c, x0, x1, t, pal, v);
    // katı nesneler
    c.fillStyle = c.strokeStyle = inkS;
    for (const o of this.L.solids) if (o.agac === undefined && (!o.cur || !s.flags[o.cur]) && o.x < x1 && o.x + o.w > x0 && (o.light === undefined || o.light === s.skyPhase().i) && (!o.t || (o.t === 'past') === past)) this.solid(c, o, t, inkS, pal);
    this.devices(c, x0, x1, t, inkS, pal, T);
    for (const q of s.crates) if (q.x < x1 && q.x + q.w > x0) this.crate(c, q, inkS, css(fog, 0.16), t);
    // zemin
    zeminCiz(this, c, x0, x1, t, pal);
    if (this.L.deve) kumZemin(this, c, x0, x1, pal, T, (x) => groundY(this.L.pts, x));
    if (this.izs) for (const q of this.izs) if (q.t < 7 && q.x > x0 && q.x < x1) { c.save(); c.globalAlpha = Math.min(1, 1.3 * q.k) * (1 - q.t / 7); c.translate(q.x, q.y + 0.7); c.rotate(Math.atan(q.sl)); c.fillStyle = css(mix(pal[4] || sun, sun, 0.55), 0.75); c.beginPath(); c.ellipse(0, 0, 4.6, 0.75, 0, 0, TAU); c.ellipse(4.8, 0.1, 1.5, 0.55, 0, 0, TAU); c.fill(); c.restore(); } c.fillStyle = c.strokeStyle = inkS;
    yuvaCiz(this, c, x0, x1, inkS, sun, T, past); this.wellBack(c, x0, x1, t, inkS, pal, T); { const m = this.L.lamp, G = this.girl, sk = s.lamp === 1 && !past ? Math.sin(G.ph * TAU) * 0.035 * Math.min(1, Math.abs(s.p.vx) / 60) + Math.sin(T * 1.3) * 0.008 : 0; c.save(); if (sk) { c.translate(0, m.y); c.transform(1, 0, sk, 1, 0, 0); c.translate(0, -m.y); } lambaHayvan(this, c, x0, x1, pal, T, clamp(T - (this.lbT ?? T), 0, 0.05)); this.lbT = T; c.restore(); }
    this.belts(c, x0, x1, t, inkS, pal, T); this.trials(c, x0, x1, inkS, pal, T, t); this.drawLife(c, x0, x1, inkS, sun, T, ch === 4 && !past);
    agaclar(this, c, x0, x1, inkS, pal, T, past); makine(this, c, x0, x1, inkS, pal, T); karincalar(this, c, x0, x1, inkS, pal, T); deveCiz(this, c, x0, x1, inkS, pal, T); c.fillStyle = c.strokeStyle = inkS;
    for (const d of this.L.sofralar) if (d.x > x0 - 60 && d.x < x1 + 60) { yerSofrasi(c, d.x, d.y, T, past, Math.abs(d.x - s.p.x)); if (d.x > this.L.marks.ladderR) { c.fillStyle = 'rgb(74,40,70)'; for (const k of [0, 1, 2]) { c.beginPath(); c.arc(d.x - 13 + k * 3.6, d.y - 7.4 - (k % 2) * 1.6, 2, 0, 7); c.fill(); c.fillRect(d.x - 13.4 + k * 3.6, d.y - 11 - (k % 2) * 1.6, 0.8, 2); } c.fillStyle = 'rgb(92,104,52)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(d.x + 9 + (k % 3) * 2.6, d.y - 7 - (k > 2 ? 1.7 : 0), 1.3, 1, 0.5, 0, 7); c.fill(); } } }
    kokCiz(this, c, x0, x1, inkS, sun, T, past);
    c.fillStyle = c.strokeStyle = inkS;
    this.machines(c, x0, x1, t, inkS, pal, T); if (!past) damlaCiz(this, c, inkS, T); yuzCiz(this, c, x0, x1, T, past); yukCiz(this, c, x0, x1, inkS, sun, T, past); c.fillStyle = c.strokeStyle = inkS;
    this.ropes(c, x0, x1, t, inkS, pal, T);
    for (const q of s.lifts) if (q.x > x0 - 160 && q.x < x1) asansor(this, c, q, pal); c.fillStyle = c.strokeStyle = inkS;
    if (this.freed && x1 > this.L.marks.tower - 520 && x0 < this.L.marks.tower - 200) { c.save(); c.translate(this.L.marks.tower - 330, groundY(this.L.pts, this.L.marks.tower - 330) + 21); c.beginPath(); c.rect(-200, -200, 400, 179); c.clip(); serbestCiz(this, c, 0, 0, pal, T, 1 / 60); c.restore(); } // çözdüğün, seni uzaktan izler
    for (const l of s.levers) if (l.x > x0 && l.x < x1) { l.a ??= l.on ? 0.62 : -0.55; kol(this, c, l, pal); } c.fillStyle = c.strokeStyle = inkS;
    savak(this, c, pal, T, past);
    for (const q of this.L.chains) if (q.x > x0 && q.x < x1) this.chain(c, q, T, inkS);
    if (past) for (const m of this.L.memories) if (m.x > x0 && m.x < x1) this.memory(c, m, T, ink);
    for (const m of this.traces) if (!past && !s.dead && m[0] > x0 && m[0] < x1) lantern(c, m[0], m[1] - 6 + Math.sin(T * 1.4 + m[0]) * 2, 15 + Math.sin(T * 3 + m[0]) * 1.5, '196,226,220');
    // dönen yolda önden yürüyen gölge
    const lp = this.L.loop, inLoop = s.p.x > lp.x0 - 260 && s.p.x < lp.x0 + lp.len + 80;
    if (inLoop && this.sh2 < 1 && s.p.x < this.L.end) { const k = this.sh2, a = clamp((s.p.x - lp.x0 + 260) / 160, 0, 1); c.save(); if (s.loops) c.globalAlpha = 0.62 * (1 - k * 0.5); else c.globalAlpha = 0.62 * a; c.translate(165 * (1 - k) ** 2, 0); this.girl.draw(c, s, inkS, inkS); c.restore(); }
    this.gems(c, x0, x1, inkS, T); sahneArka(this, c, x0, x1, inkS, T, past);
    elCiz(this, c, x0, x1, inkS, T);
    nefisCiz(this, c, T, past, (this.isik = this.toLight(sx, sy, v)), sun);
    this.meanings(c, x0, x1, t, inkS, pal, T); for (const h of s.hunters) avciCiz(this, c, x0, x1, pal, T, h); aslanCiz(this, c, x0, x1, pal, T); this.lampFront(c, x0, x1, inkS, pal, T);
    vesveseCiz(this, c, T, 0, this.isik, sun.map((q) => q / 255));
    this.hiss(c, s, T, sun);
    if (s.driven) this.strings(c, s, T, sun);
    // kız
    if (s.kum > 0.05) { c.save(); c.beginPath(); c.rect(s.p.x - 90, s.p.y - 120, 180, 121); c.clip(); c.translate(0, Math.min(30, s.kum * 7)); }
    const gc = s.pro?.gec || 0; if (gc) { const E = this.L.pro, kx = E.x1 - 21, k = 1 - 0.2 * gc; c.save(); c.beginPath(); c.rect(gc > 0.3 ? E.x1 - 38 : E.x1 - 120, E.y - 88, gc > 0.3 ? 35 : 200, 90); c.clip(); c.translate(kx, E.y - 5 * gc); c.scale(k, k); c.translate(-kx, -E.y); c.globalAlpha = clamp((1 - gc) * 3.2, 0, 1); }
    if (s.pro?.fener && !gc && s.pro.st !== 'son' && this.girl.q) { // elindeki ışık sallandıkça duvardaki gölgesi de sallanır, büyür küçülür
      const E = this.L.pro, a = this.fs?.a || 0, d = Math.sign(this.girl.face) || 1, k = 1.42 + 0.12 * a * d; c.save(); c.beginPath(); c.rect(E.x0, E.y - 196, E.x1 - E.x0, 196); c.clip(); c.globalAlpha = 0.3; c.translate(s.p.x - d * 9, E.y); c.transform(1, 0, d * 0.42 + a * 0.75, 1, 0, 0); c.scale(k, k * 1.08); c.translate(-s.p.x, -E.y); { const o = (this.gol ||= Object.assign(document.createElement('canvas'), { width: 520, height: 260 })), g = o.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 520, 260); g.setTransform(2, 0, 0, 2, (130 - s.p.x) * 2, (120 - s.p.y) * 2); this.girl.draw(g, s, '#0a0402', '#0a0402'); c.globalAlpha = 0.17; for (const [u, v] of [[-0.7, 0], [0.7, 0.4], [0, -0.6]]) c.drawImage(o, s.p.x - 130 + u, s.p.y - 120 + v, 260, 130); } c.restore();
    }
    const bat = s.dead && s.cause === 'shade' && this.ks?.hav !== undefined; if (bat) { this.karanlik(c, 0); c.save(); c.beginPath(); c.rect(s.p.x - 400, this.ks.gy - 500, 800, 500.6); c.clip(); }
    const cok = !gc && this.cokme > 0.05 ? this.cokme : 0; if (cok) { c.save(); c.translate(0, cok); }
    { const f = this.toLight(sx, sy, v), al = past ? 1 : pay((q) => (q === 4 ? 0.55 : 1)); const k = pay((q) => (q === 8 || q === 9 || q === 6 || q === 3 ? 0.13 : 0.2)); this.gece(c, x0, x1, T); this.footShade(c, s, f, ink); yukCiz(this, c, x0, x1, inkS, sun, T, past, true); if (s.yut) { yutCiz(this, c, inkS, sun, T, 'ic'); c.fillStyle = c.strokeStyle = inkS; } let krp = ezKirp(this, c); if (s.dead > 0.55 && s.cause === 'fish' && this.ks) { krp = true; c.save(); acikta(c, s, this.ks.mx, 260); } this.girl.draw(c, s, s.pro ? '#0b0705' : inkS, RED[t], { d: f, c: css(mix(sun, [255, 255, 255], 0.25), al), skin: s.pro ? '#5a3320' : css(mix(ink, sun, k)), cloth: s.pro ? '#23130d' : css(mix(ink, fog, k * 0.7)), far: s.pro ? '#2a1810' : css(mix(ink, fog, k * 0.85)), carry: s.load ? (k) => { const n = this.girl.toWorld(s.p, this.girl.el1[0] - 0.4, this.girl.el1[1] - 3.4); if (s.stones.some((q) => q.held && q.ek)) this.ekmek(k, n[0], n[1] - 2, T); else this.rock(k, n[0], n[1], 0.2 * Math.sign(this.girl.face), T); } : null }); if (krp) c.restore(); if (s.dead && s.ezen && s.cause === 'crush') yuvaOn(this, c); }
    if (s.dead && s.cause === 'spike' && this.ks?.d !== undefined && this.girl.rd) this.sapli(c, inkS, sun); if (bat) { c.restore(); this.karanlik(c, 1); } if (cok) c.restore(); if (s.kum > 0.05) c.restore(); if (s.pro) evOrtu(this, c);
    vesveseCiz(this, c, T, 1); if (s.dead && s.cause === 'buried' && !past) { const o = this.L.solids.find((q) => q.look === 'silt' && s.p.x > q.x - 16 && s.p.x < q.x + q.w + 16); if (o) { yapi(this, c, o, t, pal); const gx = s.p.x - 16, gy = o.y + o.h - 15; c.strokeStyle = RED.now; c.lineCap = 'round'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx - 7, gy - 5 + Math.sin(T * 2) * 1.2, gx - 14, gy + 2); c.quadraticCurveTo(gx - 18, gy + 6, gx - 23, gy + 5 + Math.sin(T * 2.4) * 1.6); c.stroke(); c.fillStyle = c.strokeStyle = inkS; } } // yalnız atkının ucu dışarıda
    sahneOn(this, c, x0, x1, T, past); damlaGogus(this, c, T); this.front(c, t, inkS, pal, T); if (gc) c.restore(); sinekCiz(this, c, inkS, pal, T); deveCiz(this, c, x0, x1, inkS, pal, T, true);
    // suyun önü
    for (const w of this.L.waters) if (w.x1 > x0 && w.x0 < x1 && w.cur < w.floor - 1) this.waterFront(c, cv, w, x0, x1, t, pal, v, T);
    this.fishFront(c, inkS, T, sun); if (s.yut) yutCiz(this, c, inkS, sun, T, 'dis');
    // parçacıklar
    this.particles(c, pal, past, inkS);
    this.lampDark(c, x0, x1, T);
    // ── ekran uzayı: toz, yağmur, ön plan
    c.setTransform(v.s, 0, 0, v.s, 0, 0);
    const flood = past && ch === 4;
    for (const m of this.motes) {
      const dr = flood ? -16 : past ? -5 : ch === 4 ? 3 : 8, mx = (((m.x * v.w * 1.3 - (X + this.off) * 0.5 * m.z + Math.sin(T * 0.4 + m.s) * 14 + T * (past ? 3 : 4) + (this.es || 0) * 46 * m.z) % (v.w + 20)) + v.w + 20) % (v.w + 20) - 10, my = (((m.y * v.h * 1.2 - Y * 0.5 * m.z + T * dr * m.z) % (v.h + 20)) + v.h + 20) % (v.h + 20) - 10;
      c.fillStyle = css(sun, (past ? 0.5 : 0.3) * (0.5 + 0.5 * Math.sin(T * 0.8 + m.s))); disc(c, mx, my, m.r * m.z * 0.8);
    }
    const il = past ? 0 : this.ilikK(); if (il > 0.02) { // uyutan hava: ağır ağır inen tohum tüyleri
      c.strokeStyle = `rgba(255,246,222,${0.75 * il})`; c.lineWidth = 0.55; c.beginPath(); for (let i = 0; i < 26; i++) { const m = this.motes[i], z = 0.7 + m.z * 0.5, x = (((m.x * v.w * 1.5 - X * 0.5 * z + Math.sin(T * 0.35 + m.s) * 26) % (v.w + 40)) + v.w + 40) % (v.w + 40) - 20, y = (((m.y * v.h * 1.2 + T * (5 + 4 * z) - Y * 0.5) % (v.h + 30)) + v.h + 30) % (v.h + 30) - 15, a = Math.sin(T * 0.6 + m.s) * 0.4; c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 5 * z, y + Math.cos(a) * 5 * z); for (let q = -3; q <= 3; q++) { c.moveTo(x, y); c.lineTo(x + Math.sin(q * 0.42 - a) * 4 * z, y - Math.cos(q * 0.42 - a) * 4 * z); } } c.stroke(); }
    const yag = past ? 0 : pay((q) => (q === 2 || q === 3 || q === 8 ? 1 : 0)) * (1 - Math.max(this.icK || 0, this.yaK || 0)); if (yag > 0.01) { c.strokeStyle = css(sun, 0.13 * yag); c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i < 80; i++) { const m = this.motes[i % 70], q = i * 0.317, x = (((q * v.w * 1.9 - X * 0.8 * m.z + (this.es || 0) * 180) % (v.w + 60)) + v.w + 60) % (v.w + 60), y = ((m.y + i * 0.13) * v.h + T * (420 + m.z * 160) - Y * 0.6) % (v.h + 40) - 20; c.moveTo(x, y); c.lineTo(x + 1 + 7 * this.ruzgar(this.s.p.x), y + 17); } c.stroke(); }
    const kar = past ? 0 : pay((q) => (q === 7 ? 1 : 0)) * (1 - (this.gk || 0)); if (kar > 0.01) { c.fillStyle = `rgba(255,255,255,${0.8 * kar})`; c.beginPath(); for (let i = 0; i < 110; i++) { const m = this.motes[i % 70], z = 0.5 + ((i * 29) % 50) / 50, x = (((i * 0.317 * v.w * 1.9 - X * 0.7 * z + (this.es || 0) * 60 * z + Math.sin(T * 0.7 + m.s + i) * 9) % (v.w + 30)) + v.w + 30) % (v.w + 30) - 15, y = ((((m.y + i * 0.13) * v.h + T * (22 + z * 26) - Y * 0.6) % (v.h + 20)) + v.h + 20) % (v.h + 20) - 10; c.moveTo(x + z, y); c.arc(x, y, 0.55 + z * 0.75, 0, TAU); } c.fill(); }
    if (this.L.deve && s.p.x > this.L.deve.x0 - 200 && s.p.x < this.L.deve.x1 + 300) firtinaOn(this, c, v, T);
    if (!flood) this.mist(c, v, (X + this.off) * 1.3, T * 1.4, fog, 0.34, 5, 2);
    this.passing(c, v, T, sun, ink);
    // Suyun üstünde beliren ışık büyür, dünyayı kaplar; geri çekilince o ışığın, evdeki kandil olduğu görülür
    { const f = s.finale || 0, pr = s.pro?.n === 2 && s.pro.st === 'uyku' ? s.pro.t : -1, k = f > 4.4 ? ease3(clamp((f - 4.4) / 4.9, 0, 1)) : pr >= 0 ? 1 - ease3(clamp((pr - 0.5) / 3.4, 0, 1)) : 0; if (k > 0.004) { const E = this.L.pro, lx = f ? v.w * 0.5 : E.masa - X, ly = f ? lerp(v.h * -0.05, v.h * 0.42, k) : E.y - 114 - Y, D = Math.hypot(v.w, v.h), R = lerp(26, D * 1.5, k ** 1.6), fl = 1 + 0.02 * Math.sin(T * 7); c.save(); let g = c.createRadialGradient(lx, ly, 0, lx, ly, R * fl); g.addColorStop(0, `rgba(255,248,226,${Math.min(1, 0.7 + k)})`); g.addColorStop(clamp(k * 0.92, 0.04, 0.9), `rgba(255,232,178,${Math.min(1, 0.35 + k)})`); g.addColorStop(1, `rgba(255,196,110,${k > 0.9 ? (k - 0.9) * 10 : 0})`); c.fillStyle = g; c.fillRect(0, 0, v.w, v.h); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36 + Math.sin(T * 0.3 + i) * 0.06, l = D * (0.3 + 0.7 * k); g = c.createLinearGradient(lx, ly, lx + Math.cos(a) * l, ly - Math.sin(a) * l); g.addColorStop(0, `rgba(255,226,160,${f ? 0.05 * k * (1 - k) * 4 : 0})`); g.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(a - 0.07) * l, ly - Math.sin(a - 0.07) * l); c.lineTo(lx + Math.cos(a + 0.07) * l, ly - Math.sin(a + 0.07) * l); c.fill(); } c.restore(); } }
    this.lid = lerp(this.lid || 0, s.sleep ? 1 : s.drow * (s.past ? 0.2 + 0.8 * s.breath / s.maxBreath : 1), 0.12); if (this.lid > 0.02 || s.sleep) { const k = this.lid, h2 = v.h * (s.sleep ? Math.min(0.52, 0.2 + s.sleep * 0.2) : k * 0.2) * (s.sleep ? 1 : 0.8 + 0.2 * Math.sin(T * 1.3)); c.fillStyle = `rgba(255,206,140,${0.34 * k})`; c.fillRect(0, 0, v.w, v.h); c.fillStyle = 'rgba(8,5,4,.94)'; for (const q of [0, 1]) { c.beginPath(); const y = q ? v.h : 0, d = q ? -1 : 1; c.moveTo(-10, y); c.lineTo(-10, y + d * h2 * 0.35); c.quadraticCurveTo(v.w / 2, y + d * h2 * 1.7, v.w + 10, y + d * h2 * 0.35); c.lineTo(v.w + 10, y); c.fill(); } }
    const F = FRONT, on9 = (1 - (this.gk || 0)) * (1 - this.gceK()) * (s.pro ? 0 : 1 - clamp(((s.finale || 0) - 2.6) / 1.4, 0, 1)), fx = (X + this.off) * F.p; const fy = v.h + 40 - clamp((Y + v.h - 90 - (this.gyS ?? groundY(this.L.pts, mid))) * 0.8, -20, 110);
    for (let k = Math.floor(fx / F.w); k * F.w < fx + v.w; k++) for (const [q, a] of [[chA, clamp(2 - ck * 2, 0, 1)], [chB, clamp(ck * 2, 0, 1)]]) if (a * on9 > 0.004) { c.globalAlpha = a * on9; c.drawImage(this.layer(F, k, t, q), k * F.w - fx, fy - 420, F.w + 0.7, 560); } c.globalAlpha = 1;
  }

  // Bölüm biterken dünya her seferinde başka türlü geçer
  pass(i) { if (i === 5 || i === 7) return; const r = rng(i * 7 + 3); this.ps = { i, t: 0, q: Array.from({ length: 90 }, () => [r(), r(), r(), r() * TAU]) }; if (i === 9) this.flash = 0.5; if (i === 6) this.shake = 5; }
  passing(c, v, T, sun, ink) {
    const P = this.ps; if (!P) return; P.t += clamp(T - (P.T ?? T), 0, 0.05); P.T = T; const t = P.t, a = clamp(t / 1.2, 0, 1) * clamp((7 - t) / 2.4, 0, 1); if (t > 7) { this.ps = null; return; } const W = v.w + 60, H = v.h + 60, at = (x, y) => [((x % W) + W) % W - 30, ((y % H) + H) % H - 30]; c.save(); c.lineCap = 'round';
    for (const [x, y, z, s0] of P.q) { const k = 0.4 + z * 0.9; c.globalAlpha = a * (0.35 + z * 0.5); let X, Y;
      if (P.i === 1) { if (z < 0.5) continue; X = x * W * 1.6 + t * 120 * k - 260; Y = y * v.h * 0.32 + 26 - t * 6 * k + Math.sin(t * 2 + s0) * 6; const f = Math.sin(T * 9 + s0) * 4.4, g = Math.sin(T * 9 + s0 - 0.8) * 3.4; c.fillStyle = css(ink); c.save(); c.translate(X, Y); c.scale(k * 0.78, k * 0.78); c.beginPath(); for (const d of [1, -1]) { c.moveTo(d * 0.6, -0.9); c.quadraticCurveTo(d * 4, -f - 1.6, d * 5.4, -f); c.quadraticCurveTo(d * 8, -f - g * 0.3, d * 10.6, -f - g); c.quadraticCurveTo(d * 7, -f * 0.7 + 0.8, d * 0.6, 1.2); c.closePath(); } c.fill(); c.beginPath(); c.ellipse(0.6, 0.2, 3.1, 1.15, 0, 0, TAU); c.fill(); c.restore(); } // göçen kuşlar
      else if (P.i === 2) { [X, Y] = at(x * W - t * 260 * k, y * H * 0.7 + t * 130 * k); if (z < 0.6) continue; c.strokeStyle = css(sun, 0.9); line(c, 0.9, X, Y, X + 34 * k, Y - 17 * k); } // kayan yıldızlar
      else if (P.i === 3) { [X, Y] = at(x * W + Math.sin(t + s0) * 12, y * H - t * 46 * k); c.fillStyle = 'rgba(255,206,120,.9)'; disc(c, X, Y, 1.5 * k); } // bırakılanlar yükselir
      else if (P.i === 4) { [X, Y] = at(x * W - t * 90, y * H + t * 620 * k); c.strokeStyle = css(sun, 0.55); line(c, 0.8, X, Y, X - 3, Y + 24 * k); } // sağanak
      else if (P.i === 6) { [X, Y] = at(x * W * 0.3 + t * 210 * k, y * H * 0.3 + v.h * 0.3 + (t * 70 * k) ** 1.1); c.fillStyle = 'rgba(255,170,70,.95)'; disc(c, X, Y, 1 * k); } // makineden kıvılcım
      else if (P.i === 8) { [X, Y] = at(x * W - t * 150 * k, y * H - t * 22 + Math.sin(t * 2 + s0) * 20); c.save(); c.translate(X, Y); c.rotate(-t * 2 * k + s0); c.fillStyle = css(ink, 0.9); c.beginPath(); c.ellipse(0, 0, 4.4 * k, 1.7 * k, 0, 0, TAU); c.fill(); c.restore(); } // geriye uçan yapraklar
      else { [X, Y] = at(x * W, y * H - t * 12); c.fillStyle = css(sun, 0.8); disc(c, X, Y, 1.2 * k); } }
    if (P.i === 9) { c.globalAlpha = a * 0.5; const g = c.createLinearGradient(0, v.h, 0, 0); g.addColorStop(0, 'rgba(255,214,150,.8)'); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g; c.fillRect(0, 0, v.w, v.h); } c.restore();
  }
  // Çiçek, kürsü, kuş, çocuk, çağrı, ilk ve son sahnedeki ev
  meanings(c, x0, x1, t, ink, pal, T) {
    const s = this.s, past = t === 'past', [, fog, , sun] = pal, see = (x, w = 0) => x < x1 + 120 && x + w > x0 - 120;
    { const Q = this.L.lures, a = Q[0], z = Q.at(-1); if (a && see(a.x - 220, z.x - a.x + 440)) { const D = [a.x - 150, (Q[0].x + Q[1].x) / 2, (Q[1].x + Q[2].x) / 2, z.x + 150], ty = a.y - 262; c.strokeStyle = c.fillStyle = css(mix(fog, pal[2], 0.72)); for (const x of D) { const g = groundY(this.L.pts, x); line(c, 5, x, g + 2, x, ty - 26); line(c, 3.4, x - 17, ty - 12, x + 17, ty - 12); line(c, 2, x - 12, ty - 12, x, ty + 4); line(c, 2, x + 12, ty - 12, x, ty + 4); } c.lineWidth = 1.8; c.beginPath(); D.forEach((x, i) => { if (!i) c.moveTo(x - 300, ty - 30); c.quadraticCurveTo(i ? (x + D[i - 1]) / 2 : x - 150, ty + (i ? 11 : -4), x, ty - 12); }); c.quadraticCurveTo(D[3] + 150, ty - 4, D[3] + 300, ty - 30); c.stroke(); } } // çiçeklerin sapı direkler arasındaki tele dolanır
    for (const q of this.L.lures) if (see(q.x)) { const u = (s.time + q.ph) % q.period, on = u < q.on, k = (q.k = lerp(q.k ?? 0, on ? clamp(1.25 - 0.25 * (u / q.on), 0, 1) : 0, 0.13)), warn = on && u > q.on - 0.5 ? Math.sin(T * 26) * 0.12 : 0; c.save(); c.translate(q.x, q.y); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -260); c.bezierCurveTo(-26, -160, 24, -90, 0, -3); c.stroke(); for (const [u, v, d] of [[-8, -190, -1], [2, -122, 1], [7, -74, -1]]) { c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo(u + d * 14, v - 9, u + d * 24, v + 3); c.quadraticCurveTo(u + d * 11, v + 5, u, v); c.fill(); } c.beginPath(); c.moveTo(-4, -12); c.quadraticCurveTo(0, -15, 4, -12); c.quadraticCurveTo(6, -4, 2, 2); c.lineTo(-2, 2); c.quadraticCurveTo(-6, -4, -4, -12); c.fill();
      if (k > 0.02) { c.globalAlpha = k; lantern(c, 0, 0, 120 + Math.sin(T * 2) * 8, '255,150,130'); lantern(c, 0, 0, 46, '255,232,200'); c.globalAlpha = 1; } for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const a = (i + r * 0.5) / 7 * TAU + Math.sin(T * 0.6) * 0.1, L = (r ? 15 : 24) * (0.5 + 0.5 * k) , w = (r ? 5 : 7) * (0.35 + 0.65 * k + warn); c.save(); c.rotate(a * (0.25 + 0.75 * k) + (1 - k) * Math.PI * 0.4); c.fillStyle = r ? `rgba(255,190,160,${0.25 + 0.65 * k})` : `rgba(${120 + 110 * k | 0},${40 + 50 * k | 0},${50 + 40 * k | 0},.95)`; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.5, -w, L, 0); c.quadraticCurveTo(L * 0.5, w, 0, 0); c.fill(); c.restore(); }
      c.restore(); if (k > 0.5 && Math.hypot(q.x - s.p.x, q.y - s.p.y) < 220) { c.save(); c.globalAlpha = 0.5 * k; c.fillStyle = '#ffd9b8'; for (let i = 0; i < 12; i++) { const f = (T * 0.5 + i / 12) % 1; if (s.p.lured) disc(c, lerp(s.p.x, q.x, f) + Math.sin(i * 9 + T * 3) * 9 * (1 - f), lerp(s.p.y - 20, q.y, f) + Math.cos(i * 7 + T * 2) * 8 * (1 - f), 1.2); } c.restore(); } }
    c.fillStyle = c.strokeStyle = ink;
    this.L.cares.forEach((q, i) => { if (!see(q.x)) return; const done = s.cared.has(i);
      if (q.kind === 'kus' && !past) { c.lineWidth = 0.9; c.strokeStyle = ink; line(c, 2.4, q.x - 13, q.y, q.x - 11, q.y - 24); line(c, 2.4, q.x + 14, q.y, q.x + 11, q.y - 22); c.lineWidth = 0.8; c.beginPath(); for (let k = 0; k < 6; k++) { c.moveTo(q.x - 11, q.y - 22 + k * 4); c.quadraticCurveTo(q.x, q.y - (done ? 4 : 14) + k * 2.4, q.x + 11, q.y - 21 + k * 4); c.moveTo(q.x - 10 + k * 4, q.y - 21); c.lineTo(q.x - 9 + k * 3.6, q.y - (done ? 3 : 1)); } c.stroke(); if (!done) { const fl = Math.sin(T * 1.1) > 0.35 ? Math.sin(T * 24) * 5 : 1; c.fillStyle = c.strokeStyle = ink; disc(c, q.x, q.y - 8, 4.6, 3); disc(c, q.x + 4, q.y - 11.4, 2.2); line(c, 1.6, q.x - 1, q.y - 9, q.x - 7, q.y - 13 - fl); line(c, 1.6, q.x + 1, q.y - 9, q.x + 5, q.y - 14 - fl); } }
      if (q.kind === 'cocuk' && past) { const sh = done ? 0 : Math.sin(T * 13) * 0.5 * (Math.sin(T * 2.1) > 0 ? 1 : 0.2); c.fillStyle = c.strokeStyle = ink; c.beginPath(); c.moveTo(q.x - 9, q.y); c.quadraticCurveTo(q.x - 10, q.y - 15 + sh, q.x - 1, q.y - 17 + sh); c.quadraticCurveTo(q.x + 9, q.y - 12, q.x + 11, q.y); c.fill(); disc(c, q.x + (done ? 1.6 : 4), q.y - (done ? 22.5 : 17.5) + sh, 5, 5.4); line(c, 2.4, q.x + 1, q.y - 14, q.x + 9, q.y - (done ? 8 : 13) + sh, q.x + 7, q.y - (done ? 4 : 15) + sh); if (done) lantern(c, q.x + 14, q.y - 6, 30, '255,214,150'); }
    });
    if (this.R0 !== s) { this.R0 = s; if (this.free && this.free.t > 3) this.free = null; } const fb = this.free; if (fb) { fb.t += 1 / 60; const x = fb.x + fb.t * 90, y = fb.y - fb.t * 74 - fb.t ** 2 * 6, f = Math.sin(T * 22) * 7; c.strokeStyle = ink; line(c, 1.9, x - 9, y - f, x - 2, y - 1.4, x, y, x + 2, y - 1.4, x + 9, y - f); if (fb.t > 8) this.free = null; }
    // çağrı: uzaktaki minarede yanan ışık
    this.L.calls.forEach((q, i) => { const m = (q.x0 + q.x1) / 2; if (!see(m, 0) && Math.abs(m - s.p.x) > 700) return; const X = this.vx + this.view().w * 0.76 - (s.p.x - m) * 0.06, Y = groundY(this.L.pts, m) - 6, ans = s.called.has(i), pu = s.p.x > q.x0 && s.p.x < q.x1 ? 1 : 0; q.a = lerp(q.a ?? 0, clamp(1 - Math.abs(m - s.p.x) / 420, 0, 1), 0.05); if (q.a < 0.02) return; c.save(); c.globalAlpha = q.a * 0.75; c.fillStyle = css(mix(fog, pal[2], 0.42)); minaret(c, X, Y, 190, 8); c.globalAlpha = q.a * (ans ? 1 : (0.4 + 0.35 * Math.sin(T * 1.6)) * (0.4 + pu * 0.6)); lantern(c, X, Y - 150, ans ? 90 : 60, '255,226,160'); c.fillStyle = '#fff0c8'; c.fillRect(X - 1.6, Y - 153, 3.2, 6); c.restore(); });
    if (s.pro) evArka(this, c, T);
  }
  // Evde elindeki fener
  front(c, t, ink, pal, T) {
    const s = this.s, G = this.girl, q = s.pro; if (!G.q || s.belly) return; if (!q?.fener) return; const h = G.toWorld(s.p, G.q.h2[0] + (q.gec ? 0 : 1), G.q.h2[1] + 1, q.gec ? G.q.z2 : 0); fenerSalla(this, c, h[0], h[1], T);
  }
  seeker(c, v, Y, hor, ink, T, su, al = 1) {
    const s = this.s; if (s.p.x < 900 || s.pro) return; const near = clamp((s.finaleHeld || 0) / 6, 0, 1), k = near * near; { const w = !s.past || near ? this.L.waters.some((q) => (!q.inv || q.tower) && s.p.x > q.x0 - 620 && s.p.x < q.x1 + 420) : 0, d = clamp(T - (this.kyT ?? T), 0, 0.05); this.kyT = T; this.ky = clamp((this.ky ?? +w) + (w ? d * 0.8 : -d * (s.past ? 4 : 0.6)), 0, 1); if (this.ky < 0.01 && !near) return; }
    const x = lerp(v.w * (0.86 + 0.05 * Math.sin(T * 0.05)), v.w * 0.66, k), y = lerp(su ?? v.h * hor - 4 - clamp((Y + v.h * 0.55) * 0.03, -40, 40), v.h * 0.5, k) + Math.sin(T * 0.7), z = 0.42 + k * 1.7;
    c.save(); c.globalAlpha = 0.85 * al * Math.max(this.ky, near); lantern(c, x, y - 9 * z, 34 * z + 10 * this.dk, '255,214,140'); c.fillStyle = c.strokeStyle = css(ink, 0.75); c.beginPath(); c.moveTo(x - 24 * z, y - 3 * z); c.quadraticCurveTo(x, y + 9 * z, x + 24 * z, y - 4 * z); c.quadraticCurveTo(x, y + z, x - 24 * z, y - 3 * z); c.fill(); person(c, x - 6 * z, y + 2 * z, 24 * z, { sit: true, a1: [0.7, -0.2] }); c.strokeStyle = 'rgba(176,40,34,0.9)'; c.lineWidth = 2 * z; c.beginPath(); c.moveTo(x - 3.4 * z, y - 12.4 * z); c.quadraticCurveTo(x - 11 * z, y - (12 + Math.sin(T * 1.3)) * z, x - 17 * z, y - (8.5 + 1.6 * Math.sin(T * 1.1)) * z); c.stroke(); c.fillStyle = '#ffeec4'; c.fillRect(x - 1.2 * z, y - 11 * z, 2.6 * z, 4 * z); c.restore();
  }
  // Gece odası: gök sabaha kadar gecedir
  ilikK() { const x = this.s.p.x; let k = 0; for (const d of this.L.drowse) k = Math.max(k, clamp((x - d.x0 + 260) / 260, 0, 1) * clamp((d.x1 + 200 - x) / 260, 0, 1)); return k; }
  // Kovalamanın sonuna doğru hava kararır: yutan karanlık gökte başlar
  kvK() { const C = this.L.chase, x = this.s.p.x; return C ? 0.8 * clamp((x - C.x1 + 900) / 640, 0, 1) * clamp((C.x1 + 420 - x) / 380, 0, 1) : 0; }
  gceK() { const G = this.L.gece, s = this.s, x = s.p.x; return s.sabah || s.finale ? 0 : clamp((x - G.x0 + 240) / 280, 0, 1) * clamp((G.x1 - x) / 200, 0, 1); }
  // Karartı: uzak dağların önüne iner
  heavens(c, v) { const gn = Math.max(this.gceK(), this.pastDraw ? 0 : this.kvK()), il = this.pastDraw ? 0 : this.ilikK(); if (il > 0.01) { c.fillStyle = `rgba(240,186,110,${0.34 * il})`; c.fillRect(0, 0, v.w, v.h); } const d = Math.max(this.dk, gn * 0.8) * (1 - (this.gk || 0)); if (d > 0.004) { c.fillStyle = `rgba(3,6,9,${d})`; c.fillRect(0, 0, v.w, v.h); } }
  // Balığın karnı: iç içe üç karanlık
  bellyScene(cv, T) {
    const c = cv.getContext('2d', { alpha: false }), v = this.view(), s = this.s, b = s.belly, calm = clamp(b.still / 5, 0, 1), X = s.p.x - v.w / 2, Y = s.p.y - v.h * 0.55, pul = 1 + 0.03 * Math.sin(T * 1.7);
    c.setTransform(v.s, 0, 0, v.s, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#020304'; c.fillRect(0, 0, v.w, v.h);
    const cx = v.w / 2, cy = v.h * 0.5, lit = clamp(0.34 - b.strug * 0.035, 0.1, 0.34) + calm * 0.75;
    for (let i = 0; i < 3; i++) { const R = (250 - i * 62) * pul * (1 + calm * 0.35) + Math.sin(T * 1.1 + i * 2) * 5, g = c.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(${120 + calm * 110},${74 + calm * 140},${66 + calm * 130},${lit * 0.55})`); g.addColorStop(0.8, `rgba(${70 + calm * 90},${30 + calm * 90},${30 + calm * 80},${lit * 0.4})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, v.w, v.h); }
    const m = ease3(clamp((b.still - 2.4) / 2.8, 0, 1)); if (m > 0.01) { const ax = v.w * 1.02, ay = v.h * 0.34, g = c.createRadialGradient(ax, ay, 4, ax, ay, v.w * (0.3 + 0.62 * m)); g.addColorStop(0, `rgba(236,250,255,${0.95 * m})`); g.addColorStop(0.4, `rgba(150,214,226,${0.5 * m})`); g.addColorStop(1, 'rgba(90,160,180,0)'); c.fillStyle = g; c.fillRect(0, 0, v.w, v.h); }
    karinCiz(c, v, T, calm, m, lit);
    c.setTransform(v.s, 0, 0, v.s, -X * v.s, -Y * v.s); c.translate(0, Math.sin(T * 0.9) * 5 - calm * 16); this.girl.draw(c, s, '#050405', '#b32a27', { d: [0.3, -0.9], c: `rgba(255,214,190,${0.3 + calm * 0.6})`, skin: '#2a1714', cloth: '#160d0c', far: '#120a0a' });
    this.hiss(c, s, T, [230, 200, 190]);
    if (calm > 0.05) { c.save(); c.globalAlpha = 0.55; lantern(c, s.p.x, s.p.y - 20, 40 + calm * 120, '255,244,222'); c.restore(); }
    for (const m of this.motes) { c.fillStyle = `rgba(255,236,210,${0.1 + calm * 0.5})`; disc(c, X + ((m.x * v.w + T * 4 * m.z) % v.w), Y + ((m.y * v.h + T * (5 + calm * 90) * m.z) % v.h + v.h) % v.h, m.r * 0.7); }
  }
  decor(c, d, t, T, back, pal) {
    if (dekor(this, c, d, t, T, pal)) { c.fillStyle = c.strokeStyle = back; return; }
    const past = t === 'past', walk = T * 5, lit = '255,190,100';
    switch (d.kind) {
      case 'kids': for (let i = 0; i < 3; i++) { const a = T * 0.9 + (i * TAU) / 3, kx = d.x + Math.cos(a) * 46, ky = groundY(this.L.pts, kx); person(c, kx, ky + (this.vy + this.view().h * 0.4 - ky) * 0.07 + Math.sin(a) * 1.5, 28 + i * 2, { skirt: i === 1, dir: -Math.sin(a) > 0 ? 1 : -1, walk: walk * 1.6 + i, a1: [0.7, -0.5 + Math.sin(T * 6 + i) * 0.3], a2: [-0.7, -0.4] }); } break;
      case 'cart': cart(c, d.x, d.y, T); person(c, d.x + 138, d.y, 43, { hat: true, lean: 0.1 }); person(c, d.x - 66, d.y, 40, { skirt: true, lean: 0.2 }); break;
      case 'searchers': for (let i = 0; i < 3; i++) { const x = d.x - 60 + i * 56 + Math.sin(T * 0.4 + i) * 16, a = Math.sin(T * 1.6 + i) * 0.2; person(c, x, d.y, 42, { hat: i !== 1, skirt: i === 1, a1: [0.8, -0.3 + a], lean: 0.12 }); lantern(c, x + 14, d.y - 30 + a * 12, 60, lit); } break;
      case 'goat': if (this.s.finale || past || this.s.p.x > this.L.finale.x - 300) { const a = this.s.finale ? 1 - clamp((this.s.finale - 0.4) / 1.3, 0, 1) : 1; if (a > 0.01) { c.save(); c.globalAlpha *= a; keciCiz(this, c, d.x, d.y, pal, T); c.restore(); } } break; // su yükselirken geride kalır
      case 'hoard': hoard(c, d.x, d.y, rng(d.x | 0)); break;
    }
    c.fillStyle = c.strokeStyle = back;
  }

  solid(c, o, t, inkS, pal) {
    this.solid0(c, o, t, inkS, pal); const ad = { pier: 'orme', bridge: 'orme', ledge: 'tas' }[o.look]; if (!ad || o.nur || o.damla !== undefined || o.yuz !== undefined) return;
    kapla(c, ad, o.x, o.y, o.w, o.look === 'roof' ? 34 : o.h, mix(pal[2], pal[3], 0.6), ad === 'tas' ? 0.34 : 0.42, 120);
  }
  solid0(c, o, t, inkS, pal) { if (o.nur || o.damla !== undefined || o.yuz !== undefined) return;
    if (yapi(this, c, o, t, pal)) { c.fillStyle = c.strokeStyle = inkS; return; }
    const past = t === 'past', r = rng((o.x | 0) + 7), { x, y, w, h } = o; c.fillStyle = c.strokeStyle = inkS;
    if (o.look === 'light') { // ışıktan köprü; güneşten sonra yalnız ince, sabit bir çizgi
      yolCiz(this, c, o, this.T); c.fillStyle = c.strokeStyle = inkS; return;
    }
    if (o.look === 'tas') { tasCiz(this, c, o, inkS, pal, this.T); return; }
    if (o.look === 'orme') { duvarCiz(this, c, o, inkS, pal); return; }
    if (o.look === 'quay') { c.fillRect(x, y, w, h); for (let q = y + 14; q < y + h; q += 34) c.fillRect(x - 4, q, 6, 9); c.fillRect(x - 6, y - 5, w + 12, 8); return; }
    if (o.look === 'log') { c.beginPath(); c.roundRect(x, y, w, h + 3, 8); c.fill(); line(c, 3, x + w * 0.6, y + 3, x + w * 0.8, y - 13); c.fillStyle = css(pal[1], 0.13); disc(c, x + 5, y + h / 2, 3.5, 6); } else if (o.look === 'bridge' || o.look === 'plank') {
      c.fillRect(x - 2, y, w + 4, h);
      const n = Math.max(1, Math.round(w / 92)); // taş köprü kemerleri
      if (o.look === 'bridge') { c.beginPath(); c.rect(x - 2, y, w + 4, 90); for (let i = 0; i < n; i++) { const a = w / n, cx = x + a * (i + 0.5), rw = a * 0.42; c.moveTo(cx + rw, y + 90); c.lineTo(cx + rw, y + 52); c.quadraticCurveTo(cx + rw * 0.7, y + 24, cx, y + 13); c.quadraticCurveTo(cx - rw * 0.7, y + 24, cx - rw, y + 52); c.lineTo(cx - rw, y + 90); c.closePath(); } c.fill('evenodd'); c.save(); c.globalCompositeOperation = 'source-over'; c.restore(); for (let i = 1; i < n; i++) c.fillRect(x + (w / n) * i - 8, y, 16, 262); c.fillRect(x - 2, y, w + 4, h); for (let q = x; q < x + w; q += 24) c.fillRect(q, y - 9, 3, 9); c.fillRect(x - 2, y - 11, w + 4, 2.4); } else { c.fillRect(x + 6, y + h - 1, w - 12, 4); kapla(c, 'ahsap', x, y, w, h, mix(pal[2], pal[3], 0.6), 0.8, 14); c.fillStyle = 'rgba(0,0,0,.5)'; for (let q = x + 13; q < x + w; q += 26) c.fillRect(q, y, 1.1, h); c.fillStyle = inkS; line(c, 1.4, x, y - 24, x + w / 2, y - 15, x + w, y - 24); for (const q of [x + 4, x + w - 4]) line(c, 2.4, q, y, q, y - 26); }
    } else if (o.look === 'stub') { c.beginPath(); const e = o.dir > 0; c.moveTo(e ? x : x + w, y); c.lineTo(e ? x + w : x, y); c.lineTo(e ? x + w - 7 : x + 7, y + 9); c.lineTo(e ? x + w * 0.75 : x + w * 0.25, y + 16); c.lineTo(e ? x + w * 0.4 : x + w * 0.6, y + 40); c.lineTo(e ? x : x + w, y + 78); c.fill(); line(c, 1.5, e ? x + w - 4 : x + 4, y + 5, e ? x + w + 13 : x - 13, y + 11); line(c, 1.3, e ? x + w - 6 : x + 6, y + 9, e ? x + w + 9 : x - 9, y + 21); } else if (o.look === 'pier') { c.fillRect(x, y, w, h); c.fillRect(x - 5, y, w + 10, 8); c.fillRect(x - 7, y + h - 40, w + 14, 44); } else if (o.look === 'pole') { c.fillRect(x - 4, y + 1, w + 8, 7); for (let q = x + 26; q < x + w; q += 52) line(c, 1.8, q, y + 7, q + 3, y + 22 + r() * 14); line(c, 2.5, x + w * 0.4, y + 3, x + w * 0.4 + 9, y - 22); line(c, 1.8, x + w * 0.4 - 3, y - 14, x + w * 0.4 + 20, y - 20); } else if (o.look === 'roof') {
      c.fillRect(x + 4, y, w - 8, h + 10); c.fillRect(x, y, w, 7); if (r() > 0.5) c.fillRect(x + w * 0.25, y - 1, 3, 1);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const wx = x + w * (0.27 + i * 0.4) - 5, wy = y + 40 + j * 82; c.fillStyle = past ? `rgba(255,190,100,${r() > 0.35 ? 0.62 : 0.08})` : css(pal[4], 0.55); c.beginPath(); c.moveTo(wx, wy + 24); c.lineTo(wx, wy + 6); c.arc(wx + 6, wy + 6, 6, Math.PI, 0); c.lineTo(wx + 12, wy + 24); c.fill(); } c.fillStyle = inkS;
    } else if (o.look === 'tower') { // taş sıraları, silmeler, mazgallar; dış yüzünde durmuş bir saat
      c.fillRect(x, y, w, h); const sol = h < 900, dis = sol ? x - 10 : x + w; c.fillRect(dis, y + 14, 10, h - 14); c.fillRect(sol ? x - 16 : x - 2, y, w + 18, 9); for (let q = y + 130; q < y + h - 20; q += 150) c.fillRect(sol ? x - 14 : x, q, w + 14, 6);
      c.fillStyle = css(this.pl[3], 0.13); for (let q = y + 20, n = 0; q < y + h - 8; q += 15, n++) { c.fillRect(sol ? x - 10 : x, q, w + 10, 0.9); c.fillRect((sol ? x - 10 : x) + 6 + (n % 2) * 13, q, 0.9, 15); } for (let q = y + 210; q < y + h - 60; q += 150) { c.fillStyle = css(this.pl[3], 0.42); c.beginPath(); c.moveTo(dis + 3, q + 20); c.lineTo(dis + 3, q + 4); c.quadraticCurveTo(dis + 5.5, q - 1, dis + 8, q + 4); c.lineTo(dis + 8, q + 20); c.fill(); }
      if (sol) { const cx = x - 40, cy = y + 74; c.fillStyle = c.strokeStyle = inkS; line(c, 5, x, y + 36, cx - 4, y + 36); line(c, 3, x, y + 60, cx, y + 38); disc(c, cx, cy, 33); c.fillStyle = css(mix(this.pl[1], this.pl[3], 0.5)); disc(c, cx, cy, 28); c.strokeStyle = c.fillStyle = inkS; for (let q = 0; q < 12; q++) { const a = q * TAU / 12; line(c, q % 3 ? 1.2 : 2.4, cx + Math.sin(a) * 22, cy - Math.cos(a) * 22, cx + Math.sin(a) * 26, cy - Math.cos(a) * 26); } line(c, 2.6, cx, cy, cx - 9, cy - 11); line(c, 1.7, cx, cy, cx + 3, cy - 21); disc(c, cx, cy, 2.6); } } else if (o.look === 'ledge') { c.fillRect(x, y, w, h); const m = groundY(this.L.pts, x - 3) < y ? -1 : 1; c.beginPath(); if (m > 0) { c.moveTo(x + w, y + h); c.lineTo(x + w, y + h + 26); c.lineTo(x + w * 0.3, y + h); } else { c.moveTo(x, y + h); c.lineTo(x, y + h + 26); c.lineTo(x + w * 0.7, y + h); } c.fill(); } else c.fillRect(x, y, w, h);
    c.fillStyle = c.strokeStyle = inkS;
  }
  // Levhalar, kapılar, teraziler, bantlar, taşlar
  devices(c, x0, x1, t, ink, pal, T) {
    const s = this.s, past = t === 'past', [, fog, , sun] = pal, see = (o, w = o.w || 0) => o.x < x1 + 60 && o.x + w > x0 - 60;
    if (s.kap && see(s.kap, 320)) bantKefe(this, c, s.kap, pal, s.gates.find((g) => g.ids[0] === s.kap.id)?.k || 0);
    for (const q of s.scales) if (see(q.A, 230)) {
      terazi(this, c, q, pal); c.fillStyle = c.strokeStyle = ink;
    }
    if (s.kefe && see(s.kefe, 160)) kefe(this, c, s.kefe, pal);
    for (const g of s.gates) if (see(g)) {
      c.strokeStyle = c.fillStyle = ink; c.save(); c.beginPath(); c.rect(g.x - 4, g.y - 4, g.w + 8, g.full + 6); c.clip(); const kp = kapiYeri(g, T), yy = kp.y; c.translate(kp.dx, 0); const st = [0, 0, 1, 0, 2, 1, 0, 0, 2, 1][Math.max(0, this.L.chapters.filter((q) => q.x <= g.x).length - 1)]; kapiYuz(c, g, yy, st, pal, T); c.restore();
      carkCiz(c, g, ink, sun); g.ids.forEach((id, i) => { const on = s.signals[id] || s.flags[id], lx = g.x + g.w / 2 + (i - (g.ids.length - 1) / 2) * 15, ly = g.y - 26; if (on) lantern(c, lx, ly, 26, '255,206,120'); c.fillStyle = on ? '#ffe3a0' : css(fog, 0.28); disc(c, lx, ly, 3.4); c.fillStyle = ink; });
    }
    for (const o of this.L.plates) if (see(o)) {
      const on = s.signals[o.id], here = !o.t || (o.t === 'past') === past; c.save(); if (!here) { c.globalAlpha = 0.45; c.strokeStyle = css(sun, 0.7); c.setLineDash([3, 4]); c.lineWidth = 1; c.strokeRect(o.x, o.y - 3, o.w, 3); c.restore(); continue; }
      const by = o.y - 7 + 5.2 * (o.bs ?? (on ? 1 : 0)), is = o.isi ?? (on ? 1 : 0); levha(c, o, by, is, pal, sun); if (is > 0.02) { c.fillStyle = `rgba(255,217,138,${is})`; c.fillRect(o.x + 2, by - 0.2, o.w - 4, 1.4); lantern(c, o.x + o.w / 2, o.y - 3, o.w * 0.7 * is, '255,206,120'); }
      const nd = o.need > 1 ? o.need : 0; const wn = s.wt?.[o.id] || 0; for (let i = 0; i < nd; i++) { c.fillStyle = i < wn ? '#ffd98a' : css(sun, 0.42); if (i < wn) lantern(c, o.x + o.w / 2 + (i - (nd - 1) / 2) * 10, o.y + 9, 11, '255,206,120'); c.fillStyle = i < wn ? '#ffd98a' : css(sun, 0.42); disc(c, o.x + o.w / 2 + (i - (nd - 1) / 2) * 10, o.y + 9, 2.1); } c.restore();
    }
    nabizCiz(this, c); c.fillStyle = c.strokeStyle = ink;
  }
  // Yalancı zemin nefes tutunca kalkar, karınca yolundaki kabuk ise ancak basınca çöker. Düşüp ölenin üstüne zemin kapanmaz
  ortu(f, t) { const p = (this.s.dead && this.oP) || this.s.p; return (t !== 'past' || f.her) && !(f.kind === 'floor' && p.x > f.x0 - 5 && p.x < f.x1 + 5 && p.y > f.y + 2.5 && p.y < f.y + 260); }
  // Olmayan uçurum, olmayan zemin, çatlayan taş ve üstüne inen kaya
  trials(c, x0, x1, ink, pal, T, t) {
    const s = this.s, [, fog, inkc, sun] = pal, see = (a, b) => a < x1 + 40 && b > x0 - 40;
    for (const q of s.slabs) if (see(q.x - 60, q.x + q.w + 60)) { if (q.kok) this.kokler(c, q, ink, sun, T);
      const k = q.age / q.hold, sh = q.age && !q.gone ? Math.sin(T * 60) * k * 1.4 : 0; c.fillStyle = ink;
      if (!q.gone) { const sg = q.sg || 0, m = clamp(((q.sx ?? q.x + q.w / 2) - q.x) / q.w, 0.15, 0.85), eg = (u) => q.y + k * 1.5 + sg * (u < m ? 1 - ((m - u) / m) ** 2 : 1 - ((u - m) / (1 - m)) ** 2); c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(q.x + sh + q.w * i / 12, eg(i / 12)); for (let i = 12; i >= 0; i--) c.lineTo(q.x + sh + q.w * i / 12, eg(i / 12) + q.h + (i % 12 ? Math.sin(q.x * 0.7 + i * 2.3) * 2.6 + 1.6 : -2)); c.fill(); c.save(); c.clip(); c.translate(sh, sg); kapla(c, 'orme', q.x, q.y, q.w, q.h + 5, mix(inkc, sun, 0.6), 0.75, 24); c.restore(); c.fillStyle = ink; if (q.age) { const r = rng(q.x | 0); c.strokeStyle = css(sun, 0.25 + 0.5 * k); c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 5; i++) { let x = q.x + r() * q.w, y = q.y; c.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (r() - 0.5) * 14 * k; y += q.h / 3; c.lineTo(x, y); } } c.stroke(); } } else if (q.gone < 1.6) { const n = Math.max(2, Math.round(q.w / 22)), r = rng(q.x | 0); for (let i = 0; i < n; i++) { const t = q.gone, x = q.x + (i + 0.5) * (q.w / n), y = q.y + 490 * t * t * (0.8 + r() * 0.4); c.save(); c.translate(x, y + 6); c.rotate(t * (r() - 0.5) * 7); c.fillRect(-q.w / n / 2, -6, q.w / n - 2, 12); c.restore(); } }
    }
    for (const d of s.dooms) if (see(d.x0, d.x1)) { // kaya zaten defalarca inmiştir: izleri zeminde durur
      const w = d.x1 - d.x0, X = d.x1, Y = d.y + 15; kaya(this, c, d, pal, T); c.fillStyle = ink; c.lineCap = c.lineJoin = 'round'; // öteki ucu da yamaçtan gelen kökler tutar
      [[6, 190, 52, 6.2], [44, 156, 73, 4.6], [92, 124, 92, 3.4]].forEach(([o, u, h, kw], i) => { const at = dal(c, [[X - o - 26, Y - 1], [X - o, Y + 2], [X - o + 22, Y + 9 + i * 3], [lerp(X - o, X + u, 0.55), Y + h * 0.5 + 5 - i * 3], [X + u - 24, Y + h * 0.9], [X + u + 8, Y + h + 9]], kw, kw * 0.55, 1, i * 1.9 + 0.7, 0.2); for (let k = 0; k < 3; k++) { const b = at(0.3 + k * 0.17 + i * 0.03); dal(c, [b, [b[0] - 4, b[1] + 8], [b[0] - 1 + Math.sin(T * 1.1 + k + i) * 2, b[1] + 15 + k * 3]], 1.3, 0.35, 1, k, 0.1); } }); if (!d.on) { const r = rng(d.x0 | 0); c.strokeStyle = css(sun, 0.3); c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 16; i++) { const x = d.x0 + 20 + r() * (w - 40); c.moveTo(x, d.y + 1); c.lineTo(x + (r() - 0.5) * 24, d.y + 5 + r() * 9); } c.stroke(); }
    }
  }
  // Zemini altından tutan kökler: baştan beri oradadır. Taş çatlayınca gerilir, taşır, indirir
  kokler(c, q, ink, sun, T) {
    const y0 = q.y0 ?? q.y, L = q.x, S = q.x + q.w, y = q.y + q.h, t = q.in || 0, ge = clamp((q.y - y0) / 40, 0, 1), sal = Math.sin(T * 0.9) * (1 - ge) * 2, tit = t > 0.3 && t < 2.6 ? Math.sin(T * 47) * 0.7 * (1 - t / 2.8) : 0; c.save(); c.strokeStyle = c.fillStyle = ink; c.lineCap = c.lineJoin = 'round';
    const kok = (ax, ay, u, w, d, i) => { const bx = L + q.w * u, sark = (1 - ge) * (16 + i * 3), kv = 5 + (i % 3) * 5; c.fillStyle = ink; const P = [[ax - d * 8, ay - 5], [ax + d * 3, ay + 4], [lerp(ax, bx, 0.3) - d * kv * (1 - ge * 0.5), lerp(ay, y, 0.42) + sark * 0.6], [lerp(ax, bx, 0.66) + d * kv * 0.4, lerp(ay, y, 0.86) + sark + tit], [bx, y + 5 + sark * 0.8 + tit], [bx + d * 24, y + 2.4 + sark * 0.4], [bx + d * 50, y + 0.4 + sark * 0.2]], at = dal(c, P, w, 0.9, 1, i * 2.3, 0.2);
      c.strokeStyle = css(sun, 0.26); c.lineWidth = 0.8; c.beginPath(); for (let k = 2; k < 22; k++) { const a = at(k / 26); c[k > 2 ? 'lineTo' : 'moveTo'](a[0], a[1] - w * 0.55 * (1 - k / 30)); } c.stroke(); for (let k = 0; k < 5; k++) { const a = at(0.2 + k * 0.13), g2 = k % 2 ? 1 : -1; c.fillStyle = ink; dal(c, [a, [a[0] + g2 * 5, a[1] + 8], [a[0] + g2 * 3 + Math.sin(T * 1.1 + k + i) * 2.4, a[1] + 16 + (k * 7) % 11]], 1.4, 0.35, 1, k, 0.1); } };
    [[L - 3, y0 + 20, 0.2, 6.4, 1], [L - 3, y0 + 48, 0.42, 4.6, 1], [L - 3, y0 + 34, 0.62, 3.4, 1], [S + 8, y0 + 17, 0.82, 6, -1], [S + 40, y0 + 17, 0.55, 4.2, -1], [S + 74, y0 + 17, 0.32, 3.2, -1]].forEach(([a, b, u, w, d], i) => kok(a, b, u, w, d, i)); c.restore();
  }
  // Kuyu: ağaç, meyveler, zincir, iki fare; bugün aşağıda ağız, geçmişte kapı
  wellBack(c, x0, x1, t, ink, pal, T) {
    const k = this.L.well, s = this.s, w = s.well; if (k.x < x0 - 300 || k.x > x1 + 300) return; const [, fog, inkc, sun] = pal, past = t === 'past';
    const P9 = (ad, h, f) => { const ky = ad + t + (inkc[0] | 0) + (fog[0] >> 2) + (fog[2] >> 2) + (sun[1] >> 2); this.kuy ||= new Map(); let o = this.kuy.get(ky); if (!o) { if (this.kuy.size > 5) this.kuy.clear(); o = Object.assign(document.createElement('canvas'), { width: 400, height: h * 2 }); const x = o.getContext('2d'); x.scale(2, 2); x.translate(100 - k.x, 70 - k.y); f(x); this.kuy.set(ky, o); } c.drawImage(o, k.x - 100, k.y - 70, 200, h); };
    P9('ic', 360, (c) => {
    let g = c.createLinearGradient(0, k.y, 0, k.floor); g.addColorStop(0, css(mix(fog, inkc, 0.66))); g.addColorStop(1, css(mix(fog, inkc, past ? 0.3 : 0.95))); c.fillStyle = g; c.fillRect(k.x - 80, k.y - 9, 160, k.floor - k.y + 11); kapla(c, 'orme', k.x - 80, k.y - 9, 160, k.floor - k.y, mix(inkc, sun, 0.6), 0.34, 280); // örme taş kuyu, ağzında bilezik taşı
    c.fillStyle = css(mix(fog, inkc, 0.8)); for (let i = 0; i < 7; i++) c.fillRect(k.x - 81 + i * 23.2, k.y - 15 - (i * 37 % 3), 22, 11); c.fillStyle = css(sun, 0.16); for (let i = 0; i < 7; i++) c.fillRect(k.x - 81 + i * 23.2, k.y - 15 - (i * 37 % 3), 22, 0.9);
    });
    if (past) { // bahçeye açılan kapı
      lantern(c, k.x + 84, k.floor - 40, 190, '255,232,170'); c.fillStyle = c.strokeStyle = css(mix(fog, inkc, 0.55)); for (let i = 0; i < 4; i++) poplar(c, k.x + 130 + i * 74, k.floor, 96 + (i * 37) % 60, rng(i + 3)); c.save(); c.beginPath(); c.rect(k.x, k.floor - 120, 200, 120); c.clip(); c.fillStyle = c.strokeStyle = css(mix(fog, inkc, 0.72)); arches(c, k.x + 68, k.floor, 92, 96, 1); c.restore(); // kulenin altındaki kemer, yere oturur
    } else dipAgzi(this, c, pal, T);
    P9('agac', 180, (c) => {
    c.strokeStyle = c.fillStyle = ink; c.lineCap = 'round'; // duvardan çıkan ağaç ve meyveler
    { const D = [[[88, 52], [60, 36], [30, 24], [2, 15], [-14, 6]], [[46, 30], [34, 12], [36, -14], [46, -40]], [[14, 20], [-8, 4], [-28, -2], [-52, -10]], [[4, 15], [-8, 12], [-18, 22], [-24, 34]], [[36, -2], [22, -10], [14, -24]]].map((P) => P.map(([x, y]) => [k.x + x, k.y + y])), W = [9, 4.4, 4, 2.6, 2.6]; D.forEach((P, i) => dal(c, P, W[i], 0.8, 1, i * 2, 0.12)); c.fillStyle = css(mix(inkc, [74, 92, 48], 0.6)); for (let i = 0; i < 34; i++) { const P = D[1 + i % 4], a = P[1 + i % (P.length - 1)], u = i * 2.4, x = a[0] + Math.cos(u) * (5 + i % 7), y = a[1] + Math.sin(u) * (4 + i % 5); c.beginPath(); c.ellipse(x, y, 5, 1.8, u + 0, 0, TAU); c.fill(); } c.fillStyle = ink; }
    for (const [x, y] of [[-48, 3], [-22, 40], [46, -28], [14, -12], [58, 50], [-30, 8]]) { c.strokeStyle = ink; line(c, 1, k.x + x, k.y + y - 9, k.x + x, k.y + y); this.meyve(c, k.x + x, k.y + y + 3.6, 0, x); }
    });
    c.fillStyle = c.strokeStyle = ink; if (w.st < 2) { const n = Math.round((k.grab - k.y - 16) / 7); const yen = w.st === 1 ? clamp(w.t / k.time, 0, 1) : 0; for (let i = 0; i <= n; i++) { c.lineWidth = i < 2 ? 1.8 - 1.4 * yen : 1.6; c.beginPath(); c.ellipse(k.x + Math.sin(T * 1.4) * i * 0.18, k.y + 18 + i * 7, i % 2 ? 1.1 : 2.4, 4, 0, 0, TAU); c.stroke(); } }
    fareler(this, c, pal, T);
  }
  // Ölüm anı: tehlike kızı gerçekten yakalar. Beden pinlerle ona bağlanır, gerisi fiziktir.
  deathScene(dt, T) {
    const s = this.s, p = s.p, G = this.girl, u = s.dead; if (!u) { this.ks = null; return; }
    if (!this.ks) { this.ks = { x: p.x, y: p.y, f: Math.sign(G.face || 1), fired: 0 }; const k = this.ks; if (s.cause === 'fish') { k.dir = 1; k.wy = k.sy = this.L.chase.y; k.sx = s.fish.x; } if (s.cause === 'beast') { const h = s.hunter; k.hunt = !!h && p.x > h.x0 - 80 && p.x < h.x1 + 80 && Math.abs(p.y - h.y) < 80; k.lamp = !s.well.on && !k.hunt; k.d = k.hunt ? h.f : 1; k.gy = k.hunt ? h.y : this.L.well.y; } }
    const k = this.ks, at = (t, f) => { if (u > t && k.fired < t) { k.fired = t; f(); } }, mv = (o, x, y, a = 1) => { o.x = lerp(o.x, x, a); o.y = lerp(o.y, y, a); };
    if (!G.rd && G.q && s.cause === 'drown' && u > 1.15) G.ragdoll(s, 0, 10); if (!G.rd && G.q && s.cause === 'vex' && u > 1.7) G.ragdoll(s, 30, 0);
    if (s.cause === 'fish') { // sıçrar, kapar, çırpar, dibe çeker
      const a = ease3(clamp(u / 0.2, 0, 1)), d = Math.max(0, u - 0.52), th = u > 0.2 && u < 1.5 ? Math.sin(u * 30) * 7 * (1 - u / 1.6) : 0; k.mx = lerp(k.sx + k.dir * 40, k.x, a) + k.dir * d * 46 + th; k.my = lerp(k.sy, k.y - 16, a) - Math.sin(clamp((u - 0.12) / 0.5, 0, 1) * Math.PI) * 26 + d ** 1.5 * 150; k.jaw = u < 0.2 ? 0.4 + a * 1.1 : Math.max(0.18, 0.5 - (u - 0.2) * 3); k.rot = u < 0.5 ? -0.5 * a : lerp(-0.5, 0.75, clamp((u - 0.5) / 0.5, 0, 1));
      if (u > 0.17) { G.nofloor = true; G.pin = (P) => { mv(P[2], k.mx, k.my, 0.9); mv(P[1], k.mx - k.dir * 5, k.my - 6, 0.5); }; }
      at(0.14, () => { this.burst('drop', k.x, k.wy, 46, { v: 300, w: 80, r: 2.6 }); this.poke(k.x, 420, 6); this.shake = 9; this.onHit?.('bite'); }); at(0.72, () => { this.burst('drop', k.mx, k.wy, 40, { v: 230, w: 90, r: 2.4 }); this.poke(k.mx, 520, 7); this.shake = 6; this.onHit?.('dive'); }); if (u > 0.9 && u < 2.2 && Math.random() < dt * 30) this.burst('bubble', k.mx + (Math.random() - 0.5) * 50, k.wy + 40, 1, { v: 10, r: 1.8, life: 1.6, w: 30 });
    } else if (s.cause === 'beast' && !k.lamp) { // çarpar, yere serer, gövdesinden kavrar, silkeler, ağzında götürür
      const d = k.d, h = k.hunt ? s.hunter : null, hv = h ? h.hv : this.kov, P = G.rd; if (hv && P) {
        const e = (this.eks ||= { h, kov: !h, x: h ? h.vx9 ?? h.x : s.well.x, vx: Math.max(150, Math.abs(h ? h.v : 190)) * d, sic: h ? h.sic || 0 : 0.9, sar: 0, bas: 0, cene: 0.9, cok: 0 }), S = hv.ol, tx = lerp(P[1].x, P[2].x, 0.42), ty = lerp(P[1].y, P[2].y, 0.42);
        const m = hv.agiz(e.x, k.gy, d, S), lim = h ? [h.x0 - 30, h.x1 + 30] : [-1e9, this.L.well.x - 92];
        if (u < 0.6) { // gövdesinin ağırlığıyla bindirir, birlikte kayarlar
          e.sic = Math.max(0, e.sic - dt * 4.6); e.egik = ease3(clamp((u - 0.1) / 0.3, 0, 1)); e.bas = lerp(0.3, 1.35, ease3(clamp((u - 0.06) / 0.34, 0, 1))); e.cene = u < 0.4 ? 0.95 : lerp(0.95, 0.26, clamp((u - 0.4) / 0.1, 0, 1)); const want = clamp((tx - (m[0] - e.x) - e.x) * 9, -260, 260); e.vx = lerp(e.vx, u < 0.12 ? e.vx : want, 1 - Math.exp(-dt * 12)); e.v = undefined;
        } else if (u < 1.5) { e.vx = lerp(e.vx, 0, 1 - Math.exp(-dt * 10)); const q = ease3(clamp((u - 0.6) / 0.42, 0, 1)), z = clamp((u - 0.78) / 0.1, 0, 1) * clamp((1.45 - u) / 0.3, 0, 1); e.egik = 1 - q; e.bas = lerp(1.35, 0.62, q) + Math.sin((u - 0.78) * 25) * 0.32 * z; e.sar = Math.sin((u - 0.78) * 25 - 0.8) * 0.3 * z; e.cene = 0.24; }
        else { const q = ease3(clamp((u - 1.5) / 0.5, 0, 1)); e.vx = lerp(e.vx, 58 * d, 1 - Math.exp(-dt * 4)); e.bas = lerp(0.62, 0.8, q); e.sar = 0; e.egik = 0; }
        e.x = clamp(e.x + e.vx * dt, ...lim); if (h) { const b = bosluk(s, e.x, k.gy, d, 54); if (b < 54) e.x -= (54 - b) * d * Math.min(1, dt * 12); }
        if (u > 0.44) { k.gr ??= 0; k.gr = Math.min(1, k.gr + dt * 9); k.ag = m; G.nofloor = true; G.pin = (P) => { for (const o of P) if (o.y > k.gy - 2) { o.y = k.gy - 2; o.px = lerp(o.px, o.x, 0.2); } const X = lerp(P[1].x, P[2].x, 0.42), Y = lerp(P[1].y, P[2].y, 0.42), M = k.ag, a = k.gr * 0.85, dx = (M[0] - X) * a, dy = (M[1] - Y) * a; for (const i of [1, 2]) { P[i].x += dx; P[i].y += dy; } }; }
        at(0.03, () => { this.shake = 11; for (const [i, o] of P.entries()) { const t = i < 2 ? 1 : i < 7 ? 0.85 : 0.35; o.px = o.x - d * 255 * t / 120; o.py = o.y + (i < 7 ? 40 : -30) / 120; } this.burst('dust', k.x, k.y, 14, { v: 90, w: 30, r: 3, spread: 3 }); this.onHit?.('maul'); });
        at(0.45, () => { this.shake = 7; this.burst('dust', tx, k.y, 16, { v: 80, w: 46, r: 3, spread: 3 }); this.onHit?.('bite'); }); at(0.95, () => { this.shake = 5; this.onHit?.('shake'); }); if (u > 1.7 && Math.random() < dt * 14) this.burst('dust', P[8].x, k.y, 1, { v: 18, r: 2, w: 8 });
      }
    } else if (s.cause === 'beast') { // gölge büyür, kız geri kaçarken düşer, feneri elinden yuvarlanır ve söner
      at(0.03, () => { this.shake = 6; if (G.rd) G.rd.forEach((o, i) => { o.px = o.x + k.f * (i < 7 ? 150 : 40) / 120; o.py = o.y + 60 / 120; }); this.onHit?.('grab'); }); this.sonuk = clamp(u / 1.1, 0, 1);
    } else if (s.cause === 'spike') { // gövde gerçek kazığa oturur, ağırlığıyla aşağı kayar, kollar bacaklar boşa sarkar
      const z = this.L.spikes.find((q) => k.x > q.x0 - 8 && k.x < q.x1 + 8), P = G.rd; if (z && P) {
        // Gövde en yakın kazığın ucuna iner; uç girer, sırttan çıkar. Hız gövdede erir, kazık esner, kollar bacaklar boşta sallanır
        const Z = (k.sq ||= (() => { const mx = (P[1].x + P[2].x) / 2 + s.p.vx * 0.04; return kaziklar(z).reduce((m, o) => (Math.abs(o.x + o.b0 - mx) < Math.abs(m.x + m.b0 - mx) ? o : m)); })()); const F0 = 0.52;
        G.nofloor = false; G.pin = (P, H, n) => {
          const A = P[1], B = P[2], ux = Z.x + Z.b, uy = z.y - Z.h, mx = lerp(A.x, B.x, F0), my = lerp(A.y, B.y, F0);
          if (k.d === undefined) { const g = (ux - mx) * 0.16; A.x += g; B.x += g; const yt = (A.y - B.y) * 0.09; A.y -= yt; B.y += yt; // düşerken ucun üstüne ve yataya gelir
            if (my >= uy - 2) { k.d = clamp(my - uy, 0, 7); k.v = clamp((my - lerp(A.py, B.py, F0)) / H, 160, 460); k.max = Math.min(Z.h * 0.46, 30); k.ev = (s.p.vx >= 0 ? 1 : -1) * 34; this.shake = 9; this.onHit?.('bite2'); this.burst('chip', ux, uy + 5, 6, { v: 70, w: 6, r: 0.9 }); this.burst('dust', ux, uy + 6, 5, { v: 30, w: 10, r: 1.4 }); for (const i of [0, 3, 4, 5, 6, 7, 8, 9, 10]) P[i].py -= 1.1; } return; }
          if (n === 0) { const kal = k.max - k.d; k.v = Math.max(0, k.v * Math.exp(-H * 15) - 0); k.d = Math.min(k.max, k.d + Math.max(k.v, 1.4) * H); k.ev += (-(Z.b - Z.b0) * 520 - k.ev * 5.5) * H; Z.b = clamp(Z.b + k.ev * H, Z.b0 - 7, Z.b0 + 7); if (kal < 1 && !k.otur) k.otur = 1; }
          const u = k.d / Z.h, X = lerp(ux, Z.x, u), Y = uy + k.d, dx = (X - mx) * 0.9, dy = (Y - my) * 0.9; A.x += dx; A.y += dy; B.x += dx; B.y += dy; // iki uç birlikte: beden kazıktan kurtulamaz, yalnız üstünde sarkar
          { const yt = (A.y - B.y) * 0.012; A.y -= yt; B.y += yt; } if (n === 7) for (const i of [1, 2]) { P[i].px = lerp(P[i].px, P[i].x, 0.55); P[i].py = lerp(P[i].py, P[i].y, 0.55); }
        };
      }
    } else if (s.cause === 'trap') { // çeneler bileği tutar, beden hızıyla devrilir
      G.pin = (P) => { P[8].x = k.x; P[8].y = k.y - 5; P[8].px = P[8].x; P[8].py = P[8].y; }; at(0.02, () => { this.shake = 7; this.onHit?.('bite2'); }); } else if (s.cause === 'crush' || s.cause === 'press') {
      if (!k.ez) { k.ez = ezKur(this, k); ezPin(this, k.ez); this.shake = 4; } } else if (s.cause === 'maw') { G.nofloor = true; G.pin = (P) => { mv(P[2], this.L.well.x, this.L.well.floor - 22 - Math.sin(Math.min(1, u * 1.5) * Math.PI) * 10, 0.5); }; at(0.05, () => { this.shake = 9; this.onHit?.('bite'); }); } else if (s.cause === 'shade') { // kendi gölgesine gömülür: ayağının altındaki kararır, içinden çıkan eller tutar, aşağı çeker
      k.gy ??= Math.min(s.floorUnder(k.x, k.y - 4), k.y + 60); const gy = k.gy, P = G.rd; k.hav = ease3(clamp((u - 0.05) / 0.5, 0, 1)) * (1 - ease3(clamp((u - 2.35) / 0.5, 0, 1))); k.bat = u < 0.75 ? 0 : (u - 0.75) ** 1.35 * 34; if (!P && G.q && u > 0.12) G.ragdoll(s, -k.f * 10, 0);
      if (P) { G.nofloor = true; const top = Math.max(0, 1 - ease3(clamp((u - 0.5) / 0.7, 0, 1))); G.pin = (P, H, n) => { // önce ayakta tutulur ve geriye bükülür, sonra batar; bir el en son kalır
            const b = k.bat, sal = Math.sin(u * 23) * 2.2 * clamp(1.6 - u, 0, 1), X = k.x + sal, tut = (i, x, y, a) => { const o = P[i]; o.x += (x - o.x) * a; o.y += (y - o.y) * a; if (n === 7) { o.px = lerp(o.px, o.x, 0.3); o.py = lerp(o.py, o.y, 0.3); } };
            tut(8, X - 3, gy - 1.5 + b, 0.5); tut(10, X + 3, gy - 1.5 + b, 0.5); tut(2, X, gy - 15 + b, 0.35); tut(1, X - k.f * (3 + 4 * (1 - top)), gy - 25 + b * 0.94 + (1 - top) * 2, 0.24); if (u < 2.05) tut(4, X + k.f * (9 + Math.sin(u * 9) * 2), Math.min(gy - 8 - 9 * Math.max(0, 1.5 - u), gy - 25 + b), 0.3); }; }
      at(0.06, () => { this.shake = 5; this.onHit?.('grab'); }); at(0.78, () => { this.shake = 3; }); if (u < 2.3 && Math.random() < dt * 30) this.burst('smoke', k.x + (Math.random() - 0.5) * 50, gy - 1, 1, { v: 16, r: 1.8, life: 1, w: 10 });
    } else if (s.cause === 'drown' && Math.random() < dt * (u < 1.2 ? 26 : 7)) this.burst('bubble', p.x, p.y - 28, 1, { v: 26, life: 1.7, w: 9, r: 1.8 });
  }
  // Kendi fenerin yakından tutunca duvara dev gölgeler düşürür. Fener bırakılınca gölgelerin sahibi görünür: deve, at, koyun
  lampFront(c, x0, x1, ink, pal, T) { const s = this.s; if (s.L.lamp.x1 > x0 && s.L.lamp.x < x1) yerFener(c, s, T, ink); if (s.lamp !== 1 || !this.girl.q || s.dead) return; const h = this.girl.toWorld(s.p, this.girl.q.h2[0] + 1, this.girl.q.h2[1] + 1); fenerSalla(this, c, h[0], h[1], T); }
  lampDark(c, x0, x1, T) {
    const m = this.L.lamp, s = this.s, tgt = s.p.x > m.x - 40 && s.p.x < m.x1 + 60 ? (s.lamp === 1 ? 1 : s.lamp === 2 ? 1 - s.lampT : 0.35) : 0; this.ld2 = lerp(this.ld2 || 0, tgt, 0.06); const a = this.ld2; if (s.lampT > 0 && s.p.x < m.x1 + 500) { const q = s.lampT * clamp((m.x1 + 500 - s.p.x) / 400, 0, 1), h = c.createLinearGradient(0, m.y - 340, 0, m.y + 60); h.addColorStop(0, `rgba(255,196,120,${0.12 * q})`); h.addColorStop(1, `rgba(255,214,150,${0.42 * q})`); c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = h; c.fillRect(x0 - 200, m.y - 900, x1 - x0 + 400, 1400); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3; c.fillRect(x0 - 200, m.y - 900, x1 - x0 + 400, 900); c.restore(); } if (a < 0.01) return;
    const r = s.lamp === 2 ? 40 : (118 + Math.sin(T * 7) * 3) * (s.dead && s.cause === 'beast' ? 1 - 0.93 * (this.sonuk || 0) : 1), g = c.createRadialGradient(s.p.x, s.p.y - 20, r * 0.3, s.p.x, s.p.y - 20, r); g.addColorStop(0, 'rgba(1,2,3,0)'); g.addColorStop(1, `rgba(1,2,3,${0.965 * a})`); c.fillStyle = g; c.fillRect(x0 - 200, s.p.y - 900, x1 - x0 + 400, 1800);
    if (s.lamp !== 2) lambaGoz(this, c, a, T);
  }
  // Gece: önce her şey söner. Eğilince ışık bir yerden gelmez, her şeyin içinden çıkar
  gece(c, x0, x1, T) {
    const G = this.L.gece, s = this.s, p = s.p; if (x1 < G.x0 - 500 || x0 > G.x1 + 1400 || s.finale) return; const n = s.nur, on = s.sabah ? 0 : clamp((p.x - G.x0 + 240) / 280, 0, 1) * clamp((G.x1 - p.x) / 200, 0, 1);
    const du = Math.min(0.1, Math.max(0, T - (this.gT ?? T))); this.gT = T; this.gd = lerp(this.gd || 0, on, 1 - Math.exp(-du * 3)); const D = this.gd * (0.9 - 0.6 * n); this.gr = lerp(this.gr || 0, n, 1 - Math.exp(-du * 4.5));
    // kızın çevresi hep seçilir; durdukça görünen yer genişler
    if (D > 0.004) { const r = 150 + 420 * n, g = c.createRadialGradient(p.x, p.y - 22, 8, p.x, p.y - 22, r); g.addColorStop(0, `rgba(8,13,27,${D * 0.12})`); g.addColorStop(0.3, `rgba(8,13,27,${D * 0.3})`); g.addColorStop(0.62, `rgba(8,13,27,${D * 0.74})`); g.addColorStop(1, `rgba(8,13,27,${D})`); c.fillStyle = g; c.fillRect(x0 - 300, p.y - 1100, x1 - x0 + 600, 2200); }
    c.save(); c.globalCompositeOperation = 'lighter';
    G.sonen.forEach((q, i) => { this.sk ||= [1, 1, 1]; const lit = !s.said.has('s' + i) && !s.sabah; this.sk[i] = clamp(this.sk[i] + (lit ? 1.2 : -2) * du, 0, 1); const a = this.sk[i] * Math.min(1, this.gd * 1.4); if (a < 0.01) return; const f = 1 + 0.06 * Math.sin(T * 2.1 + i); c.globalAlpha = a;
c.globalAlpha = Math.min(1, this.gd * 1.4) * Math.min(1, a * 3); const kiz = lit ? 0 : 1 - a, in9 = (1 - ease3(this.sk[i])) * [16, 44, 76][q.k], yy = groundY(this.L.pts, q.x + (q.k === 2 ? 0 : 74)) + 1; c.globalCompositeOperation = 'source-over'; const ga = c.globalAlpha, y9 = q.y + in9, bat = 1 - clamp(in9 / [16, 44, 76][q.k], 0, 1);
      if (q.k === 0) { yildizCiz(c, q.x, y9, 8, bat, T, kiz); c.globalCompositeOperation = 'lighter'; return; }
      // hale yumuşakça söner, yalnız cismin kendisi ufka girer
      c.globalAlpha = ga * bat * (q.k === 1 ? 1 : 0.6); if (q.k === 1) { lantern(c, q.x, y9, 84, '168,196,214'); lantern(c, q.x, y9, 36, '214,230,238'); } else { lantern(c, q.x, y9, 130, '255,130,60'); lantern(c, q.x, y9, 62, '255,150,80'); } c.globalAlpha = ga;
      c.save(); if (in9 > 0.5) { c.beginPath(); c.rect(q.x - 400, yy - 900, 800, 900); c.clip(); } if (q.k === 1) ayCiz(c, q.x, y9, 19, 1, kiz * 0.8, 1, 0); else gunesCiz(c, q.x, y9, 36, 1, 0.25 + 0.75 * kiz, 1, 0); c.restore(); c.globalCompositeOperation = 'lighter'; });
    const k = this.gr; if (k > 0.01) { const R = 60 + 560 * k, a0 = Math.max(x0 - 20, p.x - R), a1 = Math.min(x1 + 20, p.x + R); c.lineCap = 'round';
      for (let i = Math.ceil(a0 / 4.6); i * 4.6 < a1; i++) { const h = Math.abs(Math.sin(i * 91.7) * 4375.5) % 1, h2 = Math.abs(Math.sin(i * 37.3) * 9241.3) % 1, x = i * 4.6 + h * 3, y = groundY(this.L.pts, x); if (y > G.y + 120 || Math.abs(groundY(this.L.pts, x + 3) - y) > 20 || Math.abs(groundY(this.L.pts, x - 3) - y) > 20) continue; const d = Math.abs(x - p.x) / R, a = k * (1 - d) ** 0.7 * (0.35 + 0.65 * Math.sin(T * 1.3 + h * 6.3) ** 2), H = (3 + h2 * 9) * (0.4 + 0.6 * k), sw = Math.sin(T * 0.9 + x * 0.02) * 2.2; if (a < 0.02) continue;
        c.strokeStyle = `rgba(${226 + h * 29 | 0},${232 + h2 * 16 | 0},${196 + h * 34 | 0},${a * 0.95})`; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y + 1); c.quadraticCurveTo(x, y - H * 0.6, x + sw, y - H); c.stroke(); if (h > 0.62) { c.fillStyle = `rgba(255,250,226,${a})`; disc(c, x + sw, y - H, 0.9 + h2 * 0.7); } if (h2 > 0.9) { const up = (T * 9 + h * 200) % 90; c.fillStyle = `rgba(255,246,214,${a * (1 - up / 90) * 0.8})`; disc(c, x + Math.sin(T + h * 9) * 6, y - up, 1); } }
      // kenarlar: düşülecek yer de görünür
      for (const w of s.walls) if (w.x > a0 && w.x < a1 && w.x > G.x0 && w.x < G.x1) { const a = k * (1 - Math.abs(w.x - p.x) / R) * 0.5, g = c.createLinearGradient(0, w.top, 0, w.top + 90); g.addColorStop(0, `rgba(250,244,214,${a})`); g.addColorStop(1, 'rgba(250,244,214,0)'); c.strokeStyle = g; c.lineWidth = 1.3; c.beginPath(); c.moveTo(w.x, w.top); c.lineTo(w.x, w.top + 90); c.stroke(); }
      // eğilene görünen geçit: ışıktan teller
      const b = this.L.solids.find((o) => o.nur), e = clamp((n - 0.12) / 0.4, 0, 1); if (e > 0) for (let i = 0; i <= 75; i++) { const x = b.x + i * 4, fl = n < 0.45 && !s.sabah ? 0.5 + 0.5 * Math.sin(T * 30 + i) : 1, a = e * fl * (0.55 + 0.45 * Math.sin(T * 2 + i * 0.7) ** 2) * (1 - clamp((Math.abs(x - p.x) - R * 0.7) / 200, 0, 1)); c.strokeStyle = `rgba(255,246,216,${a * 0.75})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, b.y); c.lineTo(x + Math.sin(T + i) * 2, b.y + 10 + 14 * Math.abs(Math.sin(i * 1.7 + T * 0.6))); c.stroke(); c.fillStyle = `rgba(255,252,236,${a})`; c.fillRect(x, b.y - 0.6, 4.2, 1.6); }
    }
    if (this.gd > 0.01) { c.globalAlpha = this.gd * (0.6 + 0.04 * k); lantern(c, p.x, p.y - 22, 84 + 70 * k, '150,172,206'); c.globalAlpha = this.gd * 0.55; const g = c.createLinearGradient(p.x - 130, 0, p.x + 130, 0); g.addColorStop(0, 'rgba(190,206,232,0)'); g.addColorStop(0.5, 'rgba(190,206,232,1)'); g.addColorStop(1, 'rgba(190,206,232,0)'); c.strokeStyle = g; c.lineWidth = 1.5; c.beginPath(); let o = null; for (let x = p.x - 130; x <= p.x + 130; x += 2) { const y = groundY(this.L.pts, x); c[o === null || Math.abs(y - o) > 14 ? 'moveTo' : 'lineTo'](x, y); o = y; } c.stroke(); c.globalAlpha = 1; } // bastığı yer ve ardındaki sis: ne kadar karanlık olursa olsun önce kız okunur
    c.restore();
  }
  whisper(text, d = 4.2) { this.hs = { text, d, t: this.T }; }
  hiss(c, s, T, sun) { // titreyen harfler: kızın kendi sesi hep aşağıda ve durgundur
    const h = this.hs; if (!h) return; const k = T - h.t; if (k > h.d) { this.hs = null; return; } const a = clamp(k * 3, 0, 1) * clamp((h.d - k) * 1.2, 0, 1), px = s.belly ? 0 : -s.p.face * 26;
    c.save(); c.font = '600 19px "Alumni Sans",sans-serif'; c.textAlign = 'left'; const adv = (q) => (q === ' ' ? 7 : c.measureText(q).width + 1.3), w = [...h.text].reduce((n, q) => n + adv(q), 0); let x = s.p.x + px - w / 2; const y = s.p.y - 62 - (s.yk?.st === 'sirt' ? 42 : 0) - Math.min(k, 4) * 3; // sırttaki yükün üstünde
    for (let i = 0; i < h.text.length; i++) { const ch = h.text[i], j = i * 1.9; c.globalAlpha = a * clamp(k * 9 - i * 0.28, 0, 1); const X = x + Math.sin(T * 9 + j) * 0.3, Y = y + Math.sin(T * 6 + j * 1.3) * 0.8; c.save(); c.translate(X, Y); c.transform(1, 0, -0.22, 1, 0, 0); c.lineWidth = 2.6; c.lineJoin = 'round'; c.strokeStyle = 'rgba(3,5,5,.7)'; c.strokeText(ch, 0, 0); c.fillStyle = css(mix(sun, [255, 255, 255], 0.35)); c.fillText(ch, 0, 0); c.restore(); x += adv(ch); } c.restore();
  }
  belts(c, x0, x1, t, ink, pal, T) {
    const past = t === 'past', sun = pal[3], see = (o) => o.x < x1 + 60 && o.x + o.w > x0 - 60;
    for (const b of this.L.belts) if (see(b)) { const on = !b.t || (b.t === 'past') === past, m = on ? ((this.s.time * b.v) % 26 + 26) % 26 : 0; bant(c, b, m, on ? this.s.time * b.v * 0.12 : 0, pal, x0, x1); }
  }
  gems(c, x0, x1, ink, T) {
    const s = this.s;
    for (const q of s.stones) if (!q.held && q.x > x0 && q.x < x1) q.ek ? this.ekmek(c, q.x, q.y - 5 - this.sicra(q.x, q.y), T) : this.rock(c, q.x, q.y - 5.4 - this.sicra(q.x, q.y), (q.rot || 0) + (q.x % 3) * 0.12, T);
    c.fillStyle = c.strokeStyle = ink;
  }
  meyve(c, x, y, T, sd) { // nar: kızıl, çiçek taçlı, kendi ışığı azıcık
    lantern(c, x, y, 17 + Math.sin(T * 2.3 + sd) * 2, '255,150,90'); const g = c.createRadialGradient(x - 1.8, y - 2, 0.4, x, y, 6); g.addColorStop(0, '#ffc78a'); g.addColorStop(0.4, '#c8452f'); g.addColorStop(1, '#5c1418'); c.fillStyle = g; disc(c, x, y, 5.2, 5); c.fillStyle = '#7c1f1c'; c.beginPath(); c.moveTo(x - 1.6, y + 4.4); c.lineTo(x - 2.4, y + 7.6); c.lineTo(x, y + 6); c.lineTo(x + 2.4, y + 7.6); c.lineTo(x + 1.6, y + 4.4); c.fill();
  }
  // Taş: ağır, köşeli, içinden ışık sızan bir kaya parçası
  ekmek(c, x, y, T) { ekmekCiz(c, x, y + 4.8, 1, T); }
  rock(c, x, y, rot, T) {
    const f = 0.5 + 0.5 * Math.sin(T * 1.7 + x * 0.01); lantern(c, x, y, 21 + f * 3, '255,196,96'); c.save(); c.translate(x, y); c.rotate(rot);
    const P = [[-7.6, 3.6], [-7.2, -1], [-4.6, -4.8], [-0.6, -6.4], [3.8, -5], [7, -1.2], [7.4, 3], [4.4, 5.4], [-4.8, 5.5]], Y = (q) => { c.beginPath(); q.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b)); c.closePath(); }; // yontulmamış kaya: ışık alan, gölgede kalan ve alt yüz ayrı
    const g = c.createLinearGradient(-3, -6, 4, 6); g.addColorStop(0, '#75603f'); g.addColorStop(0.5, '#3a2d1c'); g.addColorStop(1, '#120c07'); c.fillStyle = g; Y(P); c.fill(); c.fillStyle = 'rgba(255,226,170,.2)'; Y([[-7.2, -1], [-4.6, -4.8], [-0.6, -6.4], [1, -2.6], [-3.4, 0.4]]); c.fill(); c.fillStyle = 'rgba(255,226,170,.08)'; Y([[-0.6, -6.4], [3.8, -5], [7, -1.2], [1, -2.6]]); c.fill(); c.fillStyle = 'rgba(0,0,0,.34)'; Y([[1, -2.6], [7, -1.2], [7.4, 3], [4.4, 5.4], [1.6, 2]]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-3.4, 0.4); c.lineTo(-4.8, 5.5); c.moveTo(-3.4, 0.4); c.lineTo(1.6, 2); c.stroke();
    c.lineCap = 'round'; for (const [q, w] of [[[[-7, 1.6], [-5, 1], [-3.6, 2.2], [-1.4, 1.2], [0.4, 2.8], [2.4, 2.2]], 1], [[[-3.6, 2.2], [-3, 4], [-3.6, 5.3]], 0.6], [[[2.6, -5.2], [2, -3.4], [3.4, -2.2], [3, -0.6], [4.8, 0.6]], 0.7]]) { c.strokeStyle = `rgba(255,190,90,${0.5 + 0.4 * f})`; c.lineWidth = w; c.beginPath(); q.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b)); c.stroke(); c.strokeStyle = `rgba(255,240,196,${0.4 + 0.4 * f})`; c.lineWidth = w * 0.35; c.stroke(); } c.restore();
  }
  strings(c, s, T, sun) { // alışkanlık: yukarıdan oynatılan ipler
    const G = this.girl, q = G.q; if (!q || s.dead) return; const L = Math.sin(q.lean), dir = s.past ? -1 : 1, pts = [[L * 13, q.hip - 17], [q.h1[0], q.h1[1]], [q.h2[0], q.h2[1]], [q.f1[0], q.f1[1] - 8], [q.f2[0], q.f2[1] - 8]];
    c.lineWidth = 0.7; pts.forEach(([x, y], i) => { const w = G.toWorld(s.p, x, y); c.strokeStyle = css(sun, 0.5); c.beginPath(); c.moveTo(w[0], w[1]); c.quadraticCurveTo(w[0] + dir * 14 + Math.sin(T * 3 + i) * 3, w[1] - 130, s.p.x + dir * 46 + (i - 2) * 13, s.p.y - 400); c.stroke(); });
  }
  crate(c, q, ink, hi, t) {
    if (q.trap) { // dişli kapan ve zinciri
      const k = (q.jaw = lerp(q.jaw ?? 1, q.open ? 1 : 0, q.open ? 0.12 : 0.6)); this.kapanCiz(c, q.x + q.w / 2, q.y + q.h, k, ink, t); return;
    }
    if (q.hung) { c.strokeStyle = ink; const sw = q.creak ? Math.sin(this.T * 34) * 1.6 : Math.sin(this.T * 0.9) * 1; line(c, 1.8, q.x + 5, q.y, q.x + q.w / 2 + sw, q.y - 30, q.x + q.w - 5, q.y); line(c, 2, q.x + q.w / 2 + sw, q.y - 30, q.x + q.w / 2, q.y - 72); }
    if (q.mem) { const o = this.s.past ? q.N : q.P, pale = css([238, 234, 220], 0.8); if (Math.abs(o.x - q.x) > 3) { c.save(); c.setLineDash([4, 4]); c.strokeStyle = css([238, 234, 220], 0.75 + 0.14 * Math.sin(this.T * 2)); c.lineWidth = 1.2; c.strokeRect(o.x + 1, o.y + 1, q.w - 2, q.h - 2); c.restore(); } hi = pale; }
    const ac = q.ac || 0, sn = Math.sin(ac) ** 2, W = q.w, H = q.h, dw = lerp(W, H, sn), dh = lerp(H, W, sn), yk = q.inw || q.hung ? 0 : (Math.abs(Math.sin(ac)) * dw + Math.abs(Math.cos(ac)) * dh) / 2 - H / 2, ez = q.ez ? 1 - 0.07 * q.ez * (0.6 + 0.4 * Math.sin(this.T * 60)) : 1; c.save(); c.translate(q.x + W / 2, q.y + H / 2 - yk); c.translate(0, (q.bt || 0) + H * (1 - ez) * 0.5); c.rotate(ac); c.scale(1 + (1 - ez) * 0.6, ez); q = { ...q, w: dw, h: dh };
    if (q.grip) { c.strokeStyle = ink; c.lineWidth = 1.7; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * (q.w / 2 + 0.5), 0.5, 4.2, d > 0 ? -1.4 : Math.PI - 1.4, d > 0 ? 1.4 : Math.PI + 1.4); c.stroke(); } }
    const dk = sandikDoku(W, H, this.pl[2], q.mem ? [238, 234, 220] : mix(this.pl[1], [255, 244, 226], 0.2)); c.fillStyle = ink; c.fillRect(-q.w / 2, -q.h / 2, q.w, q.h + 1); c.imageSmoothingEnabled = true; c.drawImage(dk, -q.w / 2, -q.h / 2, q.w, q.h); if (q.mem) { c.strokeStyle = hi; c.lineWidth = 1; c.strokeRect(-q.w / 2 + 1, -q.h / 2 + 1, q.w - 2, q.h - 2); } c.restore();
  }
  kazikYer(t) { const F = this.L.fakes.filter((f) => this.ortu(f, t)); return F.length ? this.L.spikes.filter((z) => !F.some((f) => f.kind === 'floor' && Math.abs(f.x0 - z.x0) < 2)).concat(F.filter((f) => f.kind === 'pit').map((f) => (f.kz ||= { x0: f.x0, x1: f.x1, y: f.y + 200 }))) : this.L.spikes; }
  machines(c, x0, x1, t, ink, pal, T) {
    { const G = this.L.gulle; if (G.x > x0 - 400 && G.x < x1 + 300 && (t === 'past') === this.s.past) { gulleCiz(this, c, ink, pal, T); c.fillStyle = ink; moloz(this, c, ink, pal, T); } }
    if (t === 'past') {
      for (const b of this.L.balls) if (b.x > x0 - 240 && b.x < x1 + 240) {
        const q = this.s.ballPos(b); c.strokeStyle = c.fillStyle = ink; zincir(c, b.x, b.y, q.x - Math.sin(q.a) * (b.r + 6), q.y - Math.cos(q.a) * (b.r + 6), ink, 1.7); c.fillStyle = ink; disc(c, q.x, q.y, b.r); disc(c, q.x - Math.sin(q.a) * b.r, q.y - Math.cos(q.a) * b.r, 5); { const g = c.createRadialGradient(q.x - 7, q.y - 10, 1, q.x - 2, q.y - 3, b.r * 1.05); g.addColorStop(0, css(pal[3], 0.42)); g.addColorStop(0.5, css(pal[3], 0.12)); g.addColorStop(1, css(pal[3], 0)); c.fillStyle = g; disc(c, q.x, q.y, b.r - 0.6); } c.save(); c.translate(q.x, q.y); c.rotate(-q.a); c.strokeStyle = css(pal[3], 0.2); c.lineWidth = 1; for (const y of [1, 7]) { c.beginPath(); c.ellipse(0, y, b.r * (y > 1 ? 0.94 : 1), 5, 0, 0.1, Math.PI - 0.1); c.stroke(); } c.restore(); c.strokeStyle = c.fillStyle = ink; // kafes bom
        line(c, 3.4, b.x - 4, b.y - 6, b.x + 250, b.y - 300); line(c, 3.4, b.x + 6, b.y + 4, b.x + 270, b.y - 280); c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < 16; i++) { const u = i / 16, v = (i + 1) / 16; c.moveTo(lerp(b.x - 4, b.x + 250, u), lerp(b.y - 6, b.y - 300, u)); c.lineTo(lerp(b.x + 6, b.x + 270, (u + v) / 2), lerp(b.y + 4, b.y - 280, (u + v) / 2)); c.lineTo(lerp(b.x - 4, b.x + 250, v), lerp(b.y - 6, b.y - 300, v)); } c.stroke(); makara(c, b.x, b.y, 8, q.a, boya(pal));
      }
      for (const h of this.L.hammers) if (h.x > x0 - 60 && h.x < x1) { const q = this.s.hammerY(h); c.fillStyle = ink; const ti = !q.down && q.k > 0.02 && q.k < 0.98 ? Math.sin(T * 52 + h.x) * 0.55 : 0; c.save(); c.translate(ti, 0); c.fillRect(h.x + 9, h.y0 - 40, h.w - 18, q.y - h.y0 + 24); c.strokeStyle = css(pal[3], 0.2); c.lineWidth = 0.9; c.beginPath(); for (let y = q.y - 26; y > h.y0; y -= 9) { c.moveTo(h.x + 11, y); c.lineTo(h.x + h.w - 11, y - 4); } c.stroke(); c.fillStyle = ink; c.fillRect(h.x, q.y - 18, h.w, 18); kapla(c, 'demir', h.x, q.y - 18, h.w, 18, mix(pal[2], pal[3], 0.6), 0.6, 26); c.fillStyle = css(pal[3], 0.28); c.fillRect(h.x + 2, q.y - 3, h.w - 4, 1.4); c.restore(); if (ti && Math.random() < 0.05) this.burst('dust', h.x + 9 + Math.random() * 26, h.y0 + 4, 1, { v: 6, r: 1.1, w: 3 }); }
    }
    for (const z of this.kazikYer(t)) if (z.x1 > x0 && z.x0 < x1) { c.fillStyle = ink; c.beginPath(); for (const q of kaziklar(z)) { const tx = q.x + q.b, ty = z.y - q.h, w = q.w, m = q.x + q.b * 0.62; c.moveTo(q.x - w * 1.25, z.y + 2); c.lineTo(m - w * 0.8, z.y - q.h * 0.66); c.lineTo(tx - 0.4, ty); c.lineTo(tx + 0.4, ty); c.lineTo(m + w * 0.8, z.y - q.h * 0.62); c.lineTo(q.x + w * 1.25, z.y + 2); } c.fill();
      c.strokeStyle = css(pal[3], 0.34); c.lineWidth = 0.8; c.beginPath(); for (const q of kaziklar(z)) { const m = q.x + q.b * 0.62; c.moveTo(q.x + q.b, z.y - q.h); c.lineTo(m + q.w * 0.75, z.y - q.h * 0.62); c.lineTo(q.x + q.w * 1.1, z.y - 8); } c.stroke(); }
  }
  // Ayı kapanı: taban çubuğu, iki yaprak yay, basma tablası, yatay eksende kapanan iki dişli çene
  kapanCiz(c, x, y, k, ink, t) {
    const T = this.T, R = 19, fi = lerp(1.42, 0.1, k), pas = t === 'past' ? '150,112,78' : '132,118,104', is = (a) => `rgba(226,216,196,${a})`; c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
    const cene = (d) => { const N = 15, P = (u, r) => { const a = Math.PI * u; return [Math.cos(a) * r, -2.6 - Math.sin(a) * r * Math.sin(fi) * 0.98 + d * Math.sin(a) * r * Math.cos(fi) * 0.24]; }; // öne ve arkaya yatık iki yarım çember
      c.strokeStyle = d > 0 ? ink : `rgb(${pas.split(',').map((v) => v * 0.28 | 0).join()})`; c.lineWidth = 2.7; c.beginPath(); for (let i = 0; i <= N; i++) c[i ? 'lineTo' : 'moveTo'](...P(i / N, R)); c.stroke();
      for (let i = 2; i < N - 1; i++) { const [a, b] = P(i / N, R - 0.4), u = Math.PI * i / N, ux = -Math.cos(u) * 0.25 * (1 - k), dy = lerp(-d * 0.6, -5.6, k), dz = lerp(d * -3.8 * Math.sin(u), 0, k), s2 = i % 2 ? 1 : 0.72; c.fillStyle = d > 0 ? '#6f7075' : '#3c3a3c'; c.beginPath(); c.moveTo(a - 1.7, b); c.lineTo(a + ux * 5 + dz * 0.4, b + dy * s2 + (k < 0.5 ? 1.5 : 0)); c.lineTo(a + 1.7, b); c.fill(); c.strokeStyle = is(0.95); c.lineWidth = 0.7; c.beginPath(); c.moveTo(a - 1.2, b - 0.3); c.lineTo(a + ux * 5 + dz * 0.4, b + dy * s2 + (k < 0.5 ? 1.5 : 0)); c.stroke(); }
      c.strokeStyle = d > 0 ? 'rgba(214,210,204,.8)' : `rgba(${pas},.7)`; c.lineWidth = 0.9; c.beginPath(); for (let i = 1; i <= N - 1; i++) { const q = P(i / N, R + 0.6); c[i > 1 ? 'lineTo' : 'moveTo'](q[0], q[1] - 0.4); } c.stroke(); };
    { const g = c.globalAlpha; c.globalAlpha = g * (0.3 + 0.06 * Math.sin(T * 1.3)); lantern(c, 0, -5, 40, '206,214,226'); c.globalAlpha = g; }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, 32, 2.2, 0, 0, TAU); c.fill(); cene(-1);
    // yaylar: sıkışınca yassı, boşalınca kabarır
    for (const d of [-1, 1]) { const h = lerp(8.4, 3, k); c.strokeStyle = ink; c.lineWidth = 2.4; c.beginPath(); c.moveTo(d * 15, -1.2); c.quadraticCurveTo(d * 27, -0.4, d * 34, -1.8); c.quadraticCurveTo(d * 36.6, -h * 0.6, d * 33, -h * 0.72); c.quadraticCurveTo(d * 26, -h, d * (R - 1.6), -2.4 - h * 0.32); c.stroke(); c.strokeStyle = `rgba(${pas},.55)`; c.lineWidth = 0.6; c.beginPath(); c.moveTo(d * 33, -h * 0.72 - 0.9); c.quadraticCurveTo(d * 26, -h - 0.9, d * (R - 1), -3.2 - h * 0.32); c.stroke(); c.fillStyle = ink; disc(c, d * R, -2.4, 2.3); c.fillStyle = `rgba(${pas},.8)`; disc(c, d * R, -2.6, 0.8); }
    c.fillStyle = ink; c.fillRect(-R, -2.2, R * 2, 2.2); c.fillRect(-1.2, -4, 2.4, 3); c.beginPath(); c.ellipse(0, -4 + (1 - k) * 1.6, 6.4, 1.5, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(${pas},.7)`; c.lineWidth = 0.6; c.beginPath(); c.ellipse(0, -4.3 + (1 - k) * 1.6, 5.6, 1, 0, Math.PI, TAU); c.stroke(); cene(1);
    // zincir: yere çakılı kazığa gider
    c.strokeStyle = ink; c.lineWidth = 1.15; for (let i = 0; i < 9; i++) { const u = i * 4.1 + 37; c.beginPath(); c.ellipse(u, -1.3 - Math.abs(Math.sin(i * 1.3)) * 0.8, 2.6, i % 2 ? 0.7 : 1.5, 0.12, 0, TAU); c.stroke(); } c.fillStyle = ink; c.beginPath(); c.moveTo(70, -7); c.lineTo(75, -7.4); c.lineTo(73.4, 1); c.lineTo(71.6, 1); c.fill(); if (k > 0.8) { const p = Math.sin(T * 0.9); if (p > 0.9) { c.fillStyle = is((p - 0.9) * 8); disc(c, 7, -7.4, 0.8); } } c.restore();
  }
  // Ayağının altındaki kuyu ve içinden uzanan kendi elleri. on 0: arkadaki eller, 1: öndekiler
  karanlik(c, on) {
    const k = this.ks, G = this.girl, P = G.rd, u = this.s.dead, T = this.T, h = k.hav; if (h < 0.01) return; const x = k.x, y = k.gy; c.save();
    if (!on) { const g = c.createRadialGradient(0, 0, 4, 0, 0, 58); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,.96)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(x, y); c.scale(h, 0.13 * h); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = c.fillStyle = '#000'; c.lineCap = c.lineJoin = 'round'; const E = [[-30, 6, 0, 0.05], [27, 3, 1, 0.12], [-17, 9, 1, 0.2], [18, 1, 0, 0.28], [-38, 0, 0, 0.42], [36, 4, 1, 0.5], [6, 8, 0, 0.62], [-7, 2, 1, 0.75]];
    const KL = on ? [] : E.map(([dx, i, o, t0], n) => { const a = ease3(clamp((u - t0) / 0.26, 0, 1)) * (1 - ease3(clamp((u - 2.2) / 0.4, 0, 1))), q = P ? P[i] : { x, y: y - 20 }, bx = x + dx * 0.8, ex = lerp(bx, q.x, a), ey = lerp(y + 4, Math.min(q.y, y - 1), a), yan = Math.sign(dx) * (9 + (n % 3) * 4); return { b: [bx, y + 5], x: ex, y: ey, a: Math.atan2(ey - Math.min(y - 4, (y + ey) / 2 - 5), ex - (bx + ex) / 2 - yan), kv: 0.2 + 0.7 * clamp((a - 0.8) * 5, 0, 1), on: o, u: a }; }).filter((q) => q.u > 0.01);
    if (on ? !kollar(this, c, [1], T, 1) : !kollar(this, c, KL, T, 0) && KL.length) E.forEach(([dx, i, o, t0], n) => { if (o !== on) return; const a = ease3(clamp((u - t0) / 0.26, 0, 1)) * (1 - ease3(clamp((u - 2.2) / 0.4, 0, 1))); if (a < 0.01) return; const q = P ? P[i] : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0].map(() => ({ x, y: y - 20 }))[0], bx = x + dx * 0.8, hy = Math.min(q.y, y - 1), ex = lerp(bx, q.x, a), ey = lerp(y + 4, hy, a), yan = Math.sign(dx) * (9 + (n % 3) * 4), mx = (bx + ex) / 2 + yan, my = Math.min(y - 4, (y + ey) / 2 - 5) + Math.sin(T * 4 + n) * 1.2;
      const N = 12; c.beginPath(); const L = [], M = []; for (let j = 0; j <= N; j++) { const v = j / N, X = (1 - v) ** 2 * bx + 2 * v * (1 - v) * mx + v * v * ex, Y = (1 - v) ** 2 * (y + 5) + 2 * v * (1 - v) * my + v * v * ey, tx = 2 * (1 - v) * (mx - bx) + 2 * v * (ex - mx), ty = 2 * (1 - v) * (my - y - 5) + 2 * v * (ey - my), d = Math.hypot(tx, ty) || 1, w = lerp(2.5, 1.15, v) * (1 + 0.28 * Math.exp(-(((v - 0.52) * 9) ** 2))); L.push([X - (ty / d) * w, Y + (tx / d) * w]); M.push([X + (ty / d) * w, Y - (tx / d) * w]); } c.moveTo(...L[0]); for (const z of L) c.lineTo(...z); for (const z of M.reverse()) c.lineTo(...z); c.fill();
      const an = Math.atan2(ey - my, ex - mx), sik = clamp((a - 0.8) * 5, 0, 1); for (let f = 0; f < 5; f++) { const b = an + (f - 2) * lerp(0.42, 0.24, sik), l = [3.4, 5.4, 6, 5.4, 4.2][f], kx = ex + Math.cos(b) * l * 0.6, ky = ey + Math.sin(b) * l * 0.6, bb = b + sik * (f < 2 ? 1.5 : -1.5); c.lineWidth = 1.15; c.beginPath(); c.moveTo(ex, ey); c.lineTo(kx, ky); c.lineTo(kx + Math.cos(bb) * l * 0.55, ky + Math.sin(bb) * l * 0.55); c.stroke(); } });
    if (on && u > 2) { const a = clamp((u - 2) * 3, 0, 1); c.globalAlpha = a; c.strokeStyle = '#a3262b'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x + 4, y - 0.8); c.quadraticCurveTo(x + 11, y - 3 - Math.sin(T * 2) * 0.6, x + 17, y - 1); c.quadraticCurveTo(x + 21, y - 0.2, x + 25, y - 1.4 - Math.sin(T * 2.3) * 0.7); c.stroke(); } c.restore();
  }
  sapli(c, ink, sun) { // sırttan çıkan uç, gerilen kumaş, koyulaşan iz
    const k = this.ks, q = k.sq, z = this.L.spikes.find((o) => k.x > o.x0 - 8 && k.x < o.x1 + 8), P = this.girl.rd; if (!z) return; const A = P[1], B = P[2], an = Math.atan2(B.y - A.y, B.x - A.x), up = Math.cos(an) >= 0 ? -1 : 1, X = lerp(A.x, B.x, 0.52), Y = lerp(A.y, B.y, 0.52), tx = q.x + q.b, ty = z.y - q.h, w = lerp(0.5, q.w, clamp(k.d / q.h / 0.62, 0, 1)); if (Y - ty < 3) return;
    c.fillStyle = '#1c0c0d'; c.beginPath(); c.moveTo(X - Math.cos(an) * 5.6, Y + up * 2.3 - Math.sin(an) * 5.6); c.quadraticCurveTo(X - w - 0.8, Y - 2.6, X - w * 0.7, Y - 5.4); c.lineTo(X + w * 0.7, Y - 5.4); c.quadraticCurveTo(X + w + 0.8, Y - 2.6, X + Math.cos(an) * 5.6, Y + up * 2.3 + Math.sin(an) * 5.6); c.fill();
    c.fillStyle = ink; c.beginPath(); c.moveTo(X - w, Y - 1.5); c.lineTo(tx - 0.4, ty); c.lineTo(tx + 0.4, ty); c.lineTo(X + w, Y - 1.5); c.fill(); c.strokeStyle = css(sun, 0.4); c.lineWidth = 0.7; c.beginPath(); c.moveTo(tx, ty); c.lineTo(X + w * 0.9, Y - 4); c.stroke();
    const iz = clamp((this.s.dead - 0.3) / 1.6, 0, 1); c.strokeStyle = 'rgba(58,10,12,.85)'; c.lineWidth = 1.1; c.lineCap = 'round'; for (const [u, l] of [[-0.6, 15], [0.5, 9]]) { const x = lerp(X, q.x, 0.2) + u * w; c.beginPath(); c.moveTo(x, Y + 3); c.lineTo(lerp(x, q.x + u * q.w, 0.4), Y + 3 + l * iz); c.stroke(); }
  }
  chain(c, q, T, ink) {
    const s = this.s, on = s.p.state === 'hang' && s.p.chain === q, th = (q.th || 0) + (on ? 0 : Math.sin(T * 0.9 + q.x) * 0.012), L = q.y1 - q.y0 + (q.yk || 0);
    c.strokeStyle = c.fillStyle = ink;
    zincirDirek(this, c, q, this.pl, T); c.strokeStyle = c.fillStyle = ink; const us = on ? null : s.crates.find((o) => q.x > o.x - 2 && q.x < o.x + o.w + 2 && o.y < q.y1 + 4 && o.y > q.y0 + 30); if (us) { // ucu sandığın üstünde yatar
      zincir(c, q.x, q.y0 + 14, q.x, us.y - 3, ink, 1.6); c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(q.x - 7 + i * 3, us.y - 2 - (i % 2) * 1.6, 3.8, 1.7, i * 0.4, 0, TAU); c.stroke(); } tutamak(c, q.x + 11, us.y - 3, this.pl); return; }
    const n = Math.round((q.y1 - q.y0) / 7), ys = 0, lag = on ? 0 : clamp((q.om || 0) * 0.12, -0.3, 0.3); c.save(); c.translate(q.x, q.y0); c.lineWidth = 1.5; // yük binince gerilir, boşalınca ucu geriden gelir
    const at = (k) => { const a = th - lag * k * k; return [Math.sin(a) * L * k, Math.cos(a) * L * k, a]; };
    for (let i = Math.ceil(ys / 7); i < n; i++) { const [x, y, a] = at((i + 0.4) / n); c.save(); c.translate(x, y); c.rotate(-a); c.beginPath(); c.ellipse(0, 0, i % 2 ? 1.1 : 2.3, 3.9, 0, 0, TAU); c.stroke(); c.restore(); }
    { const [x, y] = at(1 - 3 / L); tutamak(c, x, y, this.pl); } c.restore();
  }
  memory(c, m, T, ink) {
    const y = m.y; lantern(c, m.x, y, 22, '255,236,190'); c.fillStyle = c.strokeStyle = css(ink); keepsake(c, m.x, y, m.id, 1);
  }

  calmFish(c, col, T) {
    akintiCiz(this, c, this.pl, T);
    c.fillStyle = c.strokeStyle = col;
    // Kovalayan balık: son sularda artık peşinde değil, altında yüzer
    { const s = this.s, p = s.p, w = s.past && p.x > this.L.marks.swim1 - 80 && this.L.waters.find((q) => q.inv && !q.tower && q.x0 >= this.L.marks.swim1 - 5 && p.x > q.x0 - 40 && p.x < q.x1 + 40), d = clamp(T - (this.sT ?? T), 0, 0.05); this.sT = T; this.sak = clamp((this.sak || 0) + (w ? d * 0.8 : -d * 2), 0, 1);
      if (w) { if (this.sw !== w) { this.sw = w; this.skx = p.x - 240; this.sky = p.y + 120; } const v = p.x + 26 * Math.sin(T * 0.35) - this.skx; this.skx += v * d * 0.9; this.sky += (Math.min(p.y + 96 + 10 * Math.sin(T * 0.6), groundY(this.L.pts, this.skx) - 34) - this.sky) * d * 1.2; if (Math.abs(v) > 6) this.skd = Math.sign(v); }
      if (this.sak > 0.01 && this.sw) { const w = this.sw; c.save(); c.beginPath(); c.rect(w.x0, w.cur, w.x1 - w.x0, 900); c.clip(); c.globalAlpha = 0.8 * this.sak; yunus(c, this.skx, this.sky, T * 0.55, { scale: 0.92, dir: this.skd || 1 }); c.restore(); } }
  }
  fishBack(c, col, T) {
    c.fillStyle = c.strokeStyle = col;
    for (const w of this.L.waters) if (w.shadow) { const x = lerp(w.x1 + 260, w.x0 - 260, (T * 0.045 + w.x0 * 0.001) % 1); if (x > w.x0 - 200 && x < w.x1 + 200) { c.save(); c.beginPath(); c.rect(w.x0, w.cur, w.x1 - w.x0, 400); c.clip(); c.globalAlpha = 0.45; yunus(c, x, w.cur + 74, T, { isik: css(this.pl[3]), scale: 0.62, dir: -1 }); c.restore(); } }
  }
  fishFront(c, col, T, sun) {
    const f = this.s.fish, k = this.ks; if (this.s.yut || this.s.past) return; if (!f.on && !this.bel?.balik?.o && !(this.s.dead && this.s.cause === 'fish')) return; if (k && k.mx !== undefined && this.s.cause === 'fish') { const sc = 1; c.fillStyle = c.strokeStyle = col; c.save(); { const w = this.L.waters.find((q) => k.x > q.x0 - 30 && k.x < q.x1 + 30); if (w) { c.beginPath(); c.rect(w.x0, -1e5, w.x1 - w.x0, 2e5); c.clip(); } acikta(c, this.s, k.mx, 300); } yunus(c, k.mx - k.dir * 30 * sc * Math.cos(k.rot), k.my - 30 * sc * Math.sin(k.rot), T * 3, { isik: css(sun), suY: this.L.chase.y, sur: css(this.pl[4]), scale: sc, dir: k.dir, mouth: k.jaw, rot: k.rot, eye: css(sun, 0.9) }); c.restore(); return; }
    const B = this.bel?.balik; if (B?.o) { const a = ease3(B.a), ic = f.on ? 1 : 0; B.v = f.on ? 1 : (B.v ?? 1) * 0.985; if (!f.on) B.o.x += 26 * 0.016 * B.v; const y = B.o.y + Math.sin(T * 5) * 8 * a + (1 - a) * 130, near = ic * clamp(1 - (this.s.p.x - B.o.x - 60) / 200, 0, 1); c.save(); acikta(c, this.s, B.o.x, 320); c.beginPath(); c.rect(this.L.chase.from + 60, -1e5, this.L.chase.x1 - this.L.chase.from - 40, 2e5); c.clip(); c.globalAlpha *= a; c.fillStyle = c.strokeStyle = col; yunus(c, B.o.x - 10, y + 16, T * (1 + a), { isik: css(sun), suY: this.L.chase.y, sur: css(this.pl[4]), scale: 1, mouth: (0.35 + near * 0.9 + Math.sin(T * 9) * 0.12) * lerp(0.4, 1, a), rot: ic ? lerp(-0.5, -0.12, a) - near * 0.12 : lerp(0.6, -0.12, a), eye: css(sun, 0.9 * a) }); c.restore(); }
  }

  waterFront(c, cv, w, x0, x1, t, pal, v, T) {
    const past = t === 'past'; if (past !== !!w.inv && !w.her) return;
    const [, fog, ink, sun, wat] = pal, a = Math.max(x0, w.x0), e = Math.min(x1, w.x1), y = w.cur; let g;
    if (w.inv) { // sel: bütün kadraj suyun içinde
      c.save(); if (!w.tower) c.clip(this.basin(w));
      g = c.createLinearGradient(0, y, 0, y + 700); g.addColorStop(0, css(mix(wat, sun, 0.25), 0.3)); g.addColorStop(0.5, css(wat, 0.36)); g.addColorStop(1, css(mix(wat, ink, 0.6), 0.6)); c.fillStyle = g;
      if (w.tower) { // kulede su, soldan kabararak gelen bir duvardır
        const h = c.createLinearGradient(w.x0, 0, w.x0 + 240, 0); h.addColorStop(0, css(wat, 0)); h.addColorStop(1, css(wat, 0.36)); c.fillStyle = h; c.fillRect(w.x0, y, Math.max(0, e - w.x0), 1600);
      } else c.fillRect(a, y, e - a, 1600);
      c.globalCompositeOperation = 'lighter'; c.lineWidth = 1.2; const a2 = w.tower ? Math.max(a, w.x0 + 120) : a;
      for (let i = 0; i < 9; i++) { c.strokeStyle = css(sun, 0.055); c.beginPath(); for (let px = a2; px <= e; px += 11) { const py = Math.max(y + 4, this.vy + i * 46 + Math.sin(px * 0.02 + T * 0.8 + i) * 12 + Math.sin(px * 0.047 - T + i * 2) * 7); px === a2 ? c.moveTo(px, py) : c.lineTo(px, py); } c.stroke(); } c.restore();
    } else {
      // yansıma
      const sy = (y - this.vy) * v.s, hh = 74 * v.s, sx = (a - this.vx) * v.s, sw = (e - a) * v.s;
      const cx = clamp(sx, 0, this.W), cw = clamp(sx + sw, 0, this.W) - cx;
      c.save(); c.clip(this.basin(w));
      if (sy > hh && cw > 2) { c.save(); c.translate(0, 2 * y); c.scale(1, -1); const N = 7, q = 74 / N; for (let i = 0; i < N; i++) { c.globalAlpha = 0.42 * (1 - i / N) ** 1.4; const rip = Math.sin(T * 1.6 + i * 1.3) * i * 0.5; c.drawImage(cv, cx, sy - (i + 1) * q * v.s, cw, q * v.s, this.vx + cx / v.s + rip, y - (i + 1) * q, cw / v.s, q + 0.3); } c.restore(); }
      g = c.createLinearGradient(0, y, 0, y + 190); g.addColorStop(0, css(mix(wat, fog, 0.5), 0.2)); g.addColorStop(1, css(mix(wat, ink, 0.4), 0.66)); c.fillStyle = g; c.fillRect(a, y, e - a, w.floor - y + 3); c.restore();
    }
    // yüzey çizgisi
    for (const [o, al, lw] of [[0, 0.75, 1.3], [2.6, 0.22, 1]]) { if (y < this.vy - 10) break; c.strokeStyle = css(sun, al); c.lineWidth = lw; c.beginPath(); for (let x = a; x <= e; x += 7) { const d = Math.abs(x - this.s.p.x), k = d < 60 && Math.abs(this.s.p.y - y) < 50 ? Math.cos(d * 0.22 - T * 9) * (1 - d / 60) * 1.8 : 0, yy = y + o + Math.sin(x * 0.035 + T * 1.3) * 1.1 + Math.sin(x * 0.09 - T * 1.9) * 0.5 + k + this.waveAt(w, x); x === a ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  }

  draw() {
    if (this.s.belly) { this.bellyScene(this.a, this.T); this.post.draw(this.a, null, { cx: 0.5, cy: 0.5, rad: 0, T: this.T, iris: 0, grain: 0.1, under: 1, calm: this.calm, fade: this.fade, flash: Math.max(this.flash, clamp((this.s.belly.still - 4.3) / 0.7, 0, 1)) }); return; }
    const s = this.s, v = this.view(), tr = this.trans, R = 0.62, busy = tr.t < R && !s.pro;
    const now = s.past || s.pro ? 'past' : 'now', other = s.past ? 'now' : 'past';
    let A = this.a, B = null;
    if (busy) { this.scene(this.a, other); this.scene(this.b, now); B = this.b; } else this.scene(this.a, now);
    const cx = (s.p.x - this.vx) / v.w, cy = (s.p.y - 24 - this.vy) / v.h, k = tr.t / R, low = 1 - s.breath / s.maxBreath;
    const beat = Math.max(0, Math.sin(this.T * lerp(5, 13, low))) ** 6;
    const iris = s.past && !s.finale ? clamp((low - 0.3) / 0.7, 0, 1) * (0.8 + beat * 0.12) : 0;
    this.post.draw(A, B, { cx, cy, rad: (1 - (1 - k) ** 2) * (v.w / v.h + 1), T: this.T, iris, grain: 0.085, under: s.past ? 1 : 0.15, calm: this.calm, fade: this.fade, flash: this.flash, gun: this.gun, ken: this.ken ?? 0.5 }); if (!busy && !s.dead) this.isit();
  }
}

export function keepsake(c, x, y, id, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
  if (id === 0) { c.beginPath(); c.moveTo(-7, 1); c.lineTo(7, 1); c.lineTo(4, 6); c.lineTo(-5, 6); c.fill(); line(c, 1.1, 0, 1, 0, -8); c.beginPath(); c.moveTo(0.8, -8); c.lineTo(6, -1); c.lineTo(0.8, -1); c.fill(); } // oyuncak kayık
  else if (id === 1) { const g = c.createRadialGradient(-2, -2.4, 0.4, 0, 0, 6); g.addColorStop(0, '#ffb09a'); g.addColorStop(0.35, '#c8322c'); g.addColorStop(1, '#6a1216'); c.lineWidth = 1; c.beginPath(); c.moveTo(-9, -5); c.quadraticCurveTo(-4, 1.4, 0, 0); c.quadraticCurveTo(5, -1, 9, -6); c.stroke(); c.fillStyle = g; disc(c, 0, 0, 5.4); c.fillStyle = 'rgba(40,6,8,.9)'; disc(c, 0.6, 0.2, 1.1); } // kırmızı boncuk, ipiyle
  else if (id === 2) { c.lineWidth = 2; c.beginPath(); c.arc(-3.5, 0, 3.2, 0, TAU); c.stroke(); line(c, 2, 0, 0, 8, 0); line(c, 2, 5, 0, 5, 3); line(c, 2, 7.6, 0, 7.6, 3.4); } // anahtar
  else if (id === 3) { c.fillRect(-9, -7.4, 18, 14.8); c.fillStyle = 'rgba(244,226,190,.92)'; c.fillRect(-7.6, -6, 15.2, 12); c.fillStyle = 'rgba(70,40,28,.9)'; c.beginPath(); c.moveTo(-4.6, 4.6); c.lineTo(-4.6, -0.6); c.lineTo(-5.8, -0.6); c.lineTo(-0.4, -4.4); c.lineTo(5, -0.6); c.lineTo(3.8, -0.6); c.lineTo(3.8, 4.6); c.fill(); c.fillRect(-7.6, 4.6, 15.2, 1.4); c.fillRect(2, -4.6, 1.3, 2.6); lantern(c, 0.2, 1.4, 6, '255,196,96'); c.fillStyle = '#ffd685'; c.fillRect(-1.3, 0, 3, 2.8); } // fotoğraf: penceresinde kandil yanan ev
  else { c.beginPath(); c.moveTo(-3, -5); c.quadraticCurveTo(-4, 1, -6.5, 4); c.lineTo(6.5, 4); c.quadraticCurveTo(4, 1, 3, -5); c.fill(); c.lineWidth = 1.2; c.beginPath(); c.arc(0, -6, 2, 0, TAU); c.stroke(); disc(c, 0, 5.4, 1.6); } // çıngırak
  c.restore();
}

export { P as PALETTE, css, mix };
