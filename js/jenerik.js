// Jenerik: göl sakinken akan yazılar. Basılı tutunca hızlanır; atlamak ayrı bir düğmedir, yanlışlıkla silinmez
import { t } from './dil.js';
const AKIS = [
  ['ad', 'Nefes'], ['tek', 'Bir Numan AK oyunu'],
  ['bas', 'Yazan, tasarlayan, kodlayan'], ['ad2', 'Numan AK'],
  ['bas', 'Müzik, anlatıcı ve fısıltı'], ['ad2', 'ElevenLabs ile üretildi'],
  ['bas', 'Doğa ve eşya sesleri'], ['ad2', 'Kenney'], ['not', 'Impact Sounds, RPG Audio'], ['ad2', 'OpenGameArt gönüllüleri'], ['not', 'rüzgâr, su, zincir, böcek, kuş, kalp'], ['ad2', 'ChrisWu132'], ['not', 'game-sound-effects derlemesi'],
  ['bas', 'Kızın soluğu, bölüm tınıları, sineğin vızıltısı'], ['ad2', 'bu oyun için kodla üretildi'],
  ['bas', 'Yürüyüş ve koşu'], ['ad2', 'CMU Graphics Lab'], ['not', 'Motion Capture Database'],
  ['bas', 'Yazı tipleri'], ['ad2', 'Alumni Sans, Alumni Sans Pinstripe'], ['not', 'The Alumni Sans Project Authors'], ['ad2', 'Amiri Quran'], ['not', 'The Amiri Project Authors'],
  ['ara', ''], ['bas', 'Yolda rastlananların kaynağı'],
  ['cift', 'Batan yıldız, ay ve güneş', 'En’âm, 76 ile 79'], ['cift', 'Balığın karnındaki üç karanlık', 'Enbiyâ, 87. Birinci Lem’a'], ['cift', 'Kuyu, zincir ve iki fare', 'Sekizinci Söz'], ['cift', 'Koca makineyi durduran sinek', 'Hac, 73'], ['cift', 'Örümceğin evi', 'Ankebût, 41'], ['cift', 'Yolu bilen karınca', 'Neml, 18'], ['cift', 'Eğilene çöken deve', 'Gâşiye, 17'], ['cift', 'İncir ve zeytin', 'Tîn, 1'], ['cift', 'Cevap verdikçe çoğalan fısıltı', 'Yirmi Birinci Söz'], ['cift', 'Canavar gösteren küçük fener', 'Yirmi Üçüncü Söz'], ['cift', 'Kurtaran çöküş', 'Bakara, 216'], ['cift', 'Kendiliğinden geri gelen nefes', 'Hicr, 29'], ['cift', 'Işığın kendisi', 'Nûr, 35'],
  ['bas', 'Uzak selamlar'], ['ad2', 'Hay bin Yakzan'], ['not', 'İbn Tufeyl'], ['ad2', 'Limbo'], ['not', 'Playdead'],
  ['ara', ''], ['fener', 'Bu fener'],
  ['bas', 'Teşekkürler'], ['ad2', 'Sofrayı kuranlara'], ['ad2', 'Yolda ışık bırakanlara'], ['ad2', 'Ve buraya kadar nefesini tutan sana'],
];
export class Jenerik {
  // au ses, o: { soz, sure, bitti }
  constructor(au, o) {
    this.o = o; this.au = au; this.t = 0; this.hiz = 1; this.u = 0; this.sor = 0; this.sure = o.sure || 78; const q = (this.kok = document.querySelector('#jenerik')), l = q.querySelector('.liste'); l.replaceChildren();
    for (const [k, a, b] of AKIS) { if (k === 'fener' && !o.soz) continue; const n = document.createElement(k === 'ad' ? 'h1' : 'p'); n.className = k; if (k === 'ad') n.innerHTML = 'nef<i class="e">e</i>s'; else if (k === 'cift') { const x = document.createElement('span'), y = document.createElement('span'); x.textContent = t(a); y.textContent = t(b); n.append(x, y); } else if (k === 'fener') { const x = document.createElement('small'); x.textContent = t(a); n.append(x, t(o.soz)); } else n.textContent = t(a); l.append(n); }
    this.l = l; q.hidden = false; q.classList.remove('soru'); void q.offsetWidth; q.classList.add('show'); q.querySelector('.ipucu').textContent = o.ipucu; q.querySelector('.atla').textContent = t('Atla'); this.sure = au.jenerik?.(this.sure) || this.sure; au.speak?.('Bir Numan Ak oyunu.', { gain: 0.95, far: 0.1, at: 4 }); this.yaz();
  }
  yaz() { const H = this.kok.clientHeight, h = this.l.offsetHeight, y = H * 0.78 - this.u * (h + H * 0.66); this.l.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`; }
  atla() { if (this.sor) { if (this.sor > 2.2) this.bit(); return; } this.u = 1; this.au.jenerikSon?.(); this.soruyaGec(0.6); }
  // Kaçış tuşu tek basışta silmez: önce düğmeyi gösterir, ikinci basış atlar
  sor2() { if (this.haz > this.t) return this.atla(); this.haz = this.t + 4; const b = this.kok.querySelector('.atla'); b.classList.add('hazir'); setTimeout(() => b.classList.remove('hazir'), 4000); }
  soruyaGec(bek) { this.sor = 0.001; this.bek = bek; this.kok.classList.add('soru'); }
  adim(dt, basili) {
    if (this.son) return; this.t += dt;
    if (!this.sor) { this.hiz += ((basili ? 5 : 1) - this.hiz) * Math.min(1, dt * 5); if (basili && this.t > 1) this.hizli = true; this.u = Math.min(1, this.u + (dt * this.hiz) / this.sure); this.yaz(); if (this.u >= 1) { if (this.hizli) this.au.jenerikSon?.(); this.soruyaGec(2.2); } return; }
    const e = this.sor; this.sor += dt; const an = (q) => e < q && this.sor >= q, s = this.kok.querySelector('.son'); // sessizlikte tek soru
    if (an(this.bek)) { s.textContent = t('Bu sabah sofranı kim kurdu?'); s.classList.add('show'); } if (an(this.bek + 0.8)) this.au.speak?.('Bu sabah sofranı kim kurdu?', { gain: 0.85 }); if (an(this.bek + 7.5)) s.classList.remove('show'); if (an(this.bek + 9)) this.bit();
  }
  bit() { if (this.son) return; this.son = true; this.au.jenerikSon?.(); const k = this.kok; k.classList.remove('show'); k.querySelector('.son').classList.remove('show'); setTimeout(() => { k.hidden = true; }, 900); this.o.bitti(); }
}
export const JENERIK_YAZI = [...new Set(AKIS.flatMap((q) => q.slice(1)).concat('Atla', 'Basılı tut, hızlansın.', 'Bu sabah sofranı kim kurdu?').filter(Boolean))];
