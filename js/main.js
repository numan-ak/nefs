import { buildLevel } from './level.js';
import { Sim, K, DUR } from './sim.js';
import { Renderer } from './render.js';
import { Audio } from './audio.js';
import { VIEW, olc, tamEkran, kur, kurulu } from './ekran.js';
import { Input } from './input.js';
import { Epilogue, WORDS } from './epilogue.js';
import { net } from './net.js';
import { kiyilar } from './menu.js';
import { Aygit, Kol, IPUCU } from './ipucu.js';
import { Jenerik } from './jenerik.js';
import { Takilma } from './isaret.js';
import { dil, t, sayi, ilkDil, dilSec, topla } from './dil.js';
import { Hikaye, CH, ASK, ITIRAF } from './hikaye.js';

const $ = (q) => document.querySelector(q);
const store = { get() { try { return JSON.parse(localStorage.getItem('nefs4') || '{}'); } catch { return {}; } }, set(v) { try { localStorage.setItem('nefs4', JSON.stringify(v)); } catch { /* özel pencere */ } } };
// Eski sürümden yalnız ayarları taşı; bölümler değiştiği için ilerleme yeniden başlar
const old = (() => { try { const o = JSON.parse(localStorage.getItem('nefes3') || '{}'); return { vol: o.vol ?? 0.9, long: !!o.long, toggle: !!o.toggle }; } catch { return {}; } })();
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sv = { cp: -1, best: -1, mem: [], cared: [], called: [], ses: true, intro: false, done: false, code: null, vol: 0.9, long: false, toggle: false, calm: rm, told: false, flow: 1, wait: true, btn: false, tam: true, yol: true, ...old, ...store.get() };
const keep = () => store.set(sv);

dilSec(ilkDil(sv.dil));
const L = buildLevel(), maxCp = L.checkpoints.length - 1;
const okCp = (v, m = maxCp) => (Number.isInteger(v) ? Math.max(-1, Math.min(m, v)) : -1);
// Yol iki kez yeniden kuruldu. Eski kayıt noktası, yeni yolda aynı odanın aynı yerine taşınır
const SURUM = 11, YOL = { 9: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 10, 11, 11, 12, 13, 13, 14, 15, 16, 17, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 30, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 44, 45, 46, 47, 48, 49, 50, 51, 52, 54, 55, 56, 58, 59, 60, 60, 61, 62, 63, 64, 65, 66, 64, 67, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87], 10: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 48, 49, 50, 51, 52, 53, 54, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 83, 83, 84] };
const tasi = (cp, v) => { cp = okCp(cp, 999); for (const k of [9, 10]) if ((v || 9) <= k && cp >= 0) cp = YOL[k][Math.min(cp, YOL[k].length - 1)]; return okCp(cp); };
if (sv.v !== SURUM) { sv.cp = tasi(sv.cp, sv.v); sv.best = tasi(sv.best, sv.v); sv.v = SURUM; }
for (const k of ['mem', 'cared', 'called']) if (!Array.isArray(sv[k])) sv[k] = [];
sv.cp = okCp(sv.cp); sv.best = Math.max(sv.cp, okCp(sv.best));
let evT = 0, vexT = 0, titleT = 0, hideFade = 0, hold1 = 0, jen = null, sim, mode = 'title', acc = 0, last = 0, T = 0, epi = null, visit = 0, agir = 0, epiGec = null;
const kare = []; // son karelerin süreleri: ortancaya bakılır, tek takılma çözünürlüğü düşürmez
const newSim = (cp) => { const L9 = buildLevel(); L9.izim = sv.izim; sim = new Sim(L9, { cp, memories: sv.mem.filter((m) => m >= 0 && m < 5), longBreath: sv.long, cared: sv.cared, called: sv.called }); return sim; };
newSim(sv.cp);
const R = new Renderer($('#c'), sim), au = new Audio(), inp = new Input($('#ui'));
R.q = sv.q ? Math.min(1, sv.q * 1.08) : matchMedia('(pointer: coarse)').matches ? 0.88 : 1; R.resize();
au.vol = sv.vol; au.mute = !sv.ses; inp.toggle = sv.toggle; R.calm = sv.calm ? 0 : 1; R.updateT = 0; R.onBreath = (inn, e) => au.breath(inn, e * 0.8); R.freed = !!sv.freed; R.onHit = (k) => au.strike(k); R.girl.onReach = (k) => au.reach(k); R.yuvaSes = (q) => { if (Math.random() < 0.5) au.smp(q.tur === 'tugla' ? 'tas' : 'tahta', 0.35, { rate: 0.55 + Math.random() * 0.3, pan: (q.x - sim.p.x) / 300 }); }; R.onBird = (b) => au.flutter((b.x - sim.p.x) / 300);

// ── Yardımcılar
let toastT; const toast = (m, ms = 4600) => { const q = $('#toast'); q.textContent = t(m); q.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => q.classList.remove('show'), ms); };
const ayg = new Aygit(inp.isTouch || matchMedia('(pointer: coarse)').matches, () => { hints(); const k = shown; if (k && k !== 'ad') { shown = null; drop(k); } }), kol = new Kol();
const say = (m) => { const l = $('#line'); if (m) { l.textContent = t(m); const v = !epi && mode === 'play' && R.view?.(); l.classList.toggle('ust', !!v && !sim.pro && (sim.p.y - R.vy) / v.h > 0.74 || (!!v && sim.p.x > L.marks.el2 && sim.p.x < L.marks.el2 + 1100)); } l.classList.toggle('show', !!m); l.classList.toggle('golde', !!epi); };
// Bütün sözler tek anlatıcıdan geçer (anlatim.js); neyin nerede söyleneceği hikaye.js'tedir. Saati yalnız oyun sürerken işler
let focus = 1; const H = new Hikaye(L, { ses: (m) => au.speak(m), yaz: say, fisilda: (m, d, l) => { if (!l) au.lie(Math.min(16, 4 + m.length / 3 | 0)); R.whisper(t(m), d); }, soluk: () => au.whisper(), kart: (c) => { card(CH[c - 1], ASK[c - 1]); if (c > 1) { au.song(false, c - 1); R.pass(c - 1); } if (c === 6) au.siren(); } });
// Ekranda okunacak bir şey varken dünya yumuşakça ağırlaşır
const flow = (dt) => { focus += ((sv.wait && H.A.cur ? 0.68 : 1) - focus) * Math.min(1, dt * 3.5); return (sim.pro ? 0.92 * Math.max(0.8, focus) : K.PACE * focus) * sv.flow * hush(); };
// Vuruş anında zaman kısa süre ağırlaşır
// Göl geçilirken akşam olur: balığın karnına gece girilir
const aksam = () => { const q = L.chase; if (!q || sim.belly || sim.p.x < q.x0 || sim.p.x > q.x1 + 30) return 1; const k = Math.min(1, (sim.p.x - q.x0) / 950); return 1 - 0.3 * k * k * (3 - 2 * k); };
const hush = () => (sim.dead ? (sim.dead < 0.3 ? 0.42 : 0.92) : 1);
setTimeout(() => fetch('snd/soz.mp3?v=28').catch(() => {}), 600); // ilk cümle hazır olsun
// Nefes tutulunca su çekilir, bırakılınca geri dolar; içinde yüzülen sularda tersi olur
const suSesi = (tut) => { const w = L.waters.find((q) => !q.her && sim.p.x > q.x0 - 260 && sim.p.x < q.x1 + 260 && Math.abs((q.top ?? 0) - sim.p.y) < 420); if (w) au.can(tut !== !!w.inv ? 'cekil' : 'dolar', 0.55, { at: 0.1, bus: au.air }); };
const buzz = (p) => { if (inp.isTouch && !sv.calm) navigator.vibrate?.(p); };
addEventListener('pointerdown', () => { if (epi) epi.press = true; }); addEventListener('pointerup', () => { if (epi) epi.press = false; });
const setTouch = () => { ayg.sec('dokun'); if (inp.isTouch) return; inp.isTouch = true; if (mode === 'play') pads(); hints(); };
// Düğmesiz oyun varsayılandır; isteyen ayarlardan düğmeleri açar
function pads() { const on = inp.isTouch && mode === 'play'; $('#touch').hidden = !on; $('#pad').hidden = !on || sv.btn; $('#touch').classList.toggle('free', !sv.btn); }
addEventListener('pointerdown', (e) => (e.pointerType === 'touch' ? setTouch() : ayg.sec('tus')), true); addEventListener('keydown', () => ayg.sec('tus'), true); if (matchMedia('(pointer: coarse)').matches) inp.isTouch = true;
function hints() { $('#keys').replaceChildren(...ayg.ozet(sv.btn).map(([a, b]) => { const q = document.createElement('span'), k = document.createElement('kbd'); k.textContent = a; q.append(k, b); return q; })); if (jen) $('#jenerik .ipucu').textContent = t('Basılı tut, hızlansın.'); }
hints();
const count = () => { $('#count').textContent = net.world.lights > 0 ? dil.ad === 'en' ? net.world.lights === 1 ? 'One lantern is burning on the water.' : `${sayi(net.world.lights)} lanterns are burning on the water.` : `Suda ${sayi(net.world.lights)} fener yanıyor.` : ''; };

