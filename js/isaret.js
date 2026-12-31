// İşaret: uzun süre ilerleyemeyene duraklatma düğmesi ipucunu hatırlatır. Kendiliğinden bir şey söylemez
export const ESIK = { sure: 80, olum: 4, bos: 25 }; // saniye ve ölüm sayısı

// ── Takıldı mı? Yalnız geçen süreye değil, bir şeyin değişip değişmediğine bakar
export class Takilma {
  constructor(o = {}) { this.o = { ...ESIK, ...o }; this.oda = null; this.sifir(); }
  sifir() { this.t = 0; this.olum = 0; this.k = 0; this.kt = 0; this.ko = 0; this.bos = 0; }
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
    if (this.k !== 2 && (this.kt > this.o.sure || this.ko >= this.o.olum)) this.k = 2;
    return this.k;
  }
}
