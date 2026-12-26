// Işık: uzun süre yolunu bulamayana bir ateşböceği gelir, bakılacak yere konar. Çözümü söylemez.
import { groundY } from './level.js';

export const ESIK = { sure: 80, olum: 4, soz: 60, sozOlum: 3, bos: 25 }; // saniye ve ölüm sayısı

// ── Nereye bakmalı? Her oda, dünyanın o anki hâline göre cevap verir.
// Cevap [x, y, tür]. tür: 'n' nefes gibi büyüyüp duran ışık, 'e' yere inen ışık, yoksa yalnız konar
const Y = (s, x, up = 24) => groundY(s.L.pts, x) - up;
const yer = (s, x, tur, up) => [x, Y(s, x, tur === 'e' ? 7 : up), tur];
const kapi = (s, id) => s.gates.find((g) => g.ids[0] === id);
const kapida = (s, id) => { const g = kapi(s, id); return [g.x - 16, g.y + g.full - 26]; };
const ileri = (s, x) => [x, Math.min(Y(s, x), s.p.y - 24)]; // önünde çukur varsa içine inme
const levha = (s, id, tur) => { const o = s.L.plates.find((q) => q.id === id); return [o.x + o.w / 2, o.y - 20, tur]; };
const kol = (s, id) => { const l = s.levers.find((q) => q.id === id); return [l.x, l.y - 26]; };
const kutu = (c, tur) => [c.x + c.w / 2, c.y - 14, tur];
const tas = (q) => [q.x, q.y - 16];
const ip = (r) => [r.x, r.y0 + r.len * 0.86];
const zit = (s, x) => Math.abs(s.p.x - x);
// Sandık: uzaktayken sandığın kendisi, yanındayken götürüleceği yer
const it = (s, c, x, tur) => (zit(s, c.x + c.w / 2) > 74 ? kutu(c, tur) : yer(s, x, tur, 30));
const duvar = (s, i, R, tur) => { const c = s.crates[i]; return c.x + c.w > R - 6 ? kutu(c) : it(s, c, R - 18, tur); };
const dun = (s, c) => (s.past || !c.P ? c.x : c.P.x), bugun = (s, c) => (s.past && c.N ? c.N.x : c.x);
const ilk = (xs, x, pay = 0) => xs.find((q) => q > x + pay) ?? xs.at(-1);
const acik = (s, id, k = 0.6) => kapi(s, id).k > k;