const el = (tag, o = {}, ...kids) => { const n = Object.assign(document.createElement(tag), o); for (const k of ['textContent', 'placeholder']) if (o[k]) n[k] = t(o[k]); n.append(...kids.map((k) => (typeof k === 'string' ? t(k) : k))); return n; };
// ── Menü: nefes halkası ve suyun üstünde duran sözcükler
let mh = { auto: false, k: 0 }; const hintAt = {};
function su(w, list) { w.replaceChildren(...list.map(([act, label]) => { const q = el('button', { textContent: label }); q.dataset.a = act; q.dataset.t = t(label); return q; })); }
function menu() {
  const paused = mode === 'pause', tekrar = paused && !sim.finale && !sim.belly && !sim.pro && !sim.san; au.menu?.(!paused, chIndex()); $('#menu').hidden = false; $('#menu').classList.remove('going'); $('#sub').hidden = true; $('#touch').hidden = $('#pad').hidden = $('#b-pause').hidden = true; mh = { auto: false, k: 0 }; $('#breath').style.setProperty('--k', 0); $('#ui').classList.add('hush');
  $('#breath-l').textContent = t(paused ? 'Oyuna dön' : sv.cp >= 0 ? 'Devam et' : 'Başla'); $('#breath-s').textContent = paused && !sim.pro ? t(CH[chIndex()]) : ''; $('#word').classList.toggle('tam', !sv.told); $('#count').hidden = paused; count(); hints();
  const bas = sv.cp >= 0 ? [['bastan', 'Baştan başla']] : []; su($('#wire'), paused ? [['hint', 'İşaret'], ...(tekrar ? [['again', 'Yeniden dene']] : []), ['chapters', 'Bölümler'], ...bas, ['settings', 'Ayarlar'], ['title', 'Ana menü']] : [['chapters', 'Bölümler'], ...bas, ['settings', 'Ayarlar'], ...(net.online ? [['device', 'Başka cihaz']] : []), ['jenerik', 'Jenerik'], ['dil', dil.ad === 'en' ? 'Türkçe' : 'English']]);
}
const chIndex = () => Math.max(0, L.chapters.filter((c) => c.x <= sim.p.x).length - 1);
function play() {
  $('#ui').classList.remove('hush');
  au.menu?.(false); au.start(); $('#menu').hidden = $('#sub').hidden = $('#fin').hidden = $('#end').hidden = true; $('#b-pause').hidden = false; mode = 'play'; pads(); inp.clear(); R.fadeT = 1; document.activeElement?.blur?.();
  sor(false); if (sv.tam) tamEkran.iste(true);
}
// Girişte bir kez sorar: ana ekrana ekleyeyim mi
function sor(on) { const k = $('#kur'); if (!on) { k.classList.remove('show'); return; } if (mode !== 'title' || !kur.sorulur()) return; $('#kur-m').textContent = t(kur.mobil ? 'Nefes’i ana ekranına ekleyeyim mi?' : 'Nefes’i bilgisayarına yükleyeyim mi?'); $('#kur-a').textContent = t('Simgesinden tam ekran açılır, bağlantı olmadan da oynanır.'); $('#kur-e').hidden = false; $('#kur-s').textContent = t('Şimdi değil'); k.classList.add('show'); }
async function ekle() { if (kur.ios) { const pay = `<svg class="pay" viewBox="0 0 24 24" role="img" aria-label="${t('Paylaş')}"><path d="M12 15V3M8 6.5 12 2.6l4 3.9M8 10H5.5v11h13V10H16"/></svg>`; $('#kur-m').innerHTML = dil.ad === 'en' ? `Tap ${pay}` : `${pay} simgesine dokun`; $('#kur-a').innerHTML = t('Aşağı kaydır, <b class="ek">Ana Ekrana Ekle</b> satırını seç. Apple bunu yalnız senin yapmana izin veriyor.'); $('#kur-e').hidden = true; $('#kur-s').textContent = t('Tamam'); $('#kur').classList.add('show'); return; } sor(false); await kur.ekle(); }
$('#kur-e').addEventListener('click', ekle); $('#kur-s').addEventListener('click', () => { kur.ertele(); sor(false); }); kur.onHazir = () => setTimeout(() => sor(true), 1600); if (kur.ios) kur.onHazir();
// Giriş: karanlıkta iki cümle. Sonra ilk sahne: kandili yanan, sofrası kurulu ev
function prologue() {
  mode = 'intro'; au.menu?.(false); $('#menu').hidden = true; $('#ui').classList.remove('hush'); R.fade = 0; R.fadeT = 0; const id = [], at = (t, f) => id.push(setTimeout(f, t));
  const done = () => { if (mode !== 'intro') return; id.forEach(clearTimeout); removeEventListener('pointerdown', done); removeEventListener('keydown', done); say(''); newSim(-1); R.setSim(sim); H.basla(sim, -1); sim.startPro(1); play(); };
  at(1600, () => { addEventListener('pointerdown', done); addEventListener('keydown', done); });
  au.bekle(5000).then(() => { if (mode !== 'intro') return; at(700, () => au.breath(true, 0.4)); at(1500, () => { say('Uyandığımda bir evdeydim.'); au.speak('Uyandığımda bir evdeydim.'); }); at(5300, () => say('')); at(6000, () => { say('Kimin evi olduğunu bilmiyordum.'); au.speak('Kimin evi olduğunu bilmiyordum.'); }); at(9800, () => say('')); at(10300, done); });
}
// Ad: nefes belirir, ortadaki e söner, geriye nefs kalır. En sonda e yeniden yanar
function title() { titleT = T + 7.4; const d = $('#drop'), h = $('#drop-how'), en = dil.ad === 'en'; h.textContent = ''; d.classList.remove('small'); d.classList.add('show', 'full'); setTimeout(() => { if (en) h.textContent = 'nefes, breath. nefs, the self.'; d.classList.remove('full'); }, 2600); setTimeout(() => { R.fadeT = 1; }, 4300); setTimeout(() => d.classList.remove('show'), 6600); }
// Dokununca halka kendiliğinden dolar: kız nefesini tutar, dünya dün olur, oyun başlar
function breathTick(dt) {
  if (mode !== 'title' || $('#menu').hidden) return; const on = mh.auto;
  mh.k = on ? Math.min(1, mh.k + dt / 1.5) : 0; $('#breath').style.setProperty('--k', mh.k); $('#menu').classList.toggle('going', on);
  for (let i = 0; i < Math.max(1, Math.round((dt * K.PACE) / K.DT)); i++) sim.step({ x: 0, hold: on }); sim.events.splice(0).forEach((e) => (e.type === 'hold' || e.type === 'release') && onEvent(e));
  if (mh.k >= 1) { mh = { auto: false, k: 0 }; if (sv.tam) tamEkran.iste(true); sor(false); if (sv.cp < 0 && !sv.intro) prologue(); else { H.basla(sim, sv.cp); play(); } }
}
$('#breath').addEventListener('click', () => { au.start(); if (mode === 'pause') play(); else mh.auto = true; });
function wake() { sv.told = sv.intro = true; keep(); newSim(-1); R.setSim(sim); R.cam.init = false; R.fade = 0; H.basla(sim, -1); }
// En baştan: açılış da yeniden oynar. Açılmış bölümler durur
// Yolculuğa ait izler: eşyalar, seçimler, cevap verilen çağrılar
const yeniYol = () => { sv.mem = []; sv.cared = []; sv.called = []; sv.freed = R.freed = false; };
function bastan() { sv.cp = -1; sv.intro = false; yeniYol(); keep(); au.start(); $('#sub').hidden = true; $('#b-pause').hidden = true; geriOyna = false; isaretVer(false); tk.y = -1; tk.sifir(); drop(null); newSim(-1); R.setSim(sim); R.cam.init = false; if (sv.tam) tamEkran.iste(true); sor(false); prologue(); }
function begin(cp) { tk.y = -1; tk.sifir(); newSim(cp); H.basla(sim, cp); R.setSim(sim); R.cam.init = false; R.fade = 0; play(); }
function pause() { if (mode !== 'play' || sim.ended) return; mode = 'pause'; menu(); $('#breath').focus({ preventScroll: true }); }
// Takılan oyuncuya tek kelime: duraklatma düğmesi parlar, altında İşaret yazar. Yol açılınca söner
const tk = new Takilma(), isr = el('span', { className: 'isr', textContent: 'İşaret' }); let geriOyna = false, isrOda = null; $('#b-pause').append(isr);
function isaretVer(on) { const b = $('#b-pause'); if (b.classList.contains('isaret') === on) return; b.classList.toggle('isaret', on); b.setAttribute('aria-label', t(on ? 'İşaret' : 'Duraklat')); if (on) { isr.textContent = t('İşaret'); au.bowl(12, 0.06); } }
function yolGoster(dt) {
  if (!sv.yol || sim.pro || sim.finale || sim.san || sim.belly || sim.sleep || sim.ended) return isaretVer(false);
  const i = inp.read(); isaretVer(tk.adim(sim, dt, !!(i.x || i.y || i.jump || i.hold || i.act)) === 2);
}
function isareteBas() { pause(); if (mode !== 'pause') return; if (isrOda === tk.oda) hintAt[tk.oda] = Math.min(3, (hintAt[tk.oda] || 1) + 1); isrOda = tk.oda; geriOyna = true; tk.k = 0; tk.kt = tk.ko = 0; isaretVer(false); sub('hint'); $('#sub .back').focus({ preventScroll: true }); }
function sub(kind) {
  const b = $('#sub-body'), ad = (m) => { $('#sub-ad').textContent = t(m); }; b.replaceChildren(); $('#menu').hidden = true; $('#sub').hidden = false; $('#sub').className = 'panel ' + kind; $('#sub').scrollTop = 0;
  if (kind === 'chapters') {
    ad('Bölümler'); const git = (cp) => { sv.cp = cp; keep(); au.start(); au.hold(); if (cp < 0 && !sv.told) bastan(); else begin(cp); };
    kiyilar(b, { names: CH, asks: ASK, conf: ITIRAF, cps: CH.map((_, i) => (i ? L.checkpoints.findIndex((c) => c.ch >= i + 1) : -1)), best: sv.best, done: sv.done, now: sim.pro ? 0 : chIndex(), git, kiz: sim.p.ground && !sim.dead && !sim.pro && !sim.belly && R.girl.q ? (c) => { c.translate(-sim.p.x, -sim.p.y); R.girl.draw(c, sim, '#070b0d', '#b32a27', { d: [0.6, -0.5], c: 'rgba(255,226,170,.5)', skin: '#4a3222', cloth: '#1b1612', far: '#14100d' }); } : null });
  } else if (kind === 'bastan') {
    ad('Baştan başla'); b.append(el('p', { textContent: 'Hikâye evde uyandığın andan yeniden başlar. Kaldığın yer silinir, açtığın bölümler yerinde kalır.' }), el('button', { className: 'solid', id: 'bastan', textContent: 'Baştan başla', onclick: bastan }));
  } else if (kind === 'hint') {
    const rm2 = sim.pro ? null : [...L.rooms].reverse().find((q) => q.x0 <= sim.p.x), n = Math.min(rm2 ? rm2.h.length : 0, (hintAt[rm2?.id] ||= 1));
    ad(rm2 ? rm2.name : sim.pro ? 'Ev' : 'Yol'); b.append(...(sim.pro ? [sim.pro.n === 2 ? 'Sofranın başında dur.' : ayg.yaz('kapi', sv.btn)] : rm2 ? rm2.h.slice(0, n) : ['Yol sağa doğru. Önüne çıkanın üstünden zıpla.']).map((t) => el('p', { className: 'sign', textContent: t })));
    if (rm2 && n < rm2.h.length) b.append(el('button', { className: 'solid', textContent: 'Bir işaret daha', onclick: () => { hintAt[rm2.id] = n + 1; sub('hint'); } }));
  } else if (kind === 'settings') {
    ad('Ayarlar');
    const vol = el('input', { type: 'range', id: 's-vol', min: 0, max: 1, step: 0.05, value: sv.vol, oninput: () => { sv.vol = +vol.value; au.setVol(sv.vol); keep(); } }); b.append(el('label', { className: 'row' }, el('span', { textContent: 'Ses' }), vol));
    const fl = el('input', { type: 'range', id: 's-flow', min: 0.7, max: 1.3, step: 0.05, value: sv.flow, oninput: () => { sv.flow = +fl.value; keep(); } }); b.append(el('label', { className: 'row' }, el('span', {}, 'Oyun hızı', el('small', { textContent: 'Sola çektikçe her şey ağırlaşır.' })), fl));
    b.append(el('div', { className: 'row' }, el('span', {}, 'Yazı dili', el('small', { textContent: 'Ses Türkçe kalır.' })), el('button', { className: 'solid', id: 's-dil', textContent: dil.ad === 'en' ? 'Türkçe' : 'English', onclick: () => { const g = geriOyna; cevir(); sub('settings'); geriOyna = g; $('#s-dil').focus(); } })));
    const chk = (k, ad, d, f) => { const c = el('input', { type: 'checkbox', id: 's-' + k, checked: sv[k], onchange: () => { sv[k] = c.checked; f(c.checked); keep(); } }); b.append(el('label', { className: 'row' }, el('span', {}, ad, el('small', { textContent: d })), c)); };
    if (kur.var()) b.append(el('div', { className: 'row' }, el('span', {}, kur.mobil ? 'Ana ekrana ekle' : 'Bilgisayara yükle', el('small', { textContent: 'Simgesinden açılır, bağlantı olmadan da oynanır.' })), el('button', { className: 'solid', textContent: 'Ekle', onclick: () => ekle() })));
    if (tamEkran.destek && !kurulu) chk('tam', 'Tam ekran', 'Oynarken bütün ekranı kaplar.', (v) => { if (!v) tamEkran.iste(false); });
    if (inp.isTouch) chk('btn', 'Düğmeler', 'Kapalıyken: solda sürükle, sağda yukarı kaydır zıpla, dokun al, basılı tut nefesini tut.', () => {});
    chk('ses', 'Sesli cümleler', 'Seslenen ve iç ses. Kapatırsan yalnız yazıyla görünür.', (v) => { au.mute = !v; });
    chk('yol', 'İşaret önerisi', 'Uzun süre takılırsan duraklatma düğmesi parlar. Basınca ipucu açılır.', () => {});
    chk('wait', 'Yazıda yavaşla', 'Okunacak bir cümle varken dünya ağırlaşır.', () => {});
    chk('long', 'Uzun nefes', 'Nefes süresi neredeyse iki katına çıkar.', (v) => { sim.opts.longBreath = v; });
    chk('toggle', 'Nefesi tek basışta tut', 'Bir basışta nefes tut, ikinci basışta bırak.', (v) => { inp.toggle = v; inp.tog = false; });
    chk('calm', 'Sakin görüntü', 'Sarsıntı ve dalgalanma kapanır.', (v) => { R.calm = v ? 0 : 1; });
  } else {
    ad('Başka cihazda sürdür');
    if (!net.online) { b.append(el('p', { textContent: 'Bunun için oyunun sunucusuna bağlı olman gerekiyor. İlerlemen yine de bu cihazda saklanıyor.' })); return; }
    const out = el('p', { className: 'code', textContent: sv.code || '' }), mk = el('button', { className: 'solid', textContent: sv.code ? 'Kodu güncelle' : 'Kod al', onclick: async () => { try { const r = await sync(true); out.textContent = r.code; toast('İlerlemen bu koda kaydedildi.'); } catch { toast('Sunucuya ulaşılamadı. Biraz sonra yeniden dene.'); } } });
    b.append(el('p', { textContent: 'Bu kodu telefonunda ya da bilgisayarında gir, kaldığın yerden devam et.' }), out, el('div', {}, mk));
    const inpt = el('input', { type: 'text', id: 'code', maxLength: 6, autocomplete: 'off', placeholder: 'KOD' }); inpt.setAttribute('aria-label', t('Devam kodu'));
    b.append(el('form', { className: 'row', style: 'justify-content:flex-start;flex-wrap:wrap', onsubmit: async (e) => { e.preventDefault(); const code = inpt.value.trim().replace(/[iı]/g, 'I').toUpperCase(); if (code.length !== 6) return toast('Kod altı karakter olmalı.'); try { const r = await net.load(code); Object.assign(sv, { cp: tasi(r.cp, r.v || 10), best: tasi(r.best, r.v || 10), mem: r.mem, cared: r.cared || [], called: r.called || [], done: r.done, code: r.code, told: true }); keep(); toast('İlerlemen alındı.'); begin(sv.cp); } catch (x) { toast(x.status === 404 ? 'Bu kodla bir kayıt bulunamadı.' : 'Sunucuya ulaşılamadı. Biraz sonra yeniden dene.'); } } }, inpt, el('button', { className: 'solid', textContent: 'Devam et' })));
  }
}
async function sync(force) { if (!net.online || (!sv.code && !force)) return null; const r = await net.save({ v: SURUM, cp: sv.cp, best: sv.best, mem: sv.mem, cared: sv.cared, called: sv.called, done: sv.done }, sv.code || undefined); sv.code = r.code; keep(); return r; }
const geri = () => { if (geriOyna) { geriOyna = false; play(); } else { const k = $('#sub').className.split(' ')[1]; menu(); ($(`#wire [data-a=${k}]`) || $('#breath')).focus({ preventScroll: true }); } };
function kiyi() { $('#fin').hidden = $('#ayet').hidden = true; $('#ayet').classList.remove('on'); for (const q of $('#ayet').children) q.classList.remove('show'); au.sonBit(); mode = 'title'; if (epi) { sv.cp = -1; yeniYol(); } epi = null; H.A.sifir(); drop(null); keep(); newSim(sv.cp); R.setSim(sim); R.cam.init = false; R.fade = 0; menu(); $('#breath').focus({ preventScroll: true }); }
$('#ui').addEventListener('click', (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a || mh.auto) return; if (a === 'back') geri(); else if (a === 'dil') { cevir(); menu(); $('#wire [data-a=dil]').focus(); } else if (a === 'again') { restart(); play(); } else if (a === 'title') kiyi(); else if (a === 'jenerik') jenerikAc(); else sub(a); });
// Jenerik: sonda kendiliğinden akar, menüden ve bitişten de izlenir. Arkasında sakin göl
function jenerikAc(soz) {
  const menuden = !epi; au.start(); au.menu?.(false); $('#menu').hidden = $('#fin').hidden = true; $('#ui').classList.add('hush'); drop(null);
  if (menuden) { mode = 'jenerik'; epi = new Epilogue(R, new Set(), net.world.recent, {}); } epi.sakin(); epi.yazi = true; R.fade = 0; R.fadeT = 1; epi.press = false; const mine = epi;
  jen = new Jenerik(au, { soz, ipucu: t('Basılı tut, hızlansın.'), bitti: () => { jen = null; mine.yazi = false; if (epi !== mine) return; if (menuden) { epi = null; mode = 'title'; R.fade = 0; R.fadeT = 1; R.cam.init = false; menu(); $('#wire [data-a=jenerik]')?.focus({ preventScroll: true }); } else fin(); } });
}
$('#jenerik .atla').addEventListener('click', () => jen?.atla());
// Basılı kalan ya da panel açılırken basılan tuş, yeni açılan düğmeyi kendiliğinden seçmez
let acildi = 0; for (const q of ['#end', '#fin']) new MutationObserver(() => { if (!$(q).hidden) acildi = T; }).observe($(q), { attributeFilter: ['hidden'] });
addEventListener('keydown', (e) => { if (['Enter', 'Space'].includes(e.code) && e.target.closest?.('#end,#fin,#jenerik') && (e.repeat || T - acildi < 0.8)) e.preventDefault(); }, true);
function fin(ilk) {
  $('#fin').hidden = false; if (ilk !== undefined) finSoz = ilk; $('#fin-stats').textContent = finSoz && net.world.lights > 11 ? (dil.ad === 'en' ? `With yours, ${sayi(net.world.lights)} lanterns are on the water.` : `Suda seninle birlikte ${sayi(net.world.lights)} fener var.`) : ''; // gölde zaten on kadar fener yanar; daha azını söylemek görüntüyle çelişir
  su($('#fin nav'), [['jenerik', 'Jeneriği izle'], ['title', 'Kıyıya dön']]); $('#fin nav button:last-child').focus({ preventScroll: true });
}
let finSoz = null;
// Menülerde gezinme: ok tuşları ve oyun kolu aynı yoldan
function gez(d, dikey) {
  if (jen) return false; const w = ['#sub', '#menu', '#end', '#fin'].map($).find((q) => !q.hidden); if (!w || mode === 'play' || mode === 'intro') return false; const q = [...w.querySelectorAll('button,input')].filter((n) => !n.disabled && n.offsetParent), a = document.activeElement, i = q.indexOf(a);
  if (a?.type === 'range' && !dikey) { d > 0 ? a.stepUp() : a.stepDown(); a.dispatchEvent(new Event('input')); return true; } q[i < 0 ? 0 : (i + d + q.length) % q.length]?.focus(); return true;
}
function kolMenu(dt) {
  const { yeni, pad } = kol.oku(dt); if (!yeni.length) return; if (pad) ayg.ps = /playstation|dualshock|dualsense|054c/i.test(pad.id); ayg.sec('kol');
  for (const b of yeni) { if (b === 9) { if (mode === 'play') pause(); else if (mode === 'pause') { geriOyna = false; play(); } } if (mode === 'play' || mode === 'intro') continue; if (b >= 12 && b <= 15) gez(b === 13 || b === 15 ? 1 : -1, b < 14); else if (b === 1) { if (jen) jen.sor2(); else if (!$('#sub').hidden) geri(); else if (mode === 'pause') play(); } else if (b === 0 && !jen && !(epi && $('#end').hidden && $('#fin').hidden)) (document.activeElement !== document.body ? document.activeElement : $('#breath'))?.click(); }
}
// Yazı dili: hazır yazılar yerinde değişir, menü yeniden kurulur
function cevir() { sv.dil = dil.ad === 'en' ? 'tr' : 'en'; keep(); try { const u = new URL(location); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); } } catch { /* adres değişmedi */ } dilSec(sv.dil); $('#kur').classList.remove('show'); hints(); count(); act(); }
function restart() { if (sim.finale || sim.belly || sim.pro) return; sim.spawn(); R.setSim(sim); R.cam.init = false; R.fade = 0; R.fadeT = 1; }
$('#b-pause').addEventListener('click', () => (tk.k === 2 && $('#b-pause').classList.contains('isaret') ? isareteBas() : pause()));
addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'KeyP') { if (e.target.matches?.('input')) return; if (jen) { if (!e.repeat) jen.sor2(); } else if (mode === 'play') pause(); else if (!$('#sub').hidden) geri(); else if (mode === 'pause') play(); }  if (e.code === 'KeyR' && mode === 'play' && !sim.dead) restart();
  if (mode === 'title' && $('#sub').hidden && !e.repeat && !e.target.closest?.('button,input') && ['Enter', 'Space', 'ShiftLeft', 'ShiftRight'].includes(e.code)) { e.preventDefault(); $('#breath').click(); } });
addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code]; if (!d || e.target.type === 'text' || (e.target.type === 'range' && !/Up|Down/.test(e.code))) return; if (gez(d, /Up|Down/.test(e.code))) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (au.on) au.c.suspend(); } else { last = 0; if (au.on) au.c.resume(); } });
addEventListener('resize', () => { olc(); R.resize(); }); tamEkran.onCikis = () => pause();

// ── Benzetimden gelen olaylar ses, titreşim ve parçacığa dönüşür
function onEvent(e) {
  const p = sim.p; au.olay?.(e, sim); if (mode === 'play') H.olay(e);
  switch (e.type) {
    case 'hold': R.switchTime(true); au.hold(); suSesi(true); buzz(12); break;
    case 'release': R.switchTime(false); au.release(e.left); suSesi(false); break;
    case 'gasp': au.gasp(); buzz([30, 40, 30]); break;
    case 'jump': au.jump(); break;
    case 'land': if (e.v > 60) { if (e.wet > 4) au.step(e.look, e.wet); else au.landing(e.v, e.look); if (e.v > 150) { R.girl.land = R.girl.land0 = Math.max(0.14, Math.min(0.36, e.v * 0.0008 + Math.abs(p.vx) * 0.0004)); if (e.v > 200) if (e.wet < 3) R.burst('dust', p.x, p.y, 6, { v: 34, spread: 2.8, r: 2.4 }); } } break;
    case 'hard': au.thud(0.55); buzz(30); R.shake = 2.5; R.burst('dust', p.x, p.y, 12, { v: 60, spread: 3, r: 2.8 }); break;
    case 'mantle': au.mantle(); break;
    case 'splash': au.splash(0.7); R.poke(p.x, 130, 3); R.burst('drop', p.x, p.y - 30, 14, { v: 130 }); break;
    case 'thud': au.can('sandko', Math.min(1, e.v / 420)); au.thud(Math.min(0.9, e.v / 520)); R.shake = Math.min(5, e.v / 110); R.burst('dust', e.x, p.y, 10, { v: 60, w: 50, r: 3, spread: 3 }); R.burst('chip', e.x, p.y - 3, 5, { v: 90, w: 30, r: 1.2, life: 1.2 }); break;
    // ilk ve son sahne
    case 'pro': hideFade = 0; R.cam.init = false; R.fade = e.n === 2 ? 1 : 0; R.fadeT = 1; R.girl.scarf.init = R.girl.braid.init = false; R.girl.q = null; drop(null); break;
    case 'phold': au.hold(); buzz(12); break;
    case 'evdogrul': au.breath(true, 0.5); au.smp('kumas', 0.3); break;
    case 'evortu': au.can('ortu', 0.8) || au.smp('kumas', 0.6); buzz(8); break;
    case 'evdene': au.can('mandal', 0.7) || au.smp('zincir', 0.2, { rate: 1.2 }); buzz([10, 40, 14]); break;
    case 'evac': au.can('kapi', 0.7) || au.gate(true); break;
    case 'evcarp': au.can('carp', 0.35) || au.thud(0.5); break;
    case 'evgec': au.breath(true, 0.4); break;
    case 'prel': au.release(0.6); break;
    case 'evsoz': if (e.k === 'sofra') au.can('kase', 0.5); break;
    case 'evfener': au.bowl(12, 0.1); au.can('feneral', 0.8) || au.smp('zincir', 0.14, { rate: 1.5 }); buzz(20); R.burst('spark', e.x, p.y - 40, 8, { v: 40, r: 0.9, life: 0.8, spread: 5 }); break;
    case 'evdon': R.fade = 0; R.fadeT = 1; R.cam.init = false; R.girl.scarf.init = R.girl.braid.init = false; break;
    case 'pst': if (e.st === 'cik') { drop(null); setTimeout(() => { hideFade = 1; }, 1500); } else if (e.st === 'son') { drop(null); au.song(false, 9); [0, 7, 12, 19, 24].forEach((q, i) => au.bowl(q, 0.15, { at: 1 + i * 1.1 })); } break;
    case 'basla': hideFade = 0; R.fade = 0; hold1 = 1; wake(); R.fadeT = 0; title(); sim.p.face = -1; setTimeout(() => { au.gasp(); H.de('Dönüp baktım. Ev yoktu.', { bek: 0.7, onem: 2 }); }, 4300); setTimeout(() => { sim.elBak = 3.4; }, 7600); setTimeout(() => { card(CH[0], ASK[0]); hold1 = 0; }, 9800); break;
    // eğilme, vesvese, gaflet, arzu, kürsü, çağrı
    case 'egil': au.smp('kumas', 0.1); break;
    case 'bound': au.whisper(); au.lie(9); R.shake = 4; buzz([40, 30, 40]); break;
    case 'sigin': au.bowl(12, 0.16); au.bowl(19, 0.09, { at: 0.2 }); au.flutter(0); R.flash = 0.12; break;
    case 'vexilk': vexT = 6; break;
    case 'dagit': au.flutter(0); au.bowl(12, 0.12); vexT = 0; for (let i = 0; i < 16; i++) R.burst('smoke', p.x + (i % 2 ? 1 : -1) * (10 + i * 3), p.y - 12 - (i % 5) * 7, 1, { v: 70, r: 1.5, life: 0.8, w: 8, spread: 6 }); break;
    // canlılar
    case 'dikti': au.smp('cim', 0.3, { rate: 0.7 }); au.bowl(7, 0.08); buzz(14); R.burst('dust', e.x, p.y, 8, { v: 34, r: 2, w: 16 }); break;
    case 'filiz': au.smp('cim', 0.2); break;
    case 'soktu': au.smp('cim', 0.3, { rate: 0.8 }); break;
    case 'buyur': if (!au.can('agac', 0.8)) { au.creak(); au.smp('kayis', 0.25, { rate: 0.6 }); } [0, 4, 7, 12].forEach((q, i) => au.bowl(q, 0.09, { at: 0.2 + i * 0.3 })); R.shake = 3; buzz([20, 60, 20, 60, 30]); break;
    case 'taskondu': if (!au.can('blok', 0.5, { i: e.i % 3 })) au.smp('tas', 0.34, { rate: 0.55 + (e.i % 3) * 0.06, lp: 2600 }); au.bowl([0, 3, 7, 10, 12][e.i % 5], 0.045); R.burst('dust', e.x, L.kopru.y + 8, 4, { v: 24, r: 1.6, w: 26 }); buzz(6); break;
    case 'itti': au.smp('caba', 0.32); au.smp('zincir', 0.16, { rate: 0.6 }); buzz(18); break;
    case 'birakti': au.can('savrul', 0.35 + 0.6 * e.k) || au.hit('lowpass', 300, 1, 0.5 * e.k, 0.2, 0.6, { to: 120 }); au.smp('solver', 0.3 * e.k); buzz([14, 30, 30]); R.burst('dust', p.x + p.face * 6, p.y, 6, { v: 40, r: 1.8, spread: 3 }); R.girl.gust(p.face, 0.8 * e.k); break;
    case 'sonuna': au.creak(); au.smp('zor', 0.4); buzz(40); break;
    case 'degdi': au.can('blok', 0.5 + 0.5 * e.k, { rate: 0.8 }); au.thud(0.5 + 0.7 * e.k); au.smp('zincir', 0.5, { rate: 0.55 }); if (e.k > 0.6) au.smp('cakil', 0.5, { at: 0.15, rate: 0.6 }); R.shake = 2 + 7 * e.k; buzz(30 + 40 * e.k); R.burst('dust', e.x, e.y, 8 + 14 * e.k, { v: 40 + 70 * e.k, w: 20, r: 3 }); if (e.k > 0.6) R.burst('chip', e.x, e.y, 9, { v: 90, w: 14, life: 1.4 }); break;
    case 'yikildi': au.can('yikim', 1); au.thud(1.5); au.duck(0.25, 0.9); for (let i = 0; i < 5; i++) au.smp('tas', 0.6 - i * 0.08, { at: 0.03 + i * 0.09, rate: 0.5 + i * 0.05 }); au.smp('maden', 0.6, { rate: 0.5 }); au.smp('cakil', 0.5, { at: 0.35, rate: 0.6 }); R.shake = 12; buzz([90, 40, 60]); R.burst('dust', e.x, e.y, 34, { v: 130, w: 40, r: 4, spread: 3 }); R.burst('chip', e.x, e.y, 18, { v: 170, w: 30, life: 1.6 }); break;
    case 'kapti': R.shake = 4; if (!au.can('dur', 0.9)) { au.lever(); au.creak(); setTimeout(() => au.thud(0.9), 500); } break;
    case 'takildi': au.can('ag', 0.5, { rate: 1.3 }) || au.smp('kayis', 0.3, { rate: 1.5 }); break;
    case 'dustu': au.pick(3); break;
    case 'oturdu': au.plate(true); au.bowl(12, 0.16); buzz(30); R.shake = 2; break;
    case 'yirtildi': au.can('ag', 0.9) || au.smp('kayis', 0.3, { rate: 1.4 }); break;
    case 'kacis': au.smp('fis', 0.12, { rate: 2 }); break;
    case 'devecok': if (!au.can('cok', 0.9)) { au.smp('kumas', 0.4, { rate: 0.5 }); au.thud(0.5); } R.burst('dust', e.x, sim.L.deve.y, 16, { v: 40, w: 90, r: 3 }); break;
    case 'bindi': au.smp('kayis', 0.3); au.can('deve', 0.5, { at: 0.7 }); break;
    case 'haber': au.smp('kumas', 0.2, { rate: 0.7 }); au.can('deve', 0.7); if (e.tur !== 'alcak') au.hit('bandpass', 300, 0.7, 0.5, 1.4, 3.2, { to: 900 }); break;
    case 'atti': au.gasp(); au.thud(0.7); buzz(80); R.shake = 5; break;
    case 'uyku': au.duck(0.25, 4); break;
    case 'ayik': au.thud(0.3); R.flash = 0.2; break;
    case 'kapildi': au.bowl(19, 0.14); buzz(40); break;
    case 'eaten': au.roar(0.7); au.strike('bite'); R.burst('smoke', e.x, e.y - 16, 14, { v: 60, r: 3, life: 1.2, spread: 6 }); break;
    case 'cared': sv.cared = [...sim.cared]; keep(); if (e.kind === 'kus') { au.smp('kayis', 0.3); setTimeout(() => au.flutter(0.2), 350); R.free = { x: e.x, y: p.y - 6, t: 0 }; } else au.memory(); break;
    case 'cagri': au.call(e.i); R.callT = 0; break;
    case 'cevap': au.call(e.i, 0.6); sv.called = [...sim.called]; keep(); R.flash = 0.1; break;
    case 'beast': au.roar(1); R.shake = 6; buzz(60); break;
    case 'cling': au.hit('bandpass', 1500, 5, 0.4, 0.002, 0.3); for (let i = 0; i < 40; i++) setTimeout(() => sim.p.state === 'cling' && au.hit('bandpass', 2400 + (i % 2) * 900, 8, 0.16, 0.002, 0.05, { pan: i % 2 ? 0.4 : -0.4 }), 700 + i * 640); break;
    case 'letgo': au.snap(); break;
    case 'lamp': au.bowl(24, 0.08); break;
    case 'lampoff': au.hit('highpass', 2600, 1, 0.4, 0.001, 0.25); R.burst('chip', e.x + 8, p.y - 6, 8, { v: 60, r: 1 }); setTimeout(() => { au.song(false); R.flash = 0.25; }, 1500); break;
    case 'crack': au.smp('maden', 0.3, { rate: 1.3 }); au.hit('bandpass', 1100, 3, 0.3, 0.001, 0.12); au.hit('highpass', 2500, 1, 0.14, 0.001, 0.2); R.burst('dust', e.x, e.y + 10, 5, { v: 24, w: 30 }); break;
    case 'collapse': au.thud(0.7); au.smp('maden', 0.5, { rate: 0.7 }); au.smp('cakil', 0.3, { at: 0.2, rate: 0.7 }); au.hit('lowpass', 700, 0.7, 0.5, 0.01, 0.7, { to: 120 }); R.shake = 4; R.burst('dust', e.x, e.y + 6, 16, { v: 50, w: e.w, r: 3 }); R.burst('chip', e.x, e.y + 6, 10, { v: 60, w: e.w, life: 1.5 }); break;
    case 'doom': au.creak(); R.shake = 2; break;
    case 'ezdayan': au.smp('kalas', 0.3, { rate: 0.7, len: e.sure }); au.breath?.(true, 0.7); buzz(40); R.shake = 3; break;
    case 'ezcok': au.thud(1.5); au.can('blok', 1, { rate: 0.7 }); au.smp('dal', 0.5, { at: 0.01, rate: 0.8, len: 0.5 }); au.duck(0.12, 1.8); buzz([90, 30, 50]); R.shake = 13; R.burst('dust', e.x, e.y, e.w > 100 ? 40 : 24, { v: 130, w: e.w, r: 3.6, spread: 3 }); R.burst('chip', e.x, e.y - 3, 7, { v: 90, w: 40 }); break;
    case 'ezson': au.thud(0.7); au.smp('dal', 0.3, { rate: 0.62, len: 0.5 }); au.breath?.(false, 0.5); buzz(30); R.shake = 4; R.burst('dust', e.x, e.y, 8, { v: 40, w: 46, r: 2.4, spread: 3 }); break;
    case 'doomhit': au.thud(1.5); au.smp('maden', 0.8, { rate: 0.5 }); au.duck(0.2, 1.2); R.shake = 14; R.burst('dust', e.x, p.y, 40, { v: 120, w: 330, r: 4, spread: 3 }); break;
    case 'creak': au.creak(); break;
    case 'snap': au.snap(); R.burst('chip', e.x, e.y, 8, { v: 70, r: 1.4, life: 1.4 }); break;
    case 'crsplash': au.splash(Math.min(1, e.v / 300)); R.poke(e.x, 60 + e.v * 0.4, 4); R.burst('drop', e.x, e.y, 16, { v: 60 + e.v * 0.4, w: 44, r: 1.9 }); break;
    case 'grab': au.rope?.(e.kind, 1); buzz(16); R.shake = 1; break;
    case 'letrope': au.rope?.('off', 0.6); break;
    case 'put': au.put?.(); buzz(10); break;
    case 'stonehit': au.put?.(Math.min(1, e.v / 260)); R.burst('dust', e.x, p.y, 4, { v: 30, r: 2, spread: 3 }); break;
    case 'grip': if (e.demir) { au.smp('demir', 0.12, { rate: 0.7, lp: 1400 }); au.smp('zincir', 0.2, { rate: 0.7 }); } else au.rope?.('wood', 0.7); buzz(10); break;
    case 'slide': au.smp('cakil', 0.26, { rate: 0.7 }); break;
    case 'sikisti': au.can('carp', 0.55, { rate: 1.2 }); au.creak(); au.smp(e.tas ? 'tas' : 'kalas', 0.5, { at: 0.05, rate: 0.8 }); R.shake = 2.5; buzz(24); R.burst('dust', e.x, e.y - 10, 8, { v: 50, w: 26, r: 2.2 }); if (!e.tas) R.burst('chip', e.x, e.y - 30, 7, { v: 80, w: 22, life: 1.1 }); break;
    case 'kulak': au.can('aslan', 0.12, { rate: 1.25, lp: 900 }); break;
    // Yukarıdaki: ilkinde sesi duyarsın, sonuncusunda sesi sen çıkarırsın
    case 'elkol': au.lever(); setTimeout(() => au.creak(), 260); R.burst('dust', e.x, p.y - 150, 8, { v: 14, w: 26, r: 1.8, life: 1.6, spread: 5 }); break;
    case 'elvur': au.thud(0.8); au.smp('kalas', 0.4, { rate: 0.8 }); R.shake = Math.max(R.shake, 2.4); R.burst('dust', e.x, e.y + 14, 12, { v: 20, w: 46, r: 2, life: 1.8, spread: 5 }); break;
    case 'cokus': au.can('yikim', 0.8); au.smp('dal', 0.6, { rate: 0.7 }); au.roar(0.6); R.shake = 7; buzz([40, 30, 70]); R.burst('chip', e.x, e.y, 22, { v: 150, w: 60, r: 2, spread: 3 }); R.burst('dust', e.x, e.y, 16, { v: 70, w: 60, r: 3, spread: 3 }); setTimeout(() => au.thud(0.35), 900); break;
    case 'elyit': au.whisper(); au.duck(0.2, 1.6); R.shake = 4; break;
    case 'izim': sv.izim = e.kay; keep(); break;
    case 'elsoz2': if (e.n === 1) { au.smp('derinvur', 0.3, { rate: 0.5 }); au.duck(0.5, 1.2); } break;
    case 'hirla': au.can('aslan', 0.34 * e.k, { rate: 0.74, lp: 620 }); au.smp('derinvur', 0.22 * e.k, { rate: 0.5 }); buzz(18); break;
    case 'kokla': au.can('soluk', 0.4, { rate: 0.7, lp: 1500 }); break;
    case 'atla': au.roar(0.75); buzz(26); R.burst('dust', e.x - e.f * 30, sim.hunter.y, 9, { v: 70, w: 24, r: 2.6, spread: 2.6 }); break;
    case 'indi': if (L.deve && p.x > L.deve.x0) { au.can('deve', 0.45, { rate: 0.92 }); break; } au.thud(0.7); R.shake = 4; R.burst('dust', e.x, sim.hunter.y, 14, { v: 80, w: 60, r: 3, spread: 3 }); break;
    case 'kaydi': au.smp('cakil', 0.45, { rate: 0.6 }); break;
    case 'yukal': au.smp('kumas', 0.5); au.smp('tahta', 0.3 + 0.12 * Math.max(0, e.n), { rate: 0.6 }); R.burst('dust', p.x, p.y, 6, { v: 34, w: 20, r: 2 }); buzz(12); break;
    case 'yukzor': au.creak(); break;
    case 'yukin': au.thud(0.7); au.smp('tahta', 0.6, { rate: 0.5 }); au.breath(false, 0.9); R.shake = 3; buzz(24); R.burst('dust', e.x, p.y, 10, { v: 40, w: 30, r: 2.2 }); if (e.on) au.bowl(7, 0.1, { at: 0.5 }); break;
    case 'yukhafif': au.bowl(12, 0.12); break;
    case 'yukcok': sv.yukol = (sv.yukol || 0) + 1; keep(); au.can('evcok', 0.8) || au.can('yikim', 0.5); au.smp('kalas', 0.7, { rate: 0.6 }); au.splash(0.9); R.shake = 7; buzz([60, 30, 80]); R.burst('chip', e.x, e.y, 16, { v: 130, w: 40, r: 1.4, life: 1.2 }); R.burst('drop', e.x, e.y + 8, 24, { v: 150, w: 50 }); break;
    case 'salvar': au.thud(0.5); au.smp('tahta', 0.4, { rate: 0.7 }); R.shake = 2.4; break;
    case 'yuz': if (e.n === 4) au.sus(); if (e.n === 5) { au.can('nur', 0.8); [0, 7, 12, 19].forEach((q, i) => au.bowl(q, 0.12, { at: 0.2 + i * 0.4 })); buzz([20, 60, 20]); } break;
    case 'yuzgel': au.bowl(12, 0.07); break;
    case 'yuzson': au.bowl(1, 0.1); buzz(16); break;
    case 'damlaKop': au.smp('kabar', 0.2, { rate: 1.5 }); break;
    case 'damlaKir': au.can('damla', 0.8) || (au.bowl(24, 0.12), au.splash(0.3)); R.burst('drop', e.x, e.y, 16, { v: 95, r: 1.4, spread: 4, w: 5 }); R.burst('spark', e.x, e.y, 7, { v: 50, r: 0.9, life: 0.9, spread: 5 }); if (e.bas) { R.girl.wet = Math.max(R.girl.wet || 0, 0.4); buzz(14); } break;
    case 'damlaAc': au.can('nur', 0.9); [0, 7, 12, 16, 19, 24].forEach((q, i) => au.bowl(q, 0.13, { at: 0.2 + i * 0.35 })); R.flash = 0.12; buzz([20, 60, 20]); break;
    case 'snared': au.can('kapan', 1) || au.strike('bite'); au.roar(1); R.shake = 9; buzz(90); R.burst('dust', e.x, sim.hunter.y, 24, { v: 110, w: 60, r: 3, spread: 3 }); break;
    case 'freed': au.gate(true); au.song(false); sv.freed = R.freed = true; keep(); break;
    case 'liftstop': au.thud(0.35); break;
    case 'lever': au.lever?.(); if (!e.echo) buzz(24); R.shake = 1.2; break;
    case 'winch': au.winch?.(e); break;
    case 'pick': au.pick(e.n); buzz(14); R.burst('spark', e.x, p.y - 8, 10, { v: 70, r: 1.1, life: 0.7, spread: 5 }); break;
    case 'plate': au.plate(e.on); if (e.on && sim.shade && p.x > L.marks.self1 && p.x < L.marks.self1 + 700 && Math.abs(p.x - e.x) > 70) break;
    case 'gate': au.gate(e.open); if (!e.open) R.shake = 1.5; break;
    case 'echo': au.echo(); break;
    case 'echoyok': au.smp('kumas', 0.16, { rate: 0.7 }); for (let i = 0; i < 5; i++) R.burst('smoke', p.x, p.y - 6 - i * 7, 2, { v: 16, r: 1.9, life: 0.9, w: 9, spread: 3 }); break; // silüet burada tutunamaz, dağılır
    case 'echostay': au.bowl(7, 0.06); break;
    case 'graze': au.thud(0.6); au.breath(false, 1); buzz(80); R.shake = 6; R.burst('dust', e.x, p.y, 10, { v: 80, r: 2.6, spread: 3 }); R.girl.gust(e.d, 1.6); break;
    case 'whoosh': au.hit('bandpass', 420, 0.8, 0.4 * e.k, 0.1, 0.3, { to: 170, pan: e.d * 0.5 }); R.girl.gust(e.d, e.k); break;
    case 'regret': au.regret(); break;
    case 'shade': au.whisper(); break;
    case 'nefs': au.whisper(); au.duck(0.35, 1.6); au.smp('derinvur', 0.4, { rate: 0.55 }); break;
    case 'nefsdag': au.smp('fis', 0.3, { rate: 0.55, pan: Math.sign(e.x - p.x) * 0.6 }); break;
    case 'yuzyuze': au.duck(0.08, 3.4); au.smp('derinvur', 0.5, { rate: 0.45 }); au.breath(true, 0.6); buzz(40); break;
    case 'irkil': au.smp('demir', 0.35, { rate: 1.3 }); au.breath(true, 0.8); buzz(18); break;
    case 'nefsbak': if (e.look) { au.smp('derinvur', 0.26, { rate: 0.8 }); au.duck(0.55, 0.4); } else au.smp('fis', 0.2, { rate: 0.7, pan: Math.sign(e.x - p.x) * 0.7 }); break;
    case 'butun': R.flash = 0.3; au.duck(0.1, 2.6); au.bowl(0, 0.24); au.bowl(7, 0.16, { at: 0.5 }); au.bowl(12, 0.12, { at: 1 }); for (let i = 0; i < 22; i++) R.burst('smoke', e.x, e.y - 4 - (i % 9) * 3, 1, { v: 9, r: 2.4, life: 0.8, w: 12, spread: 5 }); buzz(60); break;
    case 'drive': if (e.on) au.whisper(); break;
    case 'cocukcik': au.child?.(0.4); au.smp('tahta', 0.3, { rate: 1.2 }); break;
    case 'kok': au.can('kokler', 0.6) || au.smp('dal', 0.4); [0, 4, 7, 12].forEach((q, i) => au.bowl(q, 0.09, { at: 0.2 + i * 0.3 })); buzz([20, 60, 20]); break;
    case 'akinti': for (let i = 0; i < 4; i++) au.smp('kabar', 0.14, { at: i * 0.3, rate: 0.55 + i * 0.07 }); break;
    case 'akintitasi': for (let i = 0; i < 9; i++) au.smp('kabar', 0.2, { at: i * 0.17, rate: 0.6 + (i % 3) * 0.12 }); [0, 7, 12, 16].forEach((q, i) => au.bowl(q, 0.1, { at: i * 0.35 })); buzz(30); break;
    case 'chain': au.smp('zincir', 0.34, { rate: 0.75 }); au.thud(0.7); au.hit('lowpass', 300, 0.6, 0.6, 1, 2.4, { to: 900 }); R.shake = 5; buzz(40); break;
    case 'fish': au.roar(0.6); au.splash(1.3); R.shake = 7; R.burst('drop', e.x, L.chase.y, 40, { v: 260, w: 90, r: 3 }); break;
    case 'yut': drop(null); hideFade = 0; au.roar(0.8); au.can('balik', 1, { rate: 0.62 }); au.duck(0.25, 3); R.shake = 5; buzz([60, 40, 90]); R.burst('drop', e.x - 60, L.chase.y, 46, { v: 260, w: 120, r: 2.8 }); break;
    case 'yutcek': au.gasp(); au.splash(1.2); R.burst('drop', e.x, e.y, 26, { v: 170, w: 50, r: 2.2 }); break;
    case 'yutkapan': au.thud(1.6); au.can('blok', 0.9, { rate: 0.6 }); au.duck(0.06, 4); R.shake = 13; buzz(180); R.burst('drop', e.x + 30, e.y, 40, { v: 280, w: 90, r: 2.8 }); break;
    case 'yutdal': au.splash(1.7); R.shake = 8; R.burst('drop', e.x, e.y, 60, { v: 330, w: 150, r: 3 }); break;
    case 'fishcrash': au.thud(1.4); au.splash(1.6); R.shake = 9; R.burst('drop', e.x, L.chase.y, 50, { v: 300, w: 90, r: 3 }); break;
    case 'death': { tk.oldu(); const c = e.cause; if (!['shade', 'drown', 'vex'].includes(c)) R.girl.ragdoll(sim, c === 'ball' ? p.vx * 0.95 : c === 'trap' ? p.face * 150 : 0, c === 'ball' ? -200 : c === 'fish' ? -160 : 0); if (c === 'ball') { R.burst('dust', e.x, p.y - 18, 14, { v: 120, r: 2.4, spread: 5 }); }  au.death(c); buzz(120); R.shake = e.cause === 'drown' ? 0 : 7; if (e.cause === 'drown' || e.cause === 'fish') R.burst('bubble', p.x, p.y - 26, 14, { v: 30, life: 1.8, w: 14 }); R.mine = { x: Math.round(e.x), t: T }; net.trace(e.x, e.y); break; }
    case 'spawn': hideFade = 0; R.fadeT = 1; R.fade = 0; R.cam.init = false; R.girl.scarf.init = R.girl.braid.init = false; break;
    case 'memory': au.memory(); sv.mem = [...sim.memories]; keep(); break;
    case 'checkpoint': { sv.cp = e.i; sv.best = Math.max(sv.best, e.i); keep(); sync().catch(() => {}); break; }
    case 'finale': au.bigBell(); break;
    case 'sky': if (e.to >= 0 && e.to < 3) au.light(e.to); if (e.from >= 0 && e.from < 3) au.set(e.from);
      if (e.from === 2) { au.song(false); R.shake = 0; } else if (e.to === 3) au.bowl(24, 0.08); break;
    case 'belly': R.flash = 0; R.fade = 0; buzz(200); break;
    case 'tasiniyor': au.bowl(0, 0.1); break;
    case 'kandil': [0, 7, 12, 16].forEach((q, i) => au.bowl(q, 0.1, { at: i * 0.9 })); break;
    case 'bellyout': R.flash = 1; R.cam.init = false; R.girl.scarf.init = R.girl.braid.init = false; au.release(1); au.song(false); break;
    case 'loop': R.shift(e.dx); if (e.n === 1) break;
    // buldum sanmak
    case 'san': drop(null); if (e.k === 1) R.flash = 0.35; if (e.k === 2) au.duck(0.12, 6); break;
    case 'yuvaGir': drop(null); au.child(0.62); break;
    case 'yuvaIp': au.sus(); au.can('iplik', 0.7) || au.can('ag', 0.6); au.can('ag', 0.5, { at: 0.5, rate: 1.2 }); R.girl.gust(-1, 0.6); buzz(20); break;
    case 'yuvaGicir': au.creak(); au.smp('gicirti', 0.5, { rate: 0.6, pan: (e.x - p.x) / 300 }); break;
    case 'yuvaKiris': au.thud(1); au.smp('kalas', 0.5, { rate: 0.6 }); if (!e.i) au.can('evcok', 0.9); R.shake = 7; buzz(50); R.burst('dust', e.x, e.y, 16, { v: 90, w: 60, r: 3, spread: 3 }); break;
    case 'yuvaCok': au.can('evcok', 1, { rate: 0.85 }) || au.can('yikim', 0.9); R.shake = 11; buzz([80, 40, 60]); R.burst('dust', e.x, e.y, 40, { v: 120, w: 280, r: 4.4, spread: 3, life: 2.2 }); break;
    case 'isikvur': au.can('isikvur', 0.9) || au.thud(0.8); R.flash = 0.2; buzz(20); break;
    case 'alkisbas': au.sus?.(); break;
    case 'cozul': au.can('blok', 0.8, { rate: 0.7 }) || au.thud(1); R.shake = 6; buzz([40, 30, 40]); R.burst('dust', e.x, e.y + 12, 26, { v: 60, w: e.w, r: 2.6, spread: 3 }); break;
    case 'kokler': au.can('kokler', 1) || au.can('agac', 0.9); R.shake = 4; buzz(30); break;
    case 'zeminindi': au.thud(0.4); R.burst('dust', e.x, e.y, 14, { v: 30, w: 150, r: 2.4 }); break;
    case 'alkis': if (au.canB && au.varMi?.('alkis')) break; for (let i = 0; i < 2; i++) au.hit('bandpass', 800 + Math.random() * 1100, 1.4, (0.05 + Math.random() * 0.13) * e.v, 0.001, 0.05, { pan: Math.random() * 1.8 - 0.9, at: Math.random() * 0.05 }); break;
    case 'dondu': au.duck(0.03, 3); break;
    case 'baktilar': au.smp('derinvur', 0.6, { rate: 0.5 }); au.whisper(); R.shake = 3; buzz(60); break;
    case 'kos': au.roar(0.8); if (!sim.nefs) au.flood(); R.shake = 6; buzz([60, 40, 60]); break;
    case 'dagildi': for (let i = 0; i < 26; i++) R.burst('smoke', e.x + i * 6 - 60, p.y - 6 - (i % 8) * 5, 1, { v: 26, r: 3, life: 1.7, w: 20, spread: 5 }); au.smp('fis', 0.3, { rate: 0.6 }); au.breath(false, 1); break;
    case 'nefesin': au.breath(false, 1); au.bowl(0, 0.08); break;
    case 'sanbit': R.fadeT = 1; if (e.k === 2) { au.duck(1, 0.1); au.bowl(7, 0.1); au.gasp(); } break;
    // gece
    case 'sondu': au.set(e.i); if (e.i === 2) break;
    case 'nur': au.breath(true, 0.4); [0, 7, 12, 16].forEach((q, i) => au.bowl(q, 0.1, { at: i * 0.42 })); break;
    case 'sabah': au.song(false); [0, 7, 12, 19].forEach((q, i) => au.bowl(q, 0.16, { at: i * 0.3 })); break;
    case 'loopopen': au.goatBell(60, 0.5, true); au.memory(); break;
    case 'end': finish(); break;
  }
}
const EP = 1.12;
function finish() {
  mode = 'end'; hideFade = 0; $('#touch').hidden = $('#pad').hidden = $('#b-pause').hidden = true; drop(null); R.fade = 0; R.fadeT = 0; sv.done = true; sv.intro = false; sv.best = maxCp; keep(); sync().catch(() => {});
  { R.draw(); const E = L.pro, v = R.view(), k = Object.assign(document.createElement('canvas'), { width: R.a.width, height: R.a.height }); k.getContext('2d').drawImage(R.a, 0, 0); epiGec = { k, x: (E.masa + 60 - R.vx) / v.w, y: (E.y - 270 - R.vy) / v.h }; R.fade = R.fadeT = 1; }
  epi = new Epilogue(R, sim.memories, net.world.recent, { gecis: epiGec, cared: sim.cared, called: sim.called, freed: sv.freed }); const mine = epi, at = (t, f) => epi.sonra(t * EP, f), tell = (t, m, d) => { at(t, () => { say(m); au.speak(m); }); at(t + d, () => say('')); };
  au.get('son').catch(() => {}); at(0.8, () => au.old(true)); at(2, () => au.song(true)); tell(3.4, 'Kapı kapı sahibini aradım.', 5.6); at(6.5, () => { if (!epi.elle) { drop('kurek'); epi.ipucu = 1; } }); at(15.5, () => { if (epi.ipucu) { epi.ipucu = 0; drop(null); } }); at(9, () => { R.fadeT = 1; });
  // Göl oyuncunun küreğiyle geçilir: sözler saate değil, alınan yola bağlıdır
  epi.ses = (n, u) => { if (n === 'gir') { au.smp('dalis', 0.16, { rate: 1.3, len: 0.7 }); au.smp('gicirti', 0.07, { rate: 0.8 }); if (epi.bas) { epi.elle = true; epi.ipucu = 0; drop(null); } } else { au.smp('sicra', 0.13 + 0.1 * u, { rate: 0.9, len: 0.9 }); au.smp('kabar', 0.06, { at: 0.12 }); au.smp('tahta', 0.09, { at: 0.05, rate: 0.7 }); } };
  const yolda = (y, f) => epi.olay.push({ y, f: () => epi === mine && f() }), simdi = (m, d) => { say(m); au.speak(m); epi.sonra(d, () => say('')); };
  yolda(0.3, () => { au.old(false); simdi('Aç kaldığım hiçbir yer olmamış.', 5.2); }); yolda(0.56, () => { au.old(true); au.call(4, 1); for (let i = 0; i < 5; i++) epi.sonra(0.6 + i * 1.5, () => { epi.lit = i + 1; au.bowl(12 - i, 0.1); }); }); yolda(0.84, () => simdi('Göl uzundu. Saçlarım ağardı.', 6));
  yolda(1, son);
}
// Yolun sonu: soru yeniden sorulur. Eğilen artık oyuncu değil, kızın kendisidir
function son() {
  drop(null); const at = (t, f) => epi.sonra(t, f), tell = (t, m, d) => { at(t, () => { say(m); au.speak(m); }); at(t + d, () => say('')); }, ay = $('#ayet'), kat = (n) => ay.children[n].classList.add('show');
  tell(2.6, 'Hep misafirmişim.', 5); at(9.2, () => { ay.hidden = false; void ay.offsetWidth; kat(0); });
  at(12.4, () => { epi.bowed = true; }); at(16.6, () => ay.children[0].classList.remove('show')); tell(22.4, 'Allah’ım, buradayım.', 4.6);
  at(25.6, () => au.old(false, 1.3)); at(26.2, () => au.son()); at(27.6, () => { ay.classList.add('on'); epi.sessiz = true; }); at(29, () => kat(1)); at(33.6, () => kat(2)); at(37.1, () => kat(3));
  at(49.6, () => { for (const q of ay.children) q.classList.remove('show'); ay.classList.remove('on'); }); at(53, () => { ay.hidden = true; }); at(54, () => { fenerYaz(); $('#end').hidden = false; $('#words button')?.focus({ preventScroll: true }); }); at(94, () => birak(-1));
}
// Fener suya bırakılınca duyulan sözler. Son ayet burada değildir: o yalnız nefes bırakılınca gelir
const AYET = [['Kâf, 16', 'Biz ona şah damarından daha yakınız.'], ['Duhâ, 3', 'Rabbin seni bırakmadı, sana darılmadı da.'], ['Ra’d, 28', 'Kalpler ancak Allah’ı anmakla huzur bulur.']], FECR = 'Ey huzura ermiş nefis! Rabbine dön.';
// Bitişin sırası: ayetler, son nefes, Fecr, sessizlik; en sonda karanlıkta jenerik
function bitis(word) {
  const mine = epi, d = $('#cred'), at = (t, f) => epi.sonra(t, f);
  const page = (s0, small, big, dur) => { at(s0, () => { d.children[0].textContent = t(small); d.children[1].textContent = t(big); d.classList.add('show'); }); at(s0 + dur, () => d.classList.remove('show')); };
  d.hidden = false; au.sonBit(); at(0.6, () => au.son());
  AYET.forEach(([k, m], i) => { page(1.6 + i * 7.4, k, m, 6.2); at(2.5 + i * 7.4, () => au.speak(m, { gain: 0.9 })); }); at(24.6, sonNefes);
  // Son nefes: bu kez sonuna kadar tutulur ve bırakması söylenir. Bırakınca göl aydınlanır, söz uzaklaşarak yinelenir
  function sonNefes() {
    let k = 0, tut = 0, tuttu = false, bos = 0, st = 0, bek = 0, kalp = 0; const yaz = (m) => { d.children[0].textContent = ''; d.children[1].textContent = t(m); d.classList.add('show'); }; yaz('Son bir kez, nefesini tut.'); drop('sonnefes'); au.sonKis(0.5);
    mine.nefes = (dt) => {
      const i = inp.read(), h = !!(i.hold || i.jump || i.act || mine.press);
      if (st === 0) {
        if (h) { if (!tut) { tut = 1; tuttu = true; au.breath(true, 1); drop(null); } k = Math.min(1, k + dt / 6.5); if (k > 0.12) d.classList.remove('show'); if ((kalp -= dt) < 0) { kalp = 0.95 - 0.35 * k; au.thud(0.1 + 0.25 * k); if (k > 0.5) buzz(12); } } else { if (tut) { tut = 0; au.breath(false, 0.5); yaz('Son bir kez, nefesini tut.'); drop('sonnefes'); } k = Math.max(0, k - dt * 0.6); bos += dt; }
        mine.nef = k; if (k >= 1 || bos > 28) { st = 1; drop(null); yaz('Artık nefesini bırakabilirsin.'); au.speak('Artık nefesini bırakabilirsin.', { gain: 0.9 }); }
      } else { bek += dt; if ((!h && bek > (tuttu ? 0.4 : 4)) || bek > 15) { mine.nefes = null; mine.ver = mine.last = mine.t; au.breath(false, 1.4); au.bowl(0, 0.16); au.bowl(7, 0.12, { at: 0.4 }); au.bowl(12, 0.1, { at: 0.9 }); buzz(40); au.sonKis(0.3); d.classList.remove('show');
        for (let n = 0; n < 7; n++) at(1.8 + n * 2.3, () => au.yanki(FECR, n)); page(2.4, 'Fecr, 27 ve 28', FECR, 11); at(16.6, () => { R.fadeT = 0; au.sonKis(0); }); at(19.4, () => { d.hidden = true; jenerikAc(word); }); } }
    };
  }
}
// Fener suya bırakılır. Kimseye adanmazsa bir süre sonra suyu kendisi bulur
function birak(i) {
  if ($('#end').hidden || $('#words').classList.contains('birakildi')) return; $('#words').classList.add('birakildi'); $('#end').hidden = true; epi.place(i < 0 ? '' : WORDS[i]); au.bowl(12, 0.2); au.bowl(19, 0.1, { at: 0.3 }); au.splash(0.25); finSoz = i < 0 ? null : WORDS[i];
  if (i >= 0) net.light(i).then((r) => { if (r) net.world.lights = r.lights; }); epi.sonra(6 * EP, () => bitis(i < 0 ? '' : WORDS[i]));
}
function fenerYaz() { $('#words').classList.remove('birakildi'); $('#words').replaceChildren(...WORDS.map((w, i) => { const q = el('button', { textContent: w, onclick: () => birak(i) }); q.dataset.t = t(w); return q; })); }

