// Hikâye: hangi olayda, nerede, hangi söz. Her bölüm bir soruyla açılır, bir itirafla bağlanır; itiraflar tek bir arayıştır.
import { Anlatim, ONEM } from './anlatim.js';
const { oda, sahne, oz } = ONEM;
export const CH = ['Boşluk', 'Batanlar', 'Yük', 'Uyku', 'Yankı', 'Çark', 'Fısıltı', 'Keşke', 'Gölge', 'Çağrı'];
export const ASK = ['Bu evin sahibi kim?', 'Hangisi batmaz?', 'Kaç tane yeter?', 'Ne zamandır buradayım?', 'Benden önce kim geçti?', 'Bunu kim döndürüyor?', 'Bu ses kimin?', 'Başka türlü olabilir miydi?', 'Peşimdeki kim?', 'Kim çağırıyor?'];
// Bölümün sorusuna o yolda verilen cevap. Bölümler ekranında, yalnız geçilmiş bölümlerde görünür
export const ITIRAF = ['Kime teşekkür edeceğimi bilmiyordum.', 'Önce gökte parlayanları sandım.', 'Sonra topladıklarımı sandım. Ağırlaştılar.', 'Bir ara sormayı unuttum.', 'Nereye varsam, benden önce hazırlanmıştı.', 'Kendi kendine dönüyor dediler. İnandım.', 'Bir ses, sorma diyordu.', 'Geriye baktım. Orada da hazırlanmıştı.', 'Bir gün, sahibi benim sandım.', 'Aradığım ışıkla arıyormuşum.'];
// Bölüme girerken kartın altında söylenen itiraf. Yankı'nınki sofranın başında, Çağrı'nınki ışığın içinde söylenir
const GIRIS = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 5, 7: 6, 8: 7, 9: 8 };

// Gösterdiğini söylemez: görüntünün zaten anlattığı sözler susar. Kayıtları durur, buradan çıkan yeniden söylenir
const SUS = new Set(`Kapı kilitli.|Nefesimi tuttum. Su dünkü yerine çekildi.|Dün burada yürünüyormuş.|Dünkü köprü bugün yok.|Bir evden çıktım. Başka bir eve girdim sanki.|Suya güvendim. O da çekildi.|Eğilince geçiliyormuş.|Yukarıdan biri onu çağırdı.|Basamağım yukarıdan indi.|Açılan kapı da kapanıyor.|Giden geri geliyor. Kalan yok.|Battı.|O da battı.|Aradığım bunlar değilmiş.|Bir taş buldum. Kapıyı o açtı.|Ellerim boşken tutunabildim.|Ağır olan aşağı çekiyor.|İki elim de dolu.|İkincisini de aldım. Yetmedi.|Bu duvarlar ipliktenmiş.|Bunu da.|Evimi sırtımda götürürüm.|Ekmeği gördüm. Göndereni sormadım.|Az kalsın burada kalacaktım.|Bıraktığım, önümü de kapatıyormuş.|Elimde ne varsa o da kalmış.|Beni kaldıran, önceden çektiğim kolmuş.|Yaptığım bitmiyor. Sürüyor.|Biri bırakınca öteki tuttu.|Koştum. Yerimde saydım.|Taş gecikti. Ama vardı.|En ince ev, en çabuk yırtılanmış.|Kol çevrilmeden ip gelmiyor.|Kovaladıkça uzaklaşıyor.|Alkıştan uzaklaştıkça küçüldü.|Taşı bana o düşündürdü.|Ayak sesimden kaçtılar.|Ben susunca sustular.|Dünü ittim. Bugün kımıldadı.|İncir çekirdeği. Toz kadar.|Zeytin çekirdeği. Taş kadar katı.|Basamaklar günlere bölünmüş.|Yine benden önce kurulmuş.|İki günü birden tutamıyorum.|Bakmayınca geliyor.|Kaybolmamış. Saklanmış.|İki kişi olduk. Yine yetmedim.|Onu kendi kokumla kandırdım.|Sese gelen, aradığım değildi.|Başını kaldırdı. Beni görmedi.|Basamağı indiren de benmişim.|Işık damlanın değilmiş.|Kırılan damlaydı.|Ben eğildim, o çöktü.|O ne yaptıysa ben yapmadım.|Su dünde kalmış. Nefesim bende.|Eğilince yükseldim.|Duvarda bile soluklanacak yer hazırmış.|Yürüdüm, aynı yere vardım.|Sofra yine kurulmuş.|Kapı bu kez açık.|Aynı kandil. Aynı sofra.`.split('|'));