export const HEDEF = {
  pool1: (s, M) => yer(s, M.pool1 - 12, 'n'),
  pool2: (s, M) => yer(s, s.p.x < M.pool2 + 20 ? M.pool2 - 10 : M.isle, 'n'),
  bridge1: (s, M) => yer(s, M.bridge1 - 8, 'n'),
  bridge2: (s, M) => yer(s, M.bridge2 - 8, 'n'),
  yard: (s, M) => (s.p.x < M.yard + 6 ? yer(s, M.yard - 10, 'n') : duvar(s, 0, M.yardR)),
  climb1: (s) => ip(s.ropes.find((r) => r.kind === 'root')),
  alcak: (s, M) => yer(s, M.alcak + 175, 'e'),
  el1: (s, M) => { if (!acik(s, 'el1')) return yer(s, M.el1 + 292); const c = s.crates.find((q) => q.x > M.el1 + 900 && q.x < M.el1R + 60); return c && c.y > Y(s, c.x, 60) ? kutu(c) : yer(s, M.el1 + 1180); },
  drop: (s, M) => { const c = s.crates[M.dropC]; return c.hung ? yer(s, M.drop + 128) : duvar(s, M.dropC, M.dropR); },
  esik: (s, M) => { const c = s.crates[M.esikC]; return c.x > M.esik + 380 ? duvar(s, M.esikC, M.esikR) : acik(s, 'esik') ? it(s, c, M.esik + 450) : it(s, c, M.esik + 197); },
  sink: (s, M) => { const c = s.crates[M.sinkC]; if (dun(s, c) + 21 > M.sink + 240) return s.p.x < M.sink + 400 ? yer(s, M.sink + 460, 'n') : [...kapida(s, 'sink'), 'n']; const x = c.x + 21; return zit(s, x) > 74 ? kutu(c, 'n') : [M.sink + 253, 84, 'n']; },
  ball: (s, M) => yer(s, s.p.x < M.ball + 30 ? M.ball - 14 : M.ball + 565),
  ball2: (s, M) => { if (s.p.x < M.mound - 30) return yer(s, s.p.x < M.ball2 + 30 ? M.ball2 - 14 : M.mound); if (s.flags.duvar) return yer(s, M.gulleR + 30); const b = s.ballPos(s.L.gulle); return s.p.pull ? [Math.min(b.x, s.p.x) - 60, s.p.y - 30] : [b.x, b.y - 6]; },
  sky: (s, M) => yer(s, [M.sky - 34, M.ada1, M.ada2].findLast((x) => s.p.x > x - 40) ?? M.sky - 34),
  load1: (s, M) => (acik(s, 'load1') ? kapida(s, 'load1') : s.load ? levha(s, 'load1') : tas(s.stones.find((q) => q.x > M.load1 - 100 && q.x < M.load1 + 420))),
  load2: (s, M) => { const q = s.scales[0], t = s.stones.find((v) => v.x > M.load2 - 150 && v.x < M.load2 + 480); return s.load ? [q.a.x, s.scales[0].A.y - 22] : t && Math.abs(t.x - q.a.x) < 46 ? [q.b.x, s.scales[0].B.y - 26] : t ? tas(t) : [q.b.x, s.scales[0].B.y - 26]; },
  load3: (s, M) => { const e = M.load3, y = s.stones.filter((q) => !q.held && q.x > e + 20 && q.x < e + 300), ust = s.stones.some((q) => !q.held && q.x < e + 20 && q.x > e - 200); return s.load ? (y.length || !ust ? yer(s, e - 40) : kapida(s, 'load3')) : y.length ? tas(y[0]) : kapida(s, 'load3'); },
  hirs: (s, M) => { const e = M.hirs, ls = s.stones.filter((q) => !q.held && q.x > e + 160 && q.x < e + 262 + 40); if (acik(s, 'hirs')) return kapida(s, 'hirs'); if (!s.greed.hirs?.seen) return s.load ? levha(s, 'hirs') : tas(s.stones.find((q) => !q.held && q.x > e - 20 && q.x < e + 560)); return s.load ? yer(s, e + 372) : ls.length ? tas(ls[0]) : yer(s, e + 480); },
  arzu: (s, M) => { const q = s.L.lures.find((v) => v.x + 30 > s.p.x); return q ? yer(s, q.x - 46, 'e') : yer(s, M.arzuR); },
  swing1: (s, M) => ip(s.ropes.find((r) => r.x > M.swing1 && r.x < M.swing1 + 200)),
  golge1: (s, M) => { const e = M.golge1, c = s.crates[M.golge1C]; return s.nefs && s.nefs.x > e - 380 && c.x + c.w < M.golge1R - 6 ? [s.nefs.x + 6, s.nefs.y - 44] : duvar(s, M.golge1C, M.golge1R); },
  ev: (s, M) => yer(s, M.ev + 690),
  sal: (s, M) => (s.yk.st === 'sirt' && s.p.x > s.L.yuk.e ? [s.sal.x + s.sal.w * 0.6, s.sal.y - 8, 'e'] : [s.sal.x + s.sal.w * 0.6, s.sal.y - 26]),
  chase: (s, M) => (s.belly || s.p.x > M.chase + 1000 ? null : [M.chase + 838, s.p.y - 28, 'n']),
  lure: (s, M) => (s.lured > 0 || s.p.x > M.lure + 60 ? yer(s, s.p.x < M.hump - 20 ? M.hump : M.hump + 800, 'n') : [s.L.chains[0].x, s.L.chains[0].y1 + 8]),
  gaflet: (s, M) => yer(s, ilk([M.gaflet + 40, ...[0, 1, 2].map((i) => M.gaflet + 440 + i * 420)], s.p.x, -60), 'n'),
  well: (s, M) => (s.p.state === 'cling' ? [s.p.x + 22, s.p.y + 26, 'n'] : s.p.y > s.L.well.y + 40 || s.p.x > s.L.well.x + 60 ? yer(s, M.wellR) : [s.L.well.x, s.L.well.y - 20]),
  echo1: (s) => (s.echo || acik(s, 'echo1') ? kapida(s, 'echo1') : levha(s, 'echo1', 'n')),
  echo5: (s, M) => (acik(s, 'echo5b') ? kapida(s, 'echo5b') : s.p.x > M.echo5 + 345 ? yer(s, M.echo5 + 460, 'n') : acik(s, 'echo5a') ? kapida(s, 'echo5a') : levha(s, 'echo5a', 'n')),
  echo2: (s, M) => (acik(s, 'echo2a') ? kapida(s, 'echo2a') : s.echo?.rec.at(-1).n ? levha(s, 'echo2b') : s.load ? levha(s, 'echo2a', 'n') : tas(s.stones.find((q) => q.x > M.echo2 - 150 && q.x < M.echo2 + 620))),
  echo3: (s, M) => (acik(s, 'echo3b') ? kapida(s, 'echo3b') : s.echo && s.p.x > M.echo3 + 160 ? kapida(s, 'echo3a') : levha(s, s.past && s.rec?.length > 200 ? 'echo3b' : 'echo3a', 'n')),
  echo4: (s, M) => { const q = s.scales[1], t = s.stones.find((v) => v.x > M.echo4 - 150 && v.x < M.echo4 + 460); return s.load ? [q.a.x, q.A.y - 22] : t && Math.abs(t.x - q.a.x) > 46 ? tas(t) : s.echo ? [q.b.x, q.B.y - 26] : [q.a.x, q.A.y - 24, 'n']; },
  asans: (s, M) => { const l = s.lifts.find((q) => q.id === 'asans'); return s.p.x > M.asans + 440 || (s.echo && s.p.x > M.asans + 40) ? [l.x + l.w / 2, l.y - 24] : s.past && s.levers.find((q) => q.id === 'asans').on ? levha(s, 'asans', 'n') : [...kol(s, 'asans'), 'n']; },
  lock: (s, M) => { const c = s.crates[M.lockC], z = s.L.chains[1]; return s.p.x < M.lock ? yer(s, M.lock - 6, 'n') : c.x + c.w > M.lockR - 6 ? (zit(s, c.x + 21) < 40 && s.p.y < c.y + 8 ? [z.x, z.y1 + 6] : kutu(c)) : it(s, c, M.lockR - 18, 'n'); },
  press: (s, M) => yer(s, ilk([M.press + 20, M.pocket1, M.pocket2, M.pressR + 20], s.p.x, 30), 'n'),
  swing2: (s, M) => { const [a, b] = s.ropes.filter((r) => r.x > M.swing2 && r.x < M.swing2 + 400); return s.p.x > M.swing2 + 20 ? [...ip(b).slice(0, 2), 'n'] : ip(a); },
  belt: (s, M) => yer(s, ilk([M.belt - 10, M.beltM, M.beltR], s.p.x, 26), 'n'),
  sinek: (s, M) => { const D = s.L.sinek, q = s.stones.find((v) => v.ek); return acik(s, 'sinek') ? kapida(s, 'sinek') : s.load ? yer(s, D.ag) : q && Math.abs(q.x - D.ag) < 50 ? yer(s, D.ag - 130) : tas(q); },
  late: (s, M) => { const q = s.stones.find((v) => v.x > M.late - 150 && v.x < M.late + 560); return acik(s, 'late', 0.2) ? kapida(s, 'late') : s.load ? yer(s, M.late + 362, 'n') : !q || q.x > M.late + 60 ? kapida(s, 'late') : tas(q); },
  winch: (s, M) => { const l = s.levers.find((q) => q.id === 'winch'), R = s.ropes.find((q) => q.rail); return l.on && R.x < R.b - 60 && zit(s, l.x) < 300 ? yer(s, M.winch + 320, 'n') : s.p.x > M.winch + 335 ? ip(R) : kol(s, 'winch'); },
  golge2: (s, M) => (acik(s, 'golge2', 0.9) ? kapida(s, 'golge2') : s.p.x < M.golge2 + 290 ? yer(s, M.golge2 + 318) : levha(s, 'golge2')),
  alkis: (s) => ileri(s, s.sh.st === 'alkis' ? s.L.sahne.x1 + 60 : s.p.x < s.L.sahne.x0 + 60 ? s.L.sahne.x0 + 90 : Math.max(s.p.x + 150, s.L.sahne.x1 + 60)),
  doubt1: (s, M) => ileri(s, Math.min(s.p.x + 150, M.doubt1R + 30)),
  gift: (s, M) => (s.p.x < M.giftB + 40 ? yer(s, M.giftB + 20) : levha(s, 'gift')),
  karinca: (s, M) => { const q = s.L.karinca.bos.find(([, z]) => z > s.p.x - 4); return q ? yer(s, q[1] + 16) : yer(s, M.karincaR + 40); },
  mercy: (s, M) => (s.p.x < M.mercy + 150 && s.p.y < s.L.dooms[0].y + 60 ? yer(s, M.mercy + 70) : yer(s, M.mercyR + 30)),
  sigin: (s, M) => { let x = M.sigin + 188; if (s.p.x > x + 60) x += 210 + 248; return s.p.x > x + 60 ? yer(s, M.siginR + 40) : yer(s, x, 'e'); },
  doubt2: (s, M) => [...ileri(s, Math.min(s.p.x + 40, M.doubt2R)), 'n'],
  wish1: (s, M) => duvar(s, M.wish1C, M.wish1R, 'n'),
  tohum: (s, M) => { const [a, z] = s.tohum, T = s.L.toprak; if (a.k < 1) return s.elde === 0 ? yer(s, T[0].x, 'n') : s.p.x > a.x - 400 ? [a.x, a.y - 14] : [a.x, a.y - 14]; if (z.k >= 1) return yer(s, M.tohumR); if (s.elde !== 1) return [z.x, z.y - 14]; return s.p.x < M.tohumU ? [M.tohumK, Y(s, M.tohumK - 8, 60)] : yer(s, T[1].x, 'n'); },
  ladder: (s, M) => (s.p.x > M.ladderR ? yer(s, M.ladderR + 160) : [M.ladderR - 14, s.p.state === 'climb' ? s.p.y - 74 : Y(s, M.ladderR - 30, 44), 'n']),
  wish2: (s, M) => { const c = s.crates[M.wish2C], e = M.wish2, P = dun(s, c) + 21, N = bugun(s, c) + 21; return acik(s, 'wish2a') ? kapida(s, 'wish2a') : P > e + 330 ? (N < e + 236 ? kapida(s, 'wish2a') : it(s, c, e + 207)) : it(s, c, e + 357, 'n'); },
  wish3: (s, M) => { const c = s.crates[M.wish3C], e = M.wish3, P = dun(s, c) + 21, N = bugun(s, c) + 21; return acik(s, 'wish3a') ? kapida(s, 'wish3a') : P > e + 370 ? (N < e + 286 ? (s.echo ? kapida(s, 'wish3a') : levha(s, 'wish3c', 'n')) : it(s, c, e + 257)) : it(s, c, e + 397, 'n'); },
  yuz: (s, M) => (s.yz.st === 'yitik' ? yer(s, M.yuzR, 'n') : s.p.x < s.L.yuz.x0 - 60 ? yer(s, s.L.yuz.x0 - 40) : [s.p.x - 78, s.p.y - 40]),
  self1: (s) => (acik(s, 'self1', 0.2) || s.p.x > levha(s, 'self1')[0] + 90 ? kapida(s, 'self1') : levha(s, 'self1')),
  self0: (s) => (acik(s, 'self0a') ? kapida(s, 'self0a') : levha(s, s.p.x > levha(s, 'self0a')[0] + 50 ? 'self0b' : 'self0a')),
  yem: (s, M) => { const k = M.yem + 190, h = s.hunters[0], t = s.stones.find((q) => q.x > M.yem - 200 && q.x < M.yem + 700), iste = t && !t.held && t.y > h.y - 40; if (iste || acik(s, 'yem', 0.3)) return h.x < k + 90 ? kapida(s, 'yem') : yer(s, k - 60, 'n'); return s.load ? levha(s, 'yem') : s.echo && s.echo.rec?.at(-1)?.x > k + 300 ? tas(t) : yer(s, k + 445, 'n'); },
  kapan: (s, M) => { const c = s.crates[M.kapanC], h = s.hunters[1], e = M.kapan; if (c.x < e + 232) return it(s, c, e + 262); return h.st === 'kapan' && h.t > 2 ? yer(s, M.kapanR) : h.st === 'uyku' ? [h.x, h.y - 40] : yer(s, e + 140, 'e'); },
  self3: (s, M) => { const q = s.scales[2], t = s.stones.find((v) => v.x > M.self3 - 150 && v.x < M.self3 + 500); return s.load ? [q.a.x, q.A.y - 22] : t && Math.abs(t.x - q.a.x) > 46 ? tas(t) : [q.b.x, q.B.y - 26]; },
  kursu: (s, M) => { const k = s.kur; return k.y < k.y0 - k.up + 6 ? yer(s, k.x + k.w + 60) : [k.x + k.w / 2, k.y - 8, 'e']; },
  lamp: (s, M) => (s.lamp ? (s.lamp === 2 ? yer(s, M.lampR) : [s.p.x + 20, s.p.y - 6, 'e']) : yer(s, M.lamp + 130)),
  golge3: (s, M) => (s.whole ? yer(s, M.golge3R) : yer(s, Math.max(M.golge3 + 230, s.p.x + 60), 'e')),
  el2: (s, M) => { const X = M.el2, d = s.p.x - X, c = s.crates.find((q) => q.el === 2), k = s.levers.find((q) => q.id === 'el2').y, ust = (x, tur) => [X + x, k - 24, tur]; if (!acik(s, 'el2')) return kol(s, 'el2'); if (d < 960) return ust(d < 560 ? 605 : 1020, 'n'); if (c && c.y < k - 20) return d < 1290 ? (zit(s, c.x + 21) > 74 ? kutu(c) : ust(1300)) : ust(1430, 'n'); return s.e2.k < 5 ? ust(1430, 'n') : yer(s, X + 1690); },
  damla: (s, M) => [M.damla - 14, Y(s, M.damla - 14, 104)],
  deve: (s) => (s.p.state === 'deve' || s.deve.st === 'bitti' ? null : [s.deve.x - 46, s.p.y - 7, 'e']),
  swim1: (s, M) => yer(s, M.swim1 + 340, 'n'),
  deep: (s, M) => { const o = s.L.plates.find((q) => q.id === 'deep'), q = s.stones.filter((v) => v.x > M.deep && v.x < M.deepR + 60), dis = q.filter((v) => !v.held && !(Math.abs(v.x - o.x - o.w / 2) < o.w / 2 + 12 && Math.abs(v.y - o.y) < 40)); return s.load ? levha(s, 'deep') : dis.length ? tas(dis.sort((a, b) => b.y - a.y)[0]) : [M.deepR + 20, Y(s, M.deepR + 30), 'n']; },
  swim2: (s, M) => (s.p.x > M.wall2 - 220 && s.p.y < M.wall2y + 340 && s.p.x > M.wall2 - 60 ? [M.wall2 + 30, M.wall2y - 24, 'n'] : s.p.y < M.wall2y + 340 && s.p.x > M.wall2 - 200 ? [M.wall2 - 40, M.wall2y + 250, 'n'] : yer(s, M.wall2 - 112, 'n')),
  loop: (s) => (s.loops > 0 ? [s.p.x - 150, s.p.y - 34] : null),
  gece: () => null, // burada görünen her ışık yalancıdır
  tower: (s, M) => { const F = s.L.finale.y; return s.p.y > F + 700 ? [M.tower + 100, Math.max(F + 690, s.p.y - 150), 'n'] : s.p.y > F + 80 ? [M.tower + 104, s.p.y - 20, 'n'] : [s.L.finale.x, F - 26, 'n']; },
};
const GERI = ['esik', 'el1', 'el2', 'yard']; // kapının ardına bir şey de geçirmek gereken odalar
export function hedef(s, id) {
  const f = HEDEF[id], i = s.L.rooms.findIndex((q) => q.id === id); if (!f) return null;
  if (!GERI.includes(id)) { const x1 = s.L.rooms[i + 1]?.x0 ?? 1e9, g = s.gates.findLast((q) => q.x > s.L.rooms[i].x0 && q.x < x1); if (g && s.p.x > g.x + g.w / 2 && s.p.y < g.y + g.full + 60) return ileri(s, s.p.x + 150); } // son kapı geçildi: yol ileride
  const q = f(s, s.L.marks); return q && Number.isFinite(q[0]) && Number.isFinite(q[1]) ? q : null;
}