topla($('#ui')); dilSec(dil.ad);

// ── Dünyaya yazılan tek öğretici
let shown = null;
function drop(kind) {
  if (kind === shown) return; shown = kind; const d = $('#drop'), m = kind ? ayg.yaz(kind, sv.btn) : ''; d.classList.toggle('show', !!m); $('#b-hold').classList.toggle('call', kind === 'hold' || kind === 'swim'); if (!m) return; d.classList.add('small'); d.classList.toggle('ev', !!sim.pro); $('#drop-how').textContent = m;
}
let cardT; function card(a, b) { const c = $('#card'); c.replaceChildren(el('b', { textContent: a }), document.createElement('i'), el('span', { textContent: b })); c.classList.add('show'); $('#ui').classList.add('kartli'); clearTimeout(cardT); cardT = setTimeout(() => { c.classList.remove('show'); cardT = setTimeout(() => $('#ui').classList.remove('kartli'), 1400); }, 6000); }
let slideT = 0, hold0 = 0, near = null;
const NEAR = { al: 'Al', dik: 'Dik', birak: 'Bırak', kol: 'Çek', tut: 'Tut', fener: 'Bırak', coz: 'Çöz', bin: 'Bin' };
function act() { const n = sim.near; if (n === near) return; near = n; inp.near = n; const b = $('#b-act'); b.classList.toggle('off', !n); b.querySelector('span').textContent = t(NEAR[n] || 'El'); }
function guide(dt) {
  if (T < titleT) return;
  if (sim.pro) { const q = sim.pro, E = L.pro, x = sim.p.x; act(); if (q.st !== 'ev') return drop(null); evT = Math.abs(sim.p.vx) < 10 ? evT + dt : 0; return drop(q.n === 1 ? (Math.abs(x - E.yatak) < 40 && q.t > 1.5 ? 'walk' : sim.near === 'al' ? 'al' : !sim.past && x > E.fener - 60 && (q.fener || q.dene > 0 || q.bekle !== undefined) ? 'hold' : null) : Math.abs(x - E.yatak) < 60 && q.loops === 0 && q.t > 7 ? 'walk' : q.loops > 0 || q.t > 22 ? (Math.abs(x - E.masa) < 90 ? (evT > 0.4 ? null : 'sofraotur') : 'sofra') : null); }
  if (vexT > 0 && L.vexes[0] && sim.p.x > L.vexes[0].x1) vexT = 0; if (vexT > 0) { vexT -= dt; act(); return drop(sim.past || Math.abs(sim.p.vx) > 20 ? null : 'sus'); } if (sim.p.bound > 1.2) { act(); return drop(sim.past ? null : 'sus'); }
  if (sim.belly) { const b = sim.belly; drop(b.t > 4 && b.still < 1.6 ? 'dur' : null); return; }
  if (sim.finale || sim.san) return drop(null);
  if (sim.yk?.zor && sim.yk.st === 'sirt' && sim.yk.agir > 0.74 && sv.yukol > 0 && !sim.dead) { act(); return drop('indir'); } // ilk seferinde kendi bulsun, bir kez battıysa söyle
  if (sim.near === 'bin' && !sim.dead) { act(); return drop('bin'); }
  act(); const h = L.hints.find((q) => sim.p.x > q.x0 && sim.p.x < q.x1); drop(h && !sim.past && !sim.dead && sim.p.ground ? h.kind : null);
}

