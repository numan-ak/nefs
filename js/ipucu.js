// İpucu: elindeki aygıt neyse ondan söz eder. Klavye, oyun kolu, dokunmatik (düğmesiz) ve dokunmatik (düğmeli)
import { t } from './dil.js';
export const AYGIT = ['tus', 'kol', 'dokun', 'dugme'];
const ORTAK = (s) => [s, s, s, s], nefes = ['Shift tuşunu basılı tut.', '{N} düğmesini basılı tut.', 'Ekranın sağ yarısını basılı tut.', 'Nefes düğmesini basılı tut.'];
export const IPUCU = {
  hold: nefes, hide: nefes, sonnefes: ['Shift tuşunu basılı tut.', '{N} düğmesini basılı tut.', 'Dokun ve basılı tut.', 'Dokun ve basılı tut.'],
  sus: ['Dur. Shift tuşunu basılı tut.', 'Dur. {N} düğmesini basılı tut.', 'Dur. Ekranın sağ yarısını basılı tut.', 'Dur. Nefes düğmesini basılı tut.'],
  dur: ORTAK('Dur.'),
  swim: ORTAK('Nefesini tut, su gelsin. Yüz.'),
  walk: ['Ok tuşlarıyla yürü.', 'Sol çubukla yürü.', 'Solda sağa sürükle, yürü.', 'Solda sağa sürükle, yürü.'],
  zipla: ['Boşluk tuşuyla zıpla.', '{Z} düğmesiyle zıpla.', 'Sağda yukarı kaydır, zıpla.', 'Ok düğmesiyle zıpla.'],
  egil: ['Aşağı tuşunu basılı tut, eğil.', 'Çubuğu aşağıda tut, eğil.', 'Solda aşağı sürükle ve tut, eğil.', 'Solda aşağı sürükle ve tut, eğil.'],
  al: ['E tuşuyla al.', '{E} düğmesiyle al.', 'Sağa dokun, al.', 'El düğmesiyle al.'],
  grab: ['E tuşuyla al ve bırak. Kulbu çekmek için basılı tut.', '{E} düğmesiyle al ve bırak. Kulbu çekmek için basılı tut.', 'Sağa dokun, al ve bırak. Kulbu çekmek için basılı tutup sürükle.', 'El düğmesiyle al ve bırak. Kulbu çekmek için basılı tut.'],
  kol: ['E tuşuyla kolu çek.', '{E} düğmesiyle kolu çek.', 'Sağa dokun, kolu çek.', 'El düğmesiyle kolu çek.'],
  bin: ['E tuşuyla bin.', '{E} düğmesiyle bin.', 'Sağa dokun, bin.', 'El düğmesiyle bin.'],
  climb: ['Zıpla ve tutun. Yukarı tuşuyla tırman, boşlukla atla.', 'Zıpla ve tutun. Çubuğu yukarı it, tırman.', 'Yukarı kaydırıp tutun. Solda yukarı sürükle, tırman.', 'Zıpla ve tutun. Solda yukarı sürükle, tırman.'],
  indir: ['Dur, aşağı tuşunu basılı tut. Yükü indir.', 'Dur, çubuğu aşağıda tut. Yükü indir.', 'Dur, solda aşağı sürükle ve tut. Yükü indir.', 'Dur, solda aşağı sürükle ve tut. Yükü indir.'],
  kurek: ['Boşluk tuşunu basılı tut, küreği çek. Bırak, dönsün.', '{Z} düğmesini basılı tut, küreği çek. Bırak, dönsün.', 'Dokunup tut, küreği çek. Bırak, dönsün.', 'Dokunup tut, küreği çek. Bırak, dönsün.'],
  sofra: ORTAK('Sofranın yanına git.'), sofraotur: ORTAK('Sofranın başında dur.'),
  kapi: ['Kapı şimdi kilitli. Dün açıktı. Kapının önünde Shift tuşunu basılı tut.', 'Kapı şimdi kilitli. Dün açıktı. Kapının önünde {N} düğmesini basılı tut.', 'Kapı şimdi kilitli. Dün açıktı. Kapının önünde ekranın sağ yarısını basılı tut.', 'Kapı şimdi kilitli. Dün açıktı. Kapının önünde Nefes düğmesini basılı tut.'],
};
// Menüdeki özet: [tuş, ne yapar]
export const TUSLAR = [
  [['← →', 'yürü'], ['↑ ↓', 'tırman, eğil'], ['Boşluk tuşu', 'zıpla'], ['Shift', 'nefesini tut'], ['E', 'al, bırak, çek']],
  [['Sol çubuk', 'yürü, tırman, eğil'], ['{Z}', 'zıpla'], ['{N}', 'nefesini tut'], ['{E}', 'al, bırak, çek']],
  [['Solda sürükle', 'yürü, tırman, eğil'], ['Sağda kaydır', 'zıpla'], ['Sağa dokun', 'al, bırak'], ['Basılı tut', 'nefesini tut']],
  [['Solda sürükle', 'yürü, tırman, eğil'], ['Ok', 'zıpla'], ['El', 'al, bırak, çek'], ['Nefes', 'nefesini tut']],
];
const AD = { xbox: { Z: 'A', N: 'X', E: 'B' }, ps: { Z: '✕', N: '□', E: '○' } };
export class Aygit { // en son hangi aygıta dokunulduysa o
  constructor(dokun, degisti) { this.tur = dokun ? 'dokun' : 'tus'; this.ps = false; this.degisti = degisti; }
  sec(tur) { if (tur === this.tur) return; this.tur = tur; this.degisti(); }
  no(dugme) { return this.tur === 'kol' ? 1 : this.tur === 'dokun' ? (dugme ? 3 : 2) : 0; }
  ad(s) { const k = AD[this.ps ? 'ps' : 'xbox']; return s.replace(/\{([ZNE])\}/g, (_, q) => k[q]); }
  yaz(kind, dugme) { const q = IPUCU[kind]; return q ? this.ad(t(q[this.no(dugme)])) : ''; }
  ozet(dugme) { return TUSLAR[this.no(dugme)].map(([a, b]) => [this.ad(t(a)), t(b)]); }
}
// Oyun kolu: menülerde gezinir, oyunda duraklatır. Basılan düğmenin ilk karesini verir
export class Kol {
  constructor() { this.eski = new Set(); this.bek = 0; }
  oku(dt) {
    const n = new Set(); let pad = null; for (const g of navigator.getGamepads?.() || []) { if (!g || g.mapping !== 'standard') continue; g.buttons.forEach((b, i) => b.pressed && n.add(i)); const [x, y] = g.axes; if (Math.abs(x) > 0.5) n.add(x > 0 ? 15 : 14); if (Math.abs(y) > 0.5) n.add(y > 0 ? 13 : 12); if (n.size) pad = g; }
    this.bek = n.size ? this.bek + dt : 0; const yeni = [...n].filter((i) => !this.eski.has(i) || (i >= 12 && i <= 15 && this.bek > 0.45)); if (this.bek > 0.45) this.bek = 0.3; this.eski = n; return { yeni, tut: n, pad };
  }
}