// ── Takıldı mı? Yalnız geçen süreye değil, bir şeyin değişip değişmediğine bakar
export class Takilma {
  constructor(o = {}) { this.o = { ...ESIK, ...o }; this.oda = null; this.sifir(); }
  sifir() { this.t = 0; this.olum = 0; this.k = 0; this.kt = 0; this.ko = 0; this.bos = 0; this.enUzak = -1e9; }
  odasi(s) { return s.L.rooms.findLast((q) => q.x0 <= s.p.x)?.id ?? null; }
  // İlerleme: yeni oda, daha uzak bir yer, ya da ilk kez açılan bir kapı
  ilerledi(s) {
    const o = this.odasi(s), y = s.L.rooms.findIndex((q) => q.id === o), n = s.gates.filter((g) => g.k > 0.95 && this.gecti?.x0 <= g.x).length; let v = false;
    if (y > (this.y ?? -1) || y < (this.y ?? -1) - 1) { v = true; this.oda = o; this.y = y; this.gecti = s.L.rooms[y]; this.kapi = 0; this.uz = s.p.x; }
    else if (n > (this.kapi || 0)) { this.kapi = n; v = true; }
    if (s.p.x > this.uz + 90 && s.p.ground && !s.dead) { this.uz = s.p.x; v = true; }
    return v;
  }
  oldu() { this.olum++; this.ko++; }
  adim(s, dt, bas) { // bas: oyuncu bir tuşa dokunuyor mu
    if (this.ilerledi(s)) { this.sifir(); return 0; }
    this.bos = bas ? 0 : this.bos + dt; if (s.dead || this.bos > this.o.bos) return this.k; // masadan kalkana süre işlemez
    this.t += dt; this.kt += dt;
    if (!this.k && (this.t > this.o.sure || this.olum >= this.o.olum)) { this.k = 1; this.kt = this.ko = 0; }
    else if (this.k === 1 && (this.kt > this.o.soz || this.ko >= this.o.sozOlum)) this.k = 2;
    return this.k;
  }
}

