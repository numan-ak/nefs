// Anlatım: tek anlatıcı, tek sıra. Söz doğduğu yerde duyulur, başlayan söz kesilmez, duyulan söz yinelenmez.
// Ekrandan ve sesten habersizdir: süreyi ses() söyler, yazıyı yaz() gösterir. Testte de aynı kod çalışır.
export const ONEM = { oda: 0, sahne: 1, oz: 2 }; // oz: itiraflar. Yerinde söylenemezse de kaybolmaz
const oku = (m) => Math.max(3, 1.7 + m.length * 0.06), enaz = (m) => 1.5 + m.length * 0.04;

export class Anlatim {
  constructor(o) { this.o = o; this.clk = 0; this.sifir(); }
  sifir() { this.sira = []; this.cur = null; this.bos = 0; this.duyulan = new Set(); this.o.yaz(''); }
  // m: söz. bek: doğması için geçecek süre. gecer: hâlâ doğru mu. omur: sırada en çok kaç saniye bekler
  de(m, { onem = 1, bek = 0, gecer = null, omur = onem === 2 ? 60 : 8, id = m, tur = 'ic', f = null, sure = 0 } = {}) {
    if (!m && !f || this.duyulan.has(id) || this.cur?.id === id || this.sira.some((q) => q.id === id)) return false;
    this.sira.push({ m, id, tur, onem, gecer, omur, f, sure, t: this.clk + bek }); return true;
  }
  duydu(id) { return this.duyulan.has(id); }
  bekleyen() { return this.sira.some((q) => q.t <= this.clk); }
  // Sahne değişti: sıradakiler düşer, itiraflar kalır. kes: süren söz de susar
  temizle(kes = false) { this.sira = this.sira.filter((q) => q.onem === 2); if (kes && this.cur) { this.cur = null; this.o.yaz(''); this.o.sus?.(); } }
  // Öldü: söylenen söz biter, bekleyen sıradan sözler düşer. Duyulmamış olan yeniden doğabilir
  oldu() { this.sira = this.sira.filter((q) => q.onem === 2); }
  adim(dt) {
    this.clk += dt; const T = this.clk;
    this.sira = this.sira.filter((q) => q.t > T || (T - q.t <= q.omur && (!q.gecer || q.gecer())));
    let s = null; for (const q of this.sira) if (q.t <= T && (!s || q.onem > s.onem || (q.onem === s.onem && q.t < s.t))) s = q;
    const c = this.cur; if (c) { if (T < (s ? Math.min(c.son, c.en) : c.son)) return; this.cur = null; this.bos = T + 0.25; if (c.tur === 'ic') this.o.yaz(''); }
    if (!s || T < this.bos) return;
    this.sira.splice(this.sira.indexOf(s), 1); this.duyulan.add(s.id); this.o.gunluk?.(s, T - s.t);
    if (s.tur === 'kart') { s.f(); this.cur = { ...s, son: T + s.sure, en: T + s.sure }; return; }
    const l = this.o.ses(s.m, s.tur); // sesin bittiği an, sıradaki söz için en erken andır
    this.cur = { ...s, bas: T, en: T + (l ? l + 0.3 : enaz(s.m)), son: T + (s.tur === 'fis' ? Math.max(l + 0.5, 2.2) : Math.max(l + 0.9, oku(s.m))) };
    if (s.tur === 'fis') this.o.fisilda(s.m, Math.max(l + 1.2, 3.4), l); else this.o.yaz(s.m);
  }
}