// Odadan çıkarken: [işaret, kaç birim sonra, söz]. Bulmacanın çözüldüğü yerde doğar, sonraki odaya taşmaz
const CIKIS = [
  ['pool1', 400, 'Nefesimi tuttum. Su dünkü yerine çekildi.'], ['pool2', 740, 'Dün burada yürünüyormuş.'], ['bridge2', -110, 'Dünkü köprü bugün yok.', (s) => !s.past],
  ['climb1R', 40, 'Bu kökü buraya kim sarkıttı?'], ['alcakR', -40, 'Eğilince geçiliyormuş.'], ['esikR', 40, 'Açılan kapı da kapanıyor.'], ['mound', -170, 'Giden geri geliyor. Kalan yok.'],
  ['load1', 420, 'Bir taş buldum. Kapıyı o açtı.', (s) => s.gates.find((g) => g.ids.includes('load1')).k > 0.5], ['load2R', 20, 'Ellerim boşken tutunabildim.'], ['hirsR', 60, 'Toplarken kapalıydı. Bırakınca açıldı.'], ['arzuR', 20, 'Gözümü indirince çekemedi.'],
  ['gafletR', -60, 'Az kalsın burada kalacaktım.'], ['wellR', -240, 'Zinciri bıraktım. Düşmedim.'],
  ['echo1', 320, 'Ardımda bir ben kaldı.', (s) => !!s.echo], ['echo5R', 20, 'Bıraktığım, önümü de kapatıyormuş.'], ['echo4R', 20, 'Elimde ne varsa o da kalmış.', (s) => !!s.echo], ['echo4R', 330, 'Dün yaptığım bugün tartıldı.'], ['asansR', 20, 'Beni kaldıran, önceden çektiğim kolmuş.'], ['asansR', 420, 'Yaptığım bitmiyor. Sürüyor.'],
  ['lockR', 20, 'Su kendiliğinden yükselmedi.'], ['swing2R', 20, 'Biri bırakınca öteki tuttu.'], ['beltR', -30, 'Koştum. Yerimde saydım.'], ['lateR', -40, 'Taş gecikti. Ama vardı.'], ['winchR', 20, 'Kol çevrilmeden ip gelmiyor.'],
  ['doubt1R', -180, 'Uçurum yoktu. Yalnız sesi vardı.'], ['giftR', 10, 'Taşı bana o düşündürdü.', (s, H) => H.tasAldi], ['karincaR', -10, 'Karınca yolu biliyor. Kim öğretti?'], ['siginR', 20, 'Cevap vermedim. Sustular.', (s) => s.vex < 0.05], ['doubt2R', 10, 'Arada doğru da söylüyor. İnanayım diye.'],
  ['wish1R', 20, 'Dünü ittim. Bugün kımıldadı.'], ['tohumR', 230, 'Dikmek bendendi. Büyütmek değil.'], ['ladderR', 20, 'Basamaklar günlere bölünmüş.'], ['wish2R', 20, 'Yetişemediğim yere biri yetişiyor.'],
  ['self3R', 20, 'Kendimi tarttım. Hafif geldim.'], ['yemR', 20, 'Onu kendi kokumla kandırdım.'],
  ['swim1R', -60, 'Su dünde kalmış. Nefesim bende.'], ['deepR', 10, 'Eğilince yükseldim.'], ['wall2', 20, 'Duvarda bile soluklanacak yer hazırmış.'], ['loop', 700, 'Doğru yoldaysam neden hiç bitmiyor?'],
];
// Odaya bağlı hatıra nesneleri: toplanmaz, yanından dünde geçilince tanınır
const ANI = ['Bir kayık. Suya varmadan önce bırakılmış.', 'Bir boncuk. Atkımla aynı renk.', 'Bir anahtar. Kapısına varmadan buldum.', 'Bir fotoğraf. Penceresinde kandil yanan bir ev.', 'Bir çıngırak. Kaybolan duyulsun diye.'];
export function yerler(L) {
  const M = L.marks, Y = CIKIS.filter(([k]) => M[k] !== undefined).map(([k, d, text, f]) => ({ x: M[k] + d, w: 300, text, f }));
  if (L.sahne?.son) Y.push({ x: L.sahne.son + 420, w: 300, text: 'Kendi kendine dönen hiçbir şey görmedim.' });
  return Y.sort((a, b) => a.x - b.x);
}