// ── Döngü: sabit adımlı benzetim, serbest çizim
function frame(now) {
  requestAnimationFrame(frame);
  const raw = last ? (now - last) / 1000 : 1 / 60; last = now; const dt = Math.min(0.05, raw); T += dt;
  kolMenu(dt);
  if (epi) { if (jen || !epi.bowed) { const i = inp.read(); epi.bas = !!(Math.abs(i.x) > 0.3 || i.hold || i.act || i.jump || epi.press); } jen?.adim(dt, epi.bas); if (!epi) return; epi.ilerle(dt); if (!epi) return; epi.nefes?.(dt); if (!epi) return; inp.done(); epi.draw(dt / EP, T); au.on && au.update(sim, dt, 4, true); return; }
  if (mode === 'play') {
    const i = inp.read(); const pace = flow(dt); acc += dt * pace;
    if (acc >= K.DT) inp.done(); while (acc >= K.DT) { sim.step(i); acc -= K.DT; if (sim.events.length) { const ev = sim.events.splice(0); ev.forEach(onEvent); au.oy = null; } if (sim.ended) break; }
    if (epi) return; H.adim(dt); guide(dt); yolGoster(dt);
    if (R.girl.steps) { R.girl.steps = 0; au.step(sim.p.look, sim.p.wet); if (sim.p.wet > 3) R.burst('drop', sim.p.x, sim.p.y - sim.p.wet, 4, { v: 55 }); else if (Math.random() < 0.4) R.burst('dust', sim.p.x, sim.p.y, 1, { v: 16, r: 2 }); }
    if (sim.p.slide && !sim.dead) { slideT -= dt; if (slideT < 0) { slideT = 0.07; R.burst('dust', sim.p.x - sim.p.face * 4, sim.p.y, 1, { v: 30, r: 2.3, spread: 3, w: 12 }); if (Math.random() < 0.35) R.burst('chip', sim.p.x, sim.p.y - 2, 1, { v: 60, r: 0.9, life: 0.9 }); if (Math.random() < 0.6) au.smp('cakil', 0.13, { rate: 0.5 + Math.random() * 0.3, lp: 2600 }); } }
    if (inp.isTouch) { const k = sim.breath / sim.maxBreath; $('#gauge').style.strokeDashoffset = 100 - k * 100; $('#b-hold').classList.toggle('low', k < 0.3); $('#gauge2').style.strokeDashoffset = 100 - k * 100; $('#ring').classList.toggle('low', k < 0.3); }
  }
  breathTick(dt); if (mode === 'play' && epi) return;
  R.fadeT = mode === 'intro' || hideFade || (T < titleT - 3.1) ? 0 : sim.sleep > 2.4 ? 0 : sim.san?.k === 2 && sim.san.t > 1.6 ? 0.5 : mode === 'play' && sim.dead ? (sim.dead > DUR[sim.cause] - 0.75 ? 0 : 1) : aksam();
  R.update(mode === 'pause' ? 0.0001 : dt * (mode === 'play' ? (sim.pro ? 0.92 : K.PACE * focus) * sv.flow * hush() : 1), T); R.draw(); au.ic = R.icK || 0;
  au.update(sim, dt, L.chapters[chIndex()].th, mode !== 'play' && !(mode === 'title' && mh.auto));
  // yavaş cihazlarda çözünürlüğü kendiliğinden düşür
  if (raw < 0.2 && mode === 'play' && !document.hidden && !kare.kilit) {
    kare.push(raw); if (kare.length >= 48) {
      const o = kare.sort((a, b) => a - b)[30]; kare.length = 0; if (kare.once && o > kare.once.o * 0.95) { R.q = kare.once.q; R.resize(); kare.kilit = true; sv.q = +R.q.toFixed(3); keep(); return; } // küçültmek işe yaramadıysa sorun çözünürlük değildir (pil tasarrufu gibi): geri al, bir daha deneme
      kare.once = null; if (o > 0.0205 && R.q > 0.5) { if (++agir > 1) { agir = 0; kare.once = { o, q: R.q }; R.q = Math.max(0.5, R.q * (o > 0.03 ? 0.76 : 0.87)); R.resize(); sv.q = +R.q.toFixed(3); keep(); } } else agir = 0;
    }
  }
}
net.onLive = (m) => { if (m.k === 'trace') { if (Math.abs(m.x - (R.mine?.x ?? 1e9)) < 3 && T - R.mine.t < 6) return; R.traces.push([m.x, m.y]); if (R.traces.length > 700) R.traces.shift(); } if (m.k === 'light') { net.world.lights = m.n; net.world.recent.push(m.w); if (epi) epi.add(m.w); else { count(); if (mode === 'play' && !sim.dead) toast(dil.ad === 'en' ? `Someone set a lantern on the water: ${t(WORDS[m.w])}` : `Biri suya bir fener bıraktı: ${WORDS[m.w]}`); } } };
net.init().then(() => { R.traces = (net.world.traces).filter((q, i, a) => a.findIndex((o) => Math.abs(o[0] - q[0]) < 26) === i); count(); if (mode === 'title' && $('#sub').hidden && !$('#menu').hidden && !mh.on) menu(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) setTimeout(() => navigator.serviceWorker.register('sw.js').catch(() => {}), 5000);
document.fonts?.load?.('600 19px "Alumni Sans"', 'Aağşıİ'); document.fonts?.load?.('400 19px "Alumni Sans"', 'Aağşıİ');
menu(); requestAnimationFrame(frame);
if (location.hash === '#deneme') window.oyun = { tk, onEvent, get sim() { return sim; }, R, begin, sv, L, finish, bitis, au, inp, get mode() { return mode; }, get epi() { return epi; } };