// ── Ateşböceği: gelir, önden gider, dönüp bekler, konar, iş bitince yükselip söner
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class Bocek {
  constructor() { this.var = false; this.a = 0; this.t = 0; this.iz = []; }
  gel(s, v) { const p = s.p; this.var = true; this.git = 0; this.t = 0; this.x = p.x - p.face * 150; this.y = p.y - 190; this.vx = p.face * 40; this.vy = 20; this.iz = []; this.kon = 0; this.isik = 0; this.parla = 0; this.vardi = false; this.sis = Math.random() * 9; }
  gitsin() { if (this.var && !this.git) this.git = 0.001; }
  sil() { this.var = false; this.a = 0; this.iz = []; }
  // h: hedef. Uzaktaysa kızın önünde, görüş içinde bekler
  adim(s, h, dt) {
    if (!this.var) return; const p = s.p; this.t += dt; const T = this.t + this.sis;
    if (!h && !this.git) this.gitsin();
    let tx, ty, tur = h?.[2];
    if (this.git) { this.git += dt; tx = this.x + Math.sin(T * 1.7) * 60; ty = this.y - 170; if (this.a <= 0.004 && this.git > 0.5) return this.sil(); }
    else {
      const dx = h[0] - p.x, dy = h[1] - (p.y - 30), d = Math.hypot(dx, dy), m = 175; this.yakin = d < 210;
      if (d > 230) { tx = p.x + (dx / d) * m; ty = Math.min(p.y - 46 + (dy / d) * m * 0.7, h[1] < p.y - 60 ? 1e9 : groundY(s.L.pts, p.x + (dx / d) * m) - 30); } else { tx = h[0]; ty = h[1]; }
    }
    const u = Math.hypot(tx - this.x, ty - this.y), w = this.git ? 0 : clamp(1 - u / 60, 0, 1); this.kon = lerp(this.kon, this.yakin && !this.git ? w : 0, 1 - Math.exp(-dt * 1.6));
    // Uçuş düz değildir: iki ayrı salınım üst üste biner; konunca küçülür
    const g = lerp(17, tur === 'e' ? 1.2 : 2.6, this.kon), ox = Math.sin(T * 2.3) * g + Math.sin(T * 5.1 + 1) * g * 0.35, oy = Math.sin(T * 3.1 + 2) * g * 0.75 + Math.cos(T * 6.7) * g * 0.22;
    const ax = (tx + ox - this.x) * 7 - this.vx * 3.5, ay = (ty + oy - this.y) * 7 - this.vy * 3.5; this.vx = clamp(this.vx + ax * dt, -330, 330); this.vy = clamp(this.vy + ay * dt, -260, 260); this.x += this.vx * dt; this.y += this.vy * dt;
    // Işık: böcek soluk alır gibi yanıp söner. 'n' konunca yükselir, dolu kalır, sonra bırakır
    let e; if (tur === 'n' && this.kon > 0.4) { const q = T % 4.6; e = q < 0.9 ? q / 0.9 : q < 3.1 ? 1 : Math.max(0, 1 - (q - 3.1) / 0.8); e = 0.22 + 0.78 * e * e * (3 - 2 * e); } else e = 0.62 + 0.38 * Math.sin(T * 1.9) * Math.sin(T * 0.7 + 1);
    this.isik = lerp(this.isik, e, 1 - Math.exp(-dt * 7)); this.a = clamp(this.a + (this.git ? -dt / 1.5 : dt / 1.8), 0, 1);
    // Kız gösterdiği yere varınca bir kez parlar: evet, burası
    this.parla = Math.max(0, (this.parla || 0) - dt / 1.6); if (h && !this.git) { if (this.vx0 === undefined || Math.hypot(h[0] - this.vx0, h[1] - this.vy0) > 60) { this.vardi = false; this.vx0 = h[0]; this.vy0 = h[1]; } if (!this.vardi && this.kon > 0.45 && Math.hypot(this.x - p.x, this.y - p.y + 24) < 74) { this.vardi = true; this.parla = 1; this.oldu = true; } }
    this.izT = (this.izT || 0) + dt; if (this.izT > 0.03) { this.izT = 0; this.iz.push([this.x, this.y]); if (this.iz.length > 15) this.iz.shift(); }
  }
  ciz(c, zoom = 1) {
    if (!this.var || this.a <= 0) return; const a = this.a * this.a * (3 - 2 * this.a), k = this.isik, { x, y } = this; c.save(); c.globalCompositeOperation = 'lighter';
    // Çevresine düşen yumuşak ışık
    const pr = this.parla ** 1.5, R = 62 + 26 * k + 50 * pr, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,214,130,${(0.34 * k + 0.13 * pr) * a})`); g.addColorStop(0.28, `rgba(255,190,96,${(0.13 * k + 0.07 * pr) * a})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
    c.lineCap = 'round'; for (let i = 1; i < this.iz.length; i++) { const q = i / this.iz.length; c.strokeStyle = `rgba(255,206,120,${0.3 * q * q * a * k * (1 - this.kon * 0.8)})`; c.lineWidth = 1.7 * q; c.beginPath(); c.moveTo(...this.iz[i - 1]); c.lineTo(...this.iz[i]); c.stroke(); }
    const h = c.createRadialGradient(x, y, 0, x, y, 9); h.addColorStop(0, `rgba(255,246,214,${(0.5 + 0.5 * k) * a})`); h.addColorStop(0.3, `rgba(255,222,140,${0.6 * k * a})`); h.addColorStop(1, 'rgba(255,196,90,0)'); c.fillStyle = h; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill();
    // Kanat: uçarken titreyen iki yay, konunca kapanır
    const f = (1 - this.kon * 0.85) * (2.2 + 2 * Math.abs(Math.sin(this.t * 61))), yon = Math.sign(this.vx) || 1; c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(255,236,196,${0.42 * a})`; c.lineWidth = 0.7; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x + yon * 0.8, y - 1); c.quadraticCurveTo(x + q * 3 - yon, y - 2.5 - f, x + q * 2.2 - yon * 3, y - 0.8 - f * 0.4); c.stroke(); }
    c.fillStyle = `rgba(48,30,14,${0.6 * a})`; c.beginPath(); c.ellipse(x + yon * 1.9, y - 0.8, 1.35, 0.7, yon * 0.35, 0, 7); c.fill(); c.fillStyle = `rgba(255,248,220,${a * (0.55 + 0.45 * k)})`; c.beginPath(); c.ellipse(x - yon * 0.6, y + 0.1, 1.7, 1.15, yon * 0.3, 0, 7); c.fill(); c.restore();
  }
}