// Açık kırda ikinci sofra: dışarısı da bir ev gibi kurulmuş
const sofralar = (L) => L.sofralar.map((q) => (Math.abs(q.x - L.marks.bridge2 - 800) < 40 ? { ...q, text: 'Bir evden çıktım. Başka bir eve girdim sanki.' } : q));

export class Hikaye {
  // o: { ses, yaz, fisilda, soluk, kart, gunluk }. sim: o anki benzetim
  constructor(L, o) { this.L = L; this.o = o; this.A = new Anlatim(o); this.Y = yerler(L); this.S = sofralar(L); this.bolum = 0; this.dur = 0; }
  basla(sim, cp = -1) { this.s = sim; this.A.sifir(); this.dur = 0; this.tasAldi = this.disTas = this.kosBek = false; { const c = this.L.checkpoints, k = c[cp]?.ch || 1; this.bolum = k > 1 && c.findIndex((q) => q.ch === k) === cp ? k - 1 : k; } this.gec = cp >= 0 ? this.L.checkpoints[cp].x : -1e9; }
  de(m, o) { return SUS.has(m) ? undefined : this.A.de(m, o); }
  // Ölüyken ve sahne değişince geçersiz olan söz
  canli(f) { const s = this.s; return () => !s.dead && (!f || f(s)); }
  fis(m, o = {}) { const id = o.id || 'f' + m; if (this.A.duydu(id)) { this.o.soluk?.(); return; } this.de(m, { onem: 1.5, omur: 2.4, tur: 'fis', gecer: this.canli(), ...o, id }); }
  olay(e) {
    const s = this.s, p = s.p, L = this.L, M = L.marks, de = (m, o) => this.de(m, { gecer: this.canli(), ...o });
    switch (e.type) {
      // ilk ve son ev
      case 'pro': this.A.temizle(true); this.pn = e.n; break;
      case 'evortu': if (s.pro?.n === 1) { de('Üstümü örtmüşler.', { bek: 0.3 }); de('Kimse var mı?', { bek: 2.5, gecer: () => s.pro?.st !== 'cik' }); } else de('Aynı ev. Kandil hâlâ yanıyor.', { bek: 0.3 }); break;
      case 'evsoz': if (e.n === 2) { if (e.k === 'sofra') de('Sofra yine kurulmuş.'); if (e.k === 'cagir') de('Kapı bu kez açık.'); } else if (e.k === 'sofra') de('Sofra kurulmuş. Ekmek hâlâ sıcak.'); break;
      case 'evdene': if (s.pro?.n === 1) de('Kapı kilitli.', { onem: 1.5, gecer: () => s.pro?.st === 'ev' && s.pro.kapi < 0.4 && !s.past }); break;
      case 'evfener': de('Üstünde adım yazıyor.'); break;
      case 'evdon': if (e.n < 4) de(['Çıktım. Yine içerideyim.', 'Aynı kandil. Aynı sofra.', 'Demek dışarısı yokmuş.'][e.n - 1], { onem: 1.5 }); break;
      case 'pst': if (e.st === 'cik') this.A.temizle(); if (e.st === 'son') { this.A.temizle(); [[2.6, 'Ev dediğim, bu değilmiş.'], [6.6, 'Kandil güneşmiş. Sofra yeryüzü.'], [11.2, 'Bütün yol O’nun evindeymişim.']].forEach(([bek, m]) => this.de(m, { bek, onem: oz })); } break;
      // seslenen ve cevap. Yalancı, ışık doğunca koşturur, sahne ışığı yanınca yükseltir
      case 'isikvur': this.A.temizle(); this.fis('Yüksel. Hepsi sana bakıyor.', { bek: 0.3 }); break;
      case 'whisper': if (L.sky && e.text === 'Koş! Batmadan yetişirsin!' && p.x < L.sky.x1 && s.gok.i < 0) { this.kosBek = true; break; } if (e.text === 'Yüksel. Hepsi sana bakıyor.') break; this.fis(e.text, { id: `f${e.text}${L.rooms.findLast((q) => q.x0 <= p.x)?.id}` }); break;
      case 'vexilk': de('Cevap verdikçe çoğalıyorlar.'); break;
      case 'dagit': if (e.ilk) de('Ben susunca sustular.', { bek: 0.4 }); break;
      // Batanlar
      case 'hold': if (p.x > M.yard - 60 && p.x < M.yardR + 20) de('Suya güvendim. O da çekildi.', { onem: oda, bek: 0.5 }); this.bak = 0; break;
      case 'taskondu': if (e.i === 1 && M.late === undefined) de('Taş gecikti. Ama vardı.', { onem: oda, bek: 0.5 }); if (e.i === 7) de('Bastığım her yere bir taş konmuş.', { onem: oda }); break;
      case 'elsoz': de(['Kapıyı biri açtı. Kimse yoktu.', 'Yukarıdan biri onu çağırdı.', 'Basamağım yukarıdan indi.'][e.n - 1], { bek: [1.5, 0.9, 0.7][e.n - 1] }); break;
      case 'yikildi': if (s.ezdi) de('Beni ezen, yolumu açtı.', { bek: 1.5 }); break;
      case 'sky': this.gok(e); break;
      // Yük ve Uyku
      case 'handsfull': de('İki elim de dolu.', { onem: oda }); break;
      case 'yuvaGir': this.A.temizle(); de('Buldum. Burası kendi evim.', { onem: 1.5 }); break;
      case 'yuvaIp': de('Bu duvarlar ipliktenmiş.'); break;
      case 'yuvaCok': de('Sığındığım ev beni tutamadı.', { onem: 1.5, bek: 0.5 }); break;
      case 'yukal': if (e.n >= 0) de(['Bunu bırakamam.', 'Bunu da.', 'Evimi sırtımda götürürüm.'][e.n]); break;
      case 'yukzor': de('Taşıyamıyorum.'); break;
      case 'yuksor': de('Gitmiyor. Arkamda bir şey kaldı.'); break;
      case 'yukhafif': de('Sal ikimizi de taşıyormuş.', { bek: 0.3 }); de('Baştan beri.', { bek: 3.4 }); break;
      case 'salgit': de('İpi çeken kimdi?', { bek: 0.4 }); break;
      case 'yut': this.A.temizle(true); break;
      case 'belly': this.fis('Çırpın! Daha hızlı!', { bek: 7.2, omur: 4, gecer: () => !!s.belly }); break;
      case 'tasiniyor': de('Yutan değilmiş. Taşıyanmış.', { onem: 1.5 }); break;
      case 'bellyout': this.de('Kimse yoktu. Yine de biri beni duydu.', { bek: 1.2, onem: oz }); break;
      case 'cling': de('Buranın sahibi! Duyuyor musun?', { bek: 1.2, onem: 1.5, gecer: this.canli(() => p.state === 'cling') }); break;
      // Çark
      case 'kapti': de('Koca makine bir sineğe yenildi.', { bek: 0.4 }); break;
      case 'kacti': if (e.n === 4) de('Kovaladıkça uzaklaşıyor.', { onem: oda }); break;
      case 'yirtildi': de('En ince ev, en çabuk yırtılanmış.', { bek: 0.3 }); break;
      case 'san': if (e.k === 2) de('Demek sahibi yokmuş.', { bek: 0.3, onem: 1.5 }); else if (e.k === 1) de('Buldum. Sahibi benmişim.', { onem: 1.5 }); break;
      case 'alkisbas': this.A.temizle(); de('Buldum. Sahibi benmişim.', { bek: 0.5, onem: 1.5 }); break;
      case 'sansoz': de('Alkışlanan benmişim.', { gecer: this.canli(() => !this.A.duydu('Alkışlayan da benmişim.')) }); break;
      case 'dondu': this.de('Alkışlayan da benmişim.', { bek: 0.9, onem: oz }); break; // sahnenin anahtarı: hemen ölen de duyar
      case 'dagildi': de('Alkıştan uzaklaştıkça küçüldü.', { bek: 0.3 }); break;
      // Fısıltı ve Keşke
      case 'kacis': de('Ayak sesimden kaçtılar.', { onem: oda }); break;
      case 'kokler': if (Math.abs(p.x - e.x) < 130) de('Düştüm sandım.', { bek: 0.5 }); break;
      case 'zeminindi': if (e.on || this.A.duydu('Düştüm sandım.')) de('İndirilmişim.', { bek: 0.4 }); break;
      case 'cozul': this.A.temizle(); break;
      case 'pick': { const q = s.kefe; this.disTas = !(q && p.x > q.x - 4 && p.x < q.x + q.w + 4); if (M.gift && p.x > M.gift - 60 && p.x < M.giftR) this.tasAldi = true; } if (e.soy) de(e.soy === 'incir' ? 'İncir çekirdeği. Toz kadar.' : 'Zeytin çekirdeği. Taş kadar katı.'); break;
      case 'stonehit': { const q = s.kefe; if (this.disTas && q && e.x > q.x - 4 && e.x < q.x + q.w + 4 && q.d >= q.max - 1) de('İkincisini de aldım. Yetmedi.', { bek: 0.3 }); } break;
      case 'dikti': if (e.soy === 'zeytin') de('Meyvesini görmeyecek biri de dikermiş.'); break;
      case 'filiz': de('Bugün dikersem yarına yetişmez.'); break;
      case 'buyur': if (e.soy === 'incir') { de('Koca ağaç bu tozun içinde yazılıymış.', { bek: 1.2 }); de('O yazıyı ben yazmadım.', { bek: 5 }); } break;
      case 'ikigun': de('İki günü birden tutamıyorum.', { onem: oda }); break;
      case 'yuz': if (e.n === 4) this.A.temizle(); de(['Annemin yüzü.', 'Baktıkça gidiyor.', 'Bakmayınca geliyor.', 'Gözleri ne renkti?', 'Yüzünü unuttum.', 'Kaybolmamış. Saklanmış.', 'Benim unuttuğumu unutmayan biri var.'][e.n], { onem: e.n >= 4 ? 1.5 : 1 }); break;
      case 'tartildi': de('Dün yaptığım bugün tartıldı.', { bek: 0.3 }); break;
      // Gölge
      case 'plate': if (e.on && s.shade && p.x > M.self1 && p.x < M.self1 + 700 && Math.abs(p.x - e.x) > 70) de('Kaçtığım, kapıyı tutuyormuş.'); break;
      case 'kulak': case 'hirla': if (p.x > M.kapan && p.x < M.kapanR) de('Sese gelen, aradığım değildi.', { onem: oda }); break;
      case 'tired': de('Nefes alıyor. Benim gibi.'); break;
      case 'lamp': this.de('Elimde yalnız küçük bir fener vardı.', { onem: oz }); break;
      case 'lampoff': de('Canavar değillermiş. Fenerim küçükmüş.', { bek: 3, onem: 1.5 }); break;
      case 'butun': this.A.temizle(true); this.de('Peşimdeki de benmişim.', { bek: 2, onem: oz }); break;
      case 'elsoz2': de(['Aşağıdaki benim. O gün.', 'O kolu çeken benmişim.', 'Başını kaldırdı. Beni görmedi.', 'Basamağı indiren de benmişim.', 'Peki benim kapımı kim açtı?'][e.n - 1], { bek: e.n === 2 ? 0.4 : 0, onem: e.n === 5 ? 1.5 : 1 }); break;
      case 'damla': if (e.n === 0) de('Güneş bir damlaya sığmış.', { onem: 1.5 }); else if (e.n === 1) de('Kırılan damlaydı.'); else { if (e.n === 2) de('Güneş bir damlaya sığmış.', { onem: 1.6 }); de(['', '', 'Işık damlanın değilmiş.', 'Hepsi aynı güneşi gösteriyor.', 'Bendeki ışık da onunmuş.'][e.n]); } break;
      // Çağrı
      case 'bindi': de('Ben eğildim, o çöktü.', { bek: 0.9 }); break;
      case 'atti': de('O ne yaptıysa ben yapmadım.'); break;
      case 'indi': if (L.deve && p.x > L.deve.x0) de('Canavar sandığım, beni taşıdı.'); break;
      case 'loop': if (e.n === 1) { de('Yürüdüm, aynı yere vardım.'); de('Kimse var mı?', { bek: 4.4, id: 'kimse2', gecer: this.canli(() => !s.san && !s.sandi.has(2)) }); } break;
      case 'nefesin': de('Ben durdum. Nefesim durmadı.'); break;
      case 'sanbit': if (e.k === 2) de('Demek onu biri veriyor.', { bek: 0.5 }); break;
      case 'sondu': if (e.i === 2) this.fis('Koş! Batmadan yetişirsin!', { bek: 0.9, id: 'fgece', gecer: this.canli(() => p.x < (L.gece.x1 || 1e9)) }); break;
      case 'sabah': this.de('Aradığım ışıkla arıyormuşum.', { bek: 2.2, onem: oz }); break;
      case 'akintitasi': de('Çırpınınca kaçtı. Durunca taşıdı.', { bek: 3.4 }); break;
      case 'memory': de(ANI[e.id], { onem: 1.2 }); break;
      case 'death': this.A.oldu(); break;
    }
  }
  // Batanlar: sözler göğün hâline bağlıdır, geç kalan söylenmez
  gok(e) {
    const s = this.s, L = this.L, ic = () => !s.dead && s.p.x > L.sky.x0 - 80 && s.p.x < L.sky.x1 + 200, de = (m, bek, f) => this.de(m, { bek, gecer: () => ic() && (!f || f()) });
    if (e.to === 0 && this.kosBek) { this.kosBek = false; this.fis('Koş! Batmadan yetişirsin!', { bek: 0.2, id: 'fsky' }); }
    if (e.to >= 0 && e.to < 3) de(['Bir ışık. Evin sahibi bu olmalı.', 'Bu daha parlak. Aradığım bu.', 'Bu hepsinden büyük. Bu batmaz.'][e.to], 0.9, () => s.gok.i === e.to || s.gok.i === undefined);
    else if (e.from === 0) de('Battı.', 0.2); else if (e.from === 1) de('O da battı.', 0.2);
    else if (e.from === 2) { this.de('Batanları sevemedim.', { bek: 1.5, onem: oz }); this.de('Aradığım bunlar değilmiş.', { bek: 4.4, onem: oz }); } else if (e.to === 3) de('Batmayan biri olmalı.', 1.6);
  }
  bolumAc(ch) {
    if (ch <= this.bolum) return false; this.bolum = ch; this.A.temizle(); const i = GIRIS[ch];
    this.de('', { id: 'kart' + ch, tur: 'kart', onem: 3, omur: 60, sure: 2.1, f: () => { this.o.kart(ch); if (i !== undefined) this.de(ITIRAF[i], { onem: oz, bek: 2.1 }); } }); return true;
  }
  // Her kare: yere bağlı sözler, sofralar, vicdan, balığın karnı
  adim(dt) {
    const s = this.s, L = this.L, p = s.p, A = this.A;
    if (!s.pro && !s.dead) {
      const c = L.chapters.filter((q) => q.x <= p.x).length; if (c > this.bolum && !this.S.some((q) => q.text && q.x > p.x - 60 && q.x < p.x + 130 && !A.duydu(q.text))) this.bolumAc(c); // sınırda sofra varsa kart onu bekler
      if (s.belly) { const b = s.belly, ic = { gecer: () => !!s.belly, onem: 1.5 }; if (b.t > 1.8) this.de('Üç karanlık. Gece, deniz, balığın karnı.', ic); if (b.strug > 7) this.de('Dursan?', { ...ic, onem: 1 }); }
      else if (!s.finale && !s.san) {
        for (const q of this.Y) if (p.x > q.x && p.x < q.x + q.w && q.x > this.gec - 5 && (!q.f || q.f(s, this))) this.de(q.text, { onem: oda, omur: 99, gecer: this.canli(() => p.x > q.x - 60 && p.x < q.x + q.w) });
        for (const q of this.S) if (q.text && Math.abs(p.x - q.x) < 70 && Math.abs(p.y - q.y) < 60) this.de(q.text, { onem: q.text === ITIRAF[4] ? oz : 1, gecer: this.canli(() => Math.abs(p.x - q.x) < 260) });
        if (s.drow > 0.35) this.uyu || (this.uyu = true, this.fis('Uyu. Daha çok vakit var.')); else this.uyu = false;
        if (M0(L, 'pressR') && s.past && p.x > L.marks.pocket2 - 40 && p.x < L.marks.pressR + 60) this.de('Dün de dönüyormuş. Kim çeviriyor?', { onem: oda, gecer: this.canli(() => p.x < L.marks.pressR + 260) });
        if (s.shade && p.x > L.marks.self3 && p.x < L.marks.self3R && p.ground && s.scales.some((q) => p.ride === q.B || (p.x > q.B.x && p.x < q.B.x + q.B.w && Math.abs(p.y - q.B.y) < 4))) this.de('İki kişi olduk. Yine yetmedim.', { bek: 0.3, gecer: this.canli(() => p.x < L.marks.self3R) });
        if (s.kefe && p.ground && s.kefe.d >= s.kefe.max - 1 && p.x > s.kefe.x + 4 && p.x < s.kefe.x + s.kefe.w - 4) this.de('Ağır olan aşağı çekiyor.', { onem: oda, bek: 0.6 });
        // vicdan yalnız durana sorar
        this.dur = p.ground && Math.abs(p.vx) < 5 && !s.past && !A.cur && !A.bekleyen() ? this.dur + dt : 0;
        if (this.dur > 1.9) { const q = L.quiet.find((z) => p.x > z.x0 && p.x < z.x1); if (q) this.de(q.text, { onem: 1 }); }
      }
    }
    A.adim(dt);
  }
}
const M0 = (L, k) => L.marks[k] !== undefined;
