// Ses dört katmandır: dünyanın kendisi (foley, can), canlıların varlığı (varlik.js), bölümün havası (b0..b9 ve gerilimi g0..g9) ve ney.
// Ney her bölümde ezgiyi biraz daha hatırlar. Hep asılı bir perdede kalır; karara yalnız jenerikte varır. Kızın bütün solukları tek sestir.
import { ONE, LOOP, NEY, BED, AIR, GEC, EK, MUZ, PARCA, GER, PAD, CAN, VAR, HAVA } from './foley.js';
import { varliklar } from './varlik.js';
import { SOZ } from './soz.js';
const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const SURF = { log: 'tahta', bridge: 'tas', pole: 'tahta', plank: 'tahta', crate: 'tahta', roof: 'tas', pier: 'tas', ledge: 'tas', ledge2: 'tas', slate: 'tas', slab: 'tas', pan: 'demir', block: 'tas', quay: 'tas', beam: 'tahta', light: 'cam' };
// Bölümün mekânı: yankının uzunluğu, koyuluğu ve miktarı; rüzgâr; zemin
const ROOM = [[2.2, 5200, 0.16], [2.8, 4200, 0.2], [2.4, 2600, 0.26], [5.5, 1100, 0.42], [4.6, 3600, 0.4], [2, 3200, 0.3], [3.2, 5600, 0.38], [3.6, 3000, 0.28], [4, 1500, 0.4], [5.2, 4600, 0.34]];
const WIND = [0.34, 0.36, 0.26, 0.14, 0.4, 0.2, 0.24, 0.5, 0.16, 0.34], KEY = [0, 5, -4, -1, 3, 2, 7, 5, 0, 0];
// Hikâyenin iniş çıkışı: müziğin düzeyi, bölüme girince bekleyişi, iki çalış arası. Fısıltı ve Gölge müziksizdir: orada yalnız soluk duyulur
const DRAM = [[0.5, 20, 95], [0.6, 8, 60], [0.56, 10, 60], [0.42, 24, 110], [0.58, 9, 65], [0.62, 7, 45], null, [0.6, 10, 60], null, [0.6, 14, 75]];
// Ezginin her bölüm sonunda vardığı yer (ney.mp3 içinde saniye): önce iki ses, en sonda bütünü
const EZGI = [6.98, 9.8, 11.66, 13.68, 16, 24, 30.4, 37.6, 40.3, 40.3], EZ0 = 3.3;
// Ortam kayıtlarının düzeyi birbirine eşitlenir ki bölüm geçişinde yatak sıçramasın
const ABOY = [1, 1, 0.84, 0.84, 1, 0.72, 1.16, 0.9, 1.02, 0.8], BBOY = [1.2, 1, 0.86, 0.9, 1.12, 0.8, 1.06, 1.02, 0.76, 0.72];

const YAT = 0.72, SOZ_BOY = 0.86; // söz sıkıştırıcısının kendi eklediği kazancı geri alır

export class Audio {
  constructor() { this.on = false; this.vol = 0.9; this.ch = 0; this.buf = new Map(); this.last = {}; this.ground = ''; this.gT = 0; this.ten = 0; this.busyB = 0; this.nextBeat = this.nextBell = 0; this.nB = 6; this.akt = 0; this.sonD = new Map();
    // Telefon sesi yalnız gerçek dokunuşta açar; arama ya da kilit ekranından sonra da yeniden açılması gerekir
    const ac = () => { if (this.on && this.c.state !== 'running' && !document.hidden) this.c.resume().catch(() => {}); }; for (const e of ['pointerup', 'touchend', 'click', 'keydown']) globalThis.addEventListener?.(e, ac, { capture: true, passive: true });
  }
  start() {
    if (this.on) { this.c.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* eski tarayıcı */ }
    const c = (this.c = new AC({ latencyHint: 'interactive' })), G = (v = 1) => { const g = c.createGain(); g.gain.value = v; return g; }, F = (t, f, q = 0.7) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }; this.G = G; this.F = F; this.on = true;
    // ana yol: dip temizliği, yumuşak birleştirme, tepe sınırı
    this.master = G(this.vol); const hp = F('highpass', 28), glue = c.createDynamicsCompressor(), lim = c.createDynamicsCompressor(); glue.threshold.value = -20; glue.ratio.value = 2.6; glue.knee.value = 12; glue.attack.value = 0.018; glue.release.value = 0.28; lim.threshold.value = -4; lim.ratio.value = 20; lim.knee.value = 0; lim.attack.value = 0.002; lim.release.value = 0.12;
    this.master.connect(hp); hp.connect(glue); glue.connect(this.yatS = G(YAT)); this.yatS.connect(lim); // söz açılınca sıkıştırıcıdan sonra da kısılır: önce kısılsaydı sıkıştırıcı geri kaldırırdı
    { const k = c.createWaveShaper(), on = G(0.5), n = 4097, e = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 4 - 2, a = Math.abs(x), d = 0.7; e[i] = Math.sign(x) * (a < d ? a : d + 0.15 * Math.tanh((a - d) / 0.15)); } k.curve = e; lim.connect(on); on.connect(k); k.connect(c.destination); } // tepe hiçbir zaman 0,85'i aşmaz
    // Küçük hoparlör pes sesi veremez: kalbin ve ayağın altındaki vuruş, üst sesleriyle de duyulur
    { const a = F('lowpass', 170), k = c.createWaveShaper(), b = F('bandpass', 330, 0.6), e = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; e[i] = Math.tanh(x * 3.2 + 0.6) - Math.tanh(0.6); } k.curve = e; hp.connect(a); a.connect(k); k.connect(b); const g = G(globalThis.matchMedia?.('(pointer: coarse)').matches ? 0.5 : 0.16); b.connect(g); g.connect(glue); }
    // Söz ayrı yoldan gider: ortamla birlikte sıkışmaz. Biri konuşunca süren sesler (amb) çok, vuruşlar (vur) az geri çekilir
    this.amb = G(1); this.vur = G(1); this.amb.connect(this.master); this.vur.connect(this.master);
    this.voc = G(this.vol); const vh = F('highpass', 85), vp = F('peaking', 2900, 0.8); vp.gain.value = 2.5; const vc = c.createDynamicsCompressor(); vc.threshold.value = -24; vc.ratio.value = 2.4; vc.knee.value = 10; vc.attack.value = 0.006; vc.release.value = 0.2; this.vocS = G(SOZ_BOY); this.voc.connect(vh); vh.connect(vp); vp.connect(vc); vc.connect(this.vocS); this.vocS.connect(lim);
    this.send = G(1); this.wet = G(0.9); this.wet.connect(this.amb); this.room(0);
    // bugün ve geçmiş ayrı yollardır: nefes tutunca bugün suyun üstünde kalır, geçmiş açılır
    this.now = this.bus(16000, 1, 0.1); this.past = this.bus(400, 0, 0.25); this.fx = this.bus(16000, 1, 0.3, this.vur); this.sur = this.bus(16000, 1, 0.2); this.air = this.bus(16000, 1, 0.1); this.mus = this.bus(16000, 1, 0);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); { const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    this.load(); if (this.want !== undefined) this.world(this.want, 0.5);
  }
  bus(f0, g0, s0, yol = this.amb) { const f = this.F('lowpass', f0), g = this.G(g0), s = this.G(s0); f.connect(g); g.connect(yol); g.connect(s); s.connect(this.send); return { in: f, f: f.frequency, g: g.gain, s: s.gain }; }
  room(k) { // mekân değişince eski yankı sönerken yenisi açılır
    if (this.rk === k) return; this.rk = k; const c = this.c, [sec, damp] = ROOM[k], n = (c.sampleRate * sec) | 0, b = c.createBuffer(2, n, c.sampleRate); for (let h = 0; h < 2; h++) { const d = b.getChannelData(h); let l = 0, m = 0; for (let i = 0; i < n; i++) { const u = i / n, a = Math.min(0.9, (damp / 9000) * (1 - u * 0.75) + 0.02); l += a * (Math.random() * 2 - 1 - l); m += 0.004 * (l - m); d[i] = (l - m) * Math.exp(-6.2 * u) * Math.min(1, i / 300) / Math.sqrt(a); } for (let q = 0; q < 7; q++) { const i = (c.sampleRate * (0.011 + q * 0.009 * (1 + Math.random()))) | 0; d[i] += (0.5 - q * 0.06) * (q % 2 ? -1 : 1); } }
    const v = c.createConvolver(), g = this.G(0), t = c.currentTime; v.buffer = b; this.send.connect(v); v.connect(g); g.connect(this.wet); g.gain.setTargetAtTime(1, t, 0.8); const o = this.vb; this.vb = { v, g }; if (o) { o.g.gain.setTargetAtTime(0, t, 0.8); setTimeout(() => { try { this.send.disconnect(o.v); } catch { /* kapandı */ } o.v.disconnect(); o.g.disconnect(); }, 5000); }
  }
  get(name) { let q = this.buf.get(name); if (!q) { q = fetch(`snd/${name}.mp3?v=${name === 'varlik' || name === 'hava' ? 2 : 28}`).then((r) => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => this.c.decodeAudioData(b, ok, no))); q.catch(() => this.buf.delete(name)); this.buf.set(name, q); } return q; }
  // Konuşmalar önce iner: ilk cümle sessiz kalmasın. ms kadar bekler, sonra yine de sürer
  bekle(ms) { return this.sozB || !this.on ? Promise.resolve() : Promise.race([this.sozP, new Promise((r) => setTimeout(r, ms))]); }
  async load() { this.sozP = this.get('soz').then((b) => { this.sozB = b; }).catch(() => {}); try { this.foley = await this.get('foley'); this.bW = this.bed('ruzgar', this.now, 3000); this.bS = this.bed('su', this.air, 3000); this.bC = this.bed('cagil', this.air, 1400); const g = await this.get('gecmis'); this.spin(g, GEC, this.past, 0.9, 0.1); this.neyB = await this.get('ney'); this.ekB = await this.get('ek'); this.canB = await this.get('can'); this.varB = await this.get('varlik'); this.havB = await this.get('hava'); } catch { /* ses inmezse oyun sessiz sürer */ } }
  setVol(v) { this.vol = v; if (this.on) for (const g of [this.master, this.voc]) g.gain.setTargetAtTime(v, this.c.currentTime, 0.05); }
  bed(name, bus, f) { const [st, du] = LOOP[name], s = this.c.createBufferSource(), b = this.F('lowpass', f), g = this.G(0); s.buffer = this.foley; s.loop = true; s.loopStart = st; s.loopEnd = st + du; s.connect(b); b.connect(g); g.connect(bus.in); s.start(0, st + Math.random() * du); return { g: g.gain, f: b.frequency }; }
  spin(buffer, len, bus, gain, fade) { const c = this.c, s = c.createBufferSource(), g = this.G(0); s.buffer = buffer; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + len; s.connect(g); g.connect(bus.in || bus); s.start(0, PAD + (fade > 1 ? 0 : Math.random() * len)); g.gain.setTargetAtTime(gain, c.currentTime, fade); return { s, g: g.gain, stop: (t) => { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, t / 3); s.stop(c.currentTime + t * 1.6); } }; }
  // Bölümün havasına geçiş
  async world(k, fade = 2) {
    this.want = k; if (!this.on || this.cur?.k === k || this.busyW === k) return; this.busyW = k;
    try { const [b, t, a] = await Promise.all([this.get('b' + k), this.get('g' + k), this.get('a' + k)]); if (this.want !== k) return; const o = this.cur; this.cur = { k, b: this.spin(b, BED, this.now, 0.3 * BBOY[k], fade), a: this.spin(a, AIR[k], this.now, ABOY[k], fade), t: this.spin(t, GER, this.mus, 0, 0.1) }; o?.b.stop(6); o?.a.stop(6); o?.t.stop(3); if (o) for (const q of [o.b, o.t]) this.sonD.delete(q.g); this.room(k); for (const n of this.buf.keys()) if (/^[abg]\d/.test(n) && Math.abs(+n.slice(1) - k) > 1) this.buf.delete(n); if (k < 9) { this.get('b' + (k + 1)).catch(() => {}); this.get('g' + (k + 1)).catch(() => {}); this.get('a' + (k + 1)).catch(() => {}); } } catch { /* bir sonraki karede yeniden denenir */ } finally { if (this.busyW === k) this.busyW = undefined; }
  }

  // ── tek vuruşluk sesler. Aynı örnek art arda gelmez, perde ve kazanç hafifçe oynar
  // sıradaki örnek hiçbir zaman az önceki değildir; tek kayıtlı seslerin perdesi her çalışta oynar
  sira(name, n) { return n > 1 ? (this.last[name] = ((this.last[name] ?? (Math.random() * n | 0)) + 1 + (Math.random() * (n - 1) | 0)) % n) : 0; }
  cal(B, L, name, gain, o = {}) {
    if (!this.on || !B || !L) return false; const u = this.oy; if (u && !o.yol) { gain *= u.g; o = { ...o, pan: clamp((o.pan || 0) + u.pan, -1, 1) }; } if (gain < 0.002) { this.sonI = ''; return true; } if (this.akt > 44 && gain < 0.2) return true; const c = this.c, [st, du] = L[(this.sonI = (o.i ?? this.sira(name, L.length)) % L.length)], t = c.currentTime + (o.at || 0), s = c.createBufferSource(), g = this.G(gain), r = (o.rate || 1) * (o.tune ? 1 : L.length > 1 ? rand(0.96, 1.04) : rand(0.92, 1.08)); s.buffer = B; s.playbackRate.value = this.sonR = r;
    const len = Math.min(o.len || 99, du) / r; if (o.a) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + o.a); } if (o.len) { g.gain.setValueAtTime(gain, t + Math.max(o.a || 0, len * 0.6)); g.gain.linearRampToValueAtTime(0.0001, t + len); }
    let n = s; for (const [ty, f] of [['lowpass', o.lp], ['highpass', o.hp]]) if (f) { const b = this.F(ty, f); n.connect(b); n = b; } n.connect(g); let e = g; if (c.createStereoPanner && o.pan) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); e = p; } e.connect(o.yol || (o.bus || this.fx).in); this.akt++; s.onended = () => { this.akt--; e.disconnect(); }; s.start(t, st, du); return true;
  }
  smp(name, gain = 0.3, o) { return this.cal(this.foley, ONE[name], name, gain, o); }
  // Canlıların ve düzeneklerin kaydı. İnmediyse false döner, çağıran eski sesi çalar
  can(name, gain, o) { return this.cal(this.canB, CAN[name], name, gain, o); }
  vr(name, gain, o) { return this.cal(this.varB, VAR[name], name, gain, o); }
  // Dünyadaki bir yere bağlı ses yolu: uzaklık, yön ve boğukluk süren sesin içinde de değişir
  kanal(ad) { const K = (this.kn ||= {}); let q = K[ad]; if (!q) { const c = this.c, f = this.F('lowpass', 800), g = this.G(0), p = c.createStereoPanner ? c.createStereoPanner() : null; f.connect(g); let e = g; if (p) { g.connect(p); e = p; } e.connect(this.sur.in); q = K[ad] = { in: f, f: f.frequency, g: g.gain, p: p?.pan, e }; } q.son = this.c.currentTime; return q; }
  yerlestir(q, g, pan, lp) { this.ayar(q.g, g, 0.09); this.ayar(q.f, Math.min(16000, lp), 0.1); if (q.p) this.ayar(q.p, pan, 0.08); }
  hal(ad) { return ((this.hl ||= {})[ad] ||= {}); }
  // Hedef değişmedikçe yeni buyruk yazılmaz: kare başına onlarca zamanlama birikmesin
  ayar(a, v, k = 0.12) { const o = this.sonD.get(a); if (o !== undefined && Math.abs(o - v) <= Math.max(0.0008, Math.abs(v) * 0.012)) return; this.sonD.set(a, v); a.setTargetAtTime(v, this.c.currentTime, k); }
  hit(type, f, q, peak, a, d, o = {}) { if (!this.on) return; const c = this.c, s = c.createBufferSource(), b = this.F(type, f, q), g = this.G(0), t = c.currentTime + (o.at || 0); s.buffer = this.noise; if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + a + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak * 0.6, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); s.connect(b); b.connect(g); g.connect((o.bus || this.fx).in); s.start(t, Math.random(), a + d + 0.05); }
  tone(f, peak, a, d, o = {}) { if (!this.on) return; const c = this.c, s = c.createOscillator(), g = this.G(0), t = c.currentTime + (o.at || 0); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + a + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); s.connect(g); let e = g; if (o.pan && c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = clamp(o.pan, -1, 1); g.connect(e); } e.connect((o.bus || this.fx).in); s.start(t); s.stop(t + a + d + 0.05); }
  // bölümün perdesine oturan yumuşak kâse vuruşu
  bowl(semi, v, o = {}) { this.smp('kase', v, { ...o, tune: true, rate: 2 ** ((semi + KEY[this.ch] - (KEY[this.ch] > 4 ? 12 : 0)) / 12) }); }
  // Ayrı kaydedilmiş büyük sesler: canavar, sel, yaşlı soluk. Uzunluğu döndürür
  ek(name, gain, o = {}) { const L = EK[name]; return this.cal(this.ekB, L, name, gain, { lp: 14000, bus: this.fx, ...o }) ? L[(o.i || 0) % L.length][1] / (o.rate || 1) : 0; }
  varMi(n) { return !!CAN[n]; }
  // Süren sesler yakınlığa göre açılıp kısılır
  dongu(name, gain, pan = 0, rate = 1, o = {}) {
    const [L, B] = CAN[name] ? [CAN[name], this.canB] : VAR[name] ? [VAR[name], this.varB] : [HAVA[name], this.havB]; if (!B || !L) return; const c = this.c, D = (this.dg ||= {}), k = o.k || name, t = c.currentTime; let q = D[k];
    if (!q) { if (gain < 0.004) return; const [st, du] = L[0], b = c.createBufferSource(), g = this.G(0), f = this.F('lowpass', o.lp || 16000), pn = !o.yol && B.numberOfChannels < 2 && c.createStereoPanner ? c.createStereoPanner() : null; b.buffer = B; b.loop = true; b.loopStart = st; b.loopEnd = st + du; b.connect(f); f.connect(g); let e = g; if (pn) { g.connect(pn); e = pn; } e.connect(o.yol || (o.bus || this.sur).in); b.start(t, st + Math.random() * du); q = D[k] = { b, e, g: g.gain, f: f.frequency, r: b.playbackRate, p: pn?.pan }; }
    q.gor = t; this.ayar(q.g, gain, o.hiz || 0.12); if (q.p) this.ayar(q.p, clamp(pan, -1, 1), 0.08); this.ayar(q.r, rate, 0.05); if (o.lp) this.ayar(q.f, o.lp, 0.12); if (gain >= 0.004) q.acik = t; else if (t - (q.acik ?? t) > 4) this.birak(D, k);
  }
  birak(D, k) { const q = D[k]; delete D[k]; try { q.b?.stop(); } catch { /* durmuş */ } q.e.disconnect(); for (const a of [q.g, q.f, q.r, q.p]) this.sonD.delete(a); }
  // Artık sorulmayan süren sesler ve boş kalan yollar söner, sonra bırakılır
  supur(t, hepsi) { const D = this.dg || {}, K = this.kn || {}; for (const k in D) { const q = D[k]; if ((hepsi && k !== 'menu') || t - q.gor > 0.1) { this.ayar(q.g, 0, 0.12); if (t - q.gor > 4) this.birak(D, k); } } for (const k in K) { const q = K[k]; if (hepsi || t - q.son > 0.1) { this.ayar(q.g, 0, 0.25); if (t - q.son > 8) this.birak(K, k); } } }
  // Hayvanlar ve düzenekler: hareket ettikleri sürece duyulur
  canlilar(s) {
    const p = s.p, L = s.L, bak = s.past ? 0.25 : 1, yak = (x, r) => Math.max(0, 1 - Math.abs(x - p.x) / r) ** 1.6, yan = (x) => (x - p.x) / 320, f = s.sinek, d = s.deve;
    if (f) { const u = f.st === 'uzak' || (f.st === 'gider' && f.t > 4) ? 0 : yak(f.x, 420); this.dongu('sinek', 0.34 * u * bak, yan(f.x), f.st === 'ag' ? 1.22 : 0.96 + Math.min(0.2, Math.hypot(f.vx, f.vy) / 1600)); this.dongu('cark', f.muhur.st === 0 ? 0.5 * yak(L.sinek.hx, 900) * bak : 0, yan(L.sinek.hx)); }
    if (s.karinca) { const K = L.karinca, x = clamp(p.x, K.x0, K.x1); this.dongu('karinca', 0.3 * s.karinca.gor * yak(x, 260) * bak); }
    if (d) this.dongu('firtina', 0.85 * (d.fir || 0) * (s.past ? 0.35 : 1));
    // düzenekler: kapı, asansör, terazi, bant ve sürüklenen sandık, hareket ettikleri sürece duyulur
    { let hz = 0, gx = p.x; for (const g of s.gates) { const v = Math.abs(g.k - (g.sk ?? g.k)); if (Math.abs(g.x - p.x) < 640) { if (v > 1e-5 && v < 0.2) { const y = Math.max(0.15, 1 - Math.abs(g.x - p.x) / 700); if (y > hz) { hz = y; gx = g.x; } } if (g.k === 1 && g.sk < 1) this.can('kilit', 0.75 * Math.max(0.2, 1 - Math.abs(g.x - p.x) / 700), { pan: yan(g.x) }); } g.sk = g.k; }
      this.kh = hz > 0 ? 0.16 : Math.max(0, (this.kh || 0) - 1 / 60); this.dongu('kaldir', this.kh > 0 ? 0.62 * Math.max(hz, 0.3) : 0, yan(gx));
      let as = 0, ax = p.x; for (const q of [...s.lifts, ...(s.kefe ? [s.kefe] : []), ...(s.kap ? [s.kap] : []), ...s.ropes.filter((r) => r.rail)]) if (q.mv) { const y = yak(q.x, 760); if (y > as) { as = y; ax = q.x; } } this.dongu('asansor', 0.6 * as, yan(ax));
      for (const q of s.scales) { const m = Math.abs(q.d - (q.sd ?? q.d)) > 1e-4; if (m && !q.sm && !(q.st > s.time) && Math.abs(q.A.x - p.x) < 600) { q.st = s.time + 1.6; this.can('terazi', 0.7, { pan: yan(q.A.x) }); } q.sm = m; q.sd = q.d; }
      let bt = 0, bx = p.x; for (const q of L.belts) if (s.active(q)) { const x = clamp(p.x, q.x, q.x + q.w), y = yak(x, 520); if (y > bt) { bt = y; bx = x; } } this.dongu('bant', 0.4 * bt, yan(bx));
      this.dongu('surt', (p.pull || p.push) && Math.abs(p.vx) > 6 ? 0.55 : 0, 0, 0.85 + Math.min(0.3, Math.abs(p.vx) / 260)); }
    { const g = s.gul, z = p.pull === g ? g.zor : 0; this.dongu('gerilme', z > 0.12 ? 0.25 + 0.7 * z : 0, 0, 0.8 + 0.3 * z); }
    if (CAN.alkis) this.dongu('alkis', s.sh?.st === 'alkis' ? 0.9 * Math.min(1, s.sh.t / 1.6) * (0.55 + 0.45 * s.sh.g) : 0);
    { const G = L.gulle, g = s.gul; if (Math.abs(p.x - G.x) < 560) { const q = Math.abs(g.a) < 0.14 && Math.abs(g.w) > 0.3; if (q && !this.gq) { const k = Math.min(1, Math.abs(g.w) / 1.4), pan = (G.x - p.x) / 320; this.can('gecis', 0.7 * k, { pan }) || this.hit('lowpass', 260, 1, 0.5 * k, 0.14, 0.3, { to: 120, pan }); } this.gq = q; } }
    if (s.kum > 0.35) { if (!this.kms) { this.kms = 1; this.can('kum', 0.8); } } else if (!s.kum) this.kms = 0;
    for (const q of L.uzakAslan) if (!q.ses && !s.past && Math.abs(q.x - p.x) < 260) { q.ses = 1; this.can('aslan', 0.42, { pan: -0.5, lp: 2600 }); }
    if (p.swim && p.x > L.marks.swim1 && (this.bal = (this.bal ?? 3) - 1 / 60) < 0) { this.bal = 13; this.can('balik', 0.55, { rate: 0.85, lp: 1400, bus: this.air }); }
  }
  // Müzik sürekli çalmaz: bölüme girince bir kez gelir, sonra uzun bir sessizlik bırakır. Tehlikede çekilir, neyin altında alçalır
  async score(s, ch, t) {
    const n = PARCA[ch], u = this.mu, D = DRAM[ch], ney = t < (this.neT || 0); if (this.mch !== ch) { this.mch = ch; this.mT = t + (D ? D[1] : 1e6); }
    if (u && t < u.end && u.n && u.n !== 4 && (!D || u.n !== n)) this.muzKes(1.6, 0);
    if (this.mu) { this.ayar(this.mu.v, (s.past ? 0.25 : 1 - 0.8 * this.ten) * (ney ? 0.15 : 1), 0.8); if (t > this.mu.end) { this.sonD.delete(this.mu.v); this.mu = null; this.mT = t + (D ? D[2] * rand(0.85, 1.2) : 1e6); } return; }
    if (!D || s.pro || s.belly || this.mB || ney || this.ten > 0.45 || t < this.mT) return; this.mB = true;
    try { const b = await this.get('m' + n); for (const k of this.buf.keys()) if (/^m\d/.test(k) && k !== 'm' + n) this.buf.delete(k); if (this.mch === ch) this.play1(b, n, D[0], 3); } catch { this.mT = t + 30; } finally { this.mB = false; }
  }
  muzKes(k, ara = 35) { const u = this.mu, t = this.c.currentTime; if (!u) return; this.mT = Math.max(this.mT || 0, t + ara); // kesilen müzik hemen baştan başlamaz
    u.g.cancelScheduledValues(t); u.g.setTargetAtTime(0, t, k); u.s.stop(t + k * 5); this.sonD.delete(u.v); this.mu = null; }
  play1(b, n, gain, fade) { this.muzKes(0.5); const c = this.c, x = c.createBufferSource(), g = this.G(0), v = this.G(1), t = c.currentTime, d = MUZ[n]; x.buffer = b; x.connect(g); g.connect(v); v.connect(this.amb); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + fade); g.gain.setValueAtTime(gain, t + d - 6); g.gain.linearRampToValueAtTime(0, t + d); x.start(t); x.stop(t + d + 0.1); this.mu = { n, s: x, g: g.gain, v: v.gain, end: t + d }; return d; }
  // Çocukluk ezgisi: ilk ve son saklambaç
  async child(gain = 0.5) { if (!this.on) return; try { this.play1(await this.get('m0'), 0, gain, 2); } catch { /* sessiz sürer */ } }
  // yüksek bir vuruşta hava bir an çekilir
  duck(k = 0.4, t = 0.5) { if (!this.on) return; const g = this.now.g, n = this.c.currentTime; this.dk = n + t; this.sonD.delete(g); g.cancelScheduledValues(n); g.setTargetAtTime(k, n, 0.03); }

  step(look, wet) { // aynı zeminde yürüdükçe adımlar geri çekilir; zemin değişince ya da durunca geri gelir
    const G = SURF[look] || (this.dry ? 'cakil' : 'cim'); if (G !== this.ground) { this.ground = G; this.gT = -0.8; } const k = Math.max(0.26, 1 - Math.max(0, this.gT) * 0.085) * (this.heavy ? 1.45 : 1) * rand(0.82, 1.08);
    if (wet > 4) { this.smp('sicra', 0.18 * k, { rate: rand(0.8, 1.1), len: 0.4, lp: 3800 }); return; }
    this.foot = !this.foot; const pan = this.foot ? 0.05 : -0.05; this.smp(G, { cim: 0.27, cakil: 0.21, tahta: 0.2, tas: 0.2, demir: 0.06, cam: 0.05 }[G] * k, { rate: this.heavy ? 0.84 : 1, pan, lp: 6200, len: 0.3 }); if (G === 'cim') this.smp('cakil', 0.05 * k, { pan, len: 0.2 }); if (Math.random() < 0.3) this.smp('kumas', 0.03 * k, { lp: 4600 });
  }
  jump() { this.step(this.lastLook, 0); this.smp('kumas', 0.09); this.smp('caba', 0.1, { lp: 6000 }); }
  landing(v, look) { this.gT = 0; this.step(look, 0); if (v > 150) { this.smp('yumusak', Math.min(0.42, v / 1000), { lp: 1600 }); this.smp('kumas', 0.09); } if (v > 330) this.breath(false, Math.min(1, v / 600)); }
  // ── nefes: hepsi aynı ses yolundan
  quietFor(t) { this.busyB = this.c.currentTime + t; }
  breath(inn, e) { if (!this.on || e < 0.12 || this.c.currentTime < this.busyB) return; const s = e > 0.55; this.smp(inn ? (s ? 'solal' : 'alis') : s ? 'solver' : 'veris', (inn ? 0.05 : 0.06) + (inn ? 0.17 : 0.22) * e, { a: s ? 0 : 0.03 }); }
  hold() { if (!this.on) return; if ((this.hl?.vex?.g || 0) > 0.05) { this.smp('derin', 0.3); this.quietFor(1.6); return; } // vesvesenin ortasında yalnız soluk duyulur, ardından hiçbir şey
    this.smp('derin', 0.4); this.smp('dalis', 0.42, { at: 0.42, tune: true }); this.quietFor(0.8); }
  release(left) { if (!this.on) return; this.smp('cikis', 0.26, { tune: true }); if (left > 0.02) this.smp('birak', 0.2 + (1 - left) * 0.26, { at: 0.02 }); this.quietFor(1.1); }
  gasp() { if (!this.on) return; this.smp('tukenis', 0.52); this.quietFor(1.15); }
  strainBreath(k) { this.smp('zor', 0.1 + 0.2 * k); }
  beat(k) { this.smp('kalp', 0.55 * k, { rate: 0.96 + k * 0.3, lp: 240 }); }

  rope(kind, v) { const f = { ladder: ['tahta', 0.22], root: ['kayis', 0.26], rope: ['kayis', 0.3], wood: ['tahta', 0.17], off: ['kumas', 0.18] }[kind] || ['kayis', 0.22]; this.smp(f[0], f[1] * v, { lp: 5000 }); if (kind === 'rope') this.smp('gicirti', 0.1 * v, { rate: 0.8, at: 0.12 }); }
  reach(kind) { this.rope(kind, rand(0.4, 0.65)); if (Math.random() < 0.3) this.smp('caba', 0.06); }
  mantle() { this.rope('off', 1); this.smp('cakil', 0.12); this.smp('caba', 0.22, { at: 0.18 }); this.smp('kumas', 0.12, { at: 0.42 }); }
  strain(v) { this.smp('gicirti', 0.04 + 0.13 * v, { rate: rand(0.55, 0.8), lp: 2600 }); }
  put(v = 1) { if (this.can('tasko', 0.35 + 0.55 * v)) { this.smp('derinvur', 0.16 * v); return; } this.smp('maden', 0.3 * v, { rate: 0.8, lp: 2600 }); this.smp('derinvur', 0.16 * v); }
  lever() { if (this.can('kol', 0.85)) return; this.smp('gicirti', 0.3, { rate: 0.8 }); this.smp('demir', 0.2, { at: 0.24, lp: 3000 }); this.smp('derinvur', 0.2, { at: 0.24 }); }
  winch() { if (this.canB && CAN.asansor) { this.can('kilit', 0.25, { rate: 0.85 }); return; } this.smp('zincir', 0.18); this.strain(0.6); }
  drag() { if (this.canB && CAN.surt) return; this.smp('cakil', 0.1, { rate: rand(0.5, 0.65), lp: 1500 }); if (Math.random() < 0.3) this.smp('gicirti', 0.06, { rate: 0.6, lp: 1800 }); }
  goatBell(dist, pan, past) { if (dist > 1500) return; const v = Math.max(0.004, 0.06 * Math.exp(-dist / 620)) * (past ? 1.4 : 0.7), n = 2 + (Math.random() * 3 | 0); let at = 0; for (let i = 0; i < n; i++) { const f = rand(1180, 1230); [1, 2.71, 4.3].forEach((h, j) => this.tone(f * h, v / (1 + j * 1.6), 0.002, 0.5 / (1 + j), { pan, at })); at += rand(0.15, 0.29); } }
  bigBell() { this.duck(0.3, 2.4); this.smp('can', 0.62, { rate: 0.5, tune: true }); this.smp('can', 0.24, { rate: 0.752, tune: true, at: 0.02 }); this.smp('derinvur', 0.3); }
  roar(k) { if (!this.ek('canavar', 0.8 * k, { rate: 0.9 + 0.1 * Math.random() })) this.smp('gicirti', 0.6 * k, { rate: 0.2, lp: 900 }); this.smp('derinvur', 0.4 * k, { rate: 0.7 }); }
  // Dünyanın kızla birlikte kıpırdayan sesleri: yağmur, atkının kumaşı, kulaç, sudan çıkış. ic: çatı altında olmak
  hava(s, t, dt) {
    const p = s.p, L = s.L, C = L.iklim, v = Math.hypot(p.vx, p.vy), h = this.hal('hava'), ic = this.ic || 0; let i = 0; while (i < C.length - 1 && p.x > C[i + 1].x) i++; const nx = C[i + 1], w = nx ? Math.min(900, nx.x - C[i].x) : 1, u = nx ? clamp((p.x - nx.x + w) / w, 0, 1) : 0, k = u * u * (3 - 2 * u), yg = (q) => (q === 2 || q === 3 || q === 8 ? 1 : 0), yag = s.past || s.pro ? 0 : yg(C[i].th) * (1 - k) + (nx ? yg(nx.th) * k : 0);
    this.dongu('yagmur', 0.28 * yag * (1 - 0.7 * ic), 0, 1, { lp: 14000 - 12600 * ic, hiz: s.past ? 0.06 : 0.5, bus: this.air });
    const ruz = (this.esinti || 0.3) * (s.past ? 0.3 : 1); this.dongu('kumas', s.pro || p.swim || s.dead ? 0 : clamp(0.02 + 0.1 * ruz + (p.state === 'climb' ? 0.1 * Math.min(1, Math.abs(p.rope?.om || 0)) : 0) + Math.max(0, v - 110) / 1500 + (p.vy > 260 ? 0.14 : 0) + 0.25 * (s.deve?.fir || 0), 0, 0.34), 0, 0.85 + Math.min(0.5, v / 700), { lp: 3600 });
    if (p.swim) { h.ku = (h.ku ?? 0.2) - dt * (v > 24 ? 1 : 0.35); if (h.ku < 0) { h.ku = rand(0.7, 0.95); h.y = -(h.y || 1); this.smp('kabar', 0.16, { rate: rand(0.55, 0.8), pan: h.y * 0.25, lp: 1500 }); this.smp('sicra', 0.05 + 0.05 * Math.min(1, v / 100), { rate: 0.7, lp: 900, pan: h.y * 0.25, len: 0.5 }); } h.is = 2.6; }
    else { if (h.su && !s.dead) { this.smp('sicra', 0.24, { rate: 0.85, len: 0.7 }); this.can('damla', 0.16, { at: 0.5 }); } if (h.is > 0 && (h.is -= dt) > 0 && Math.random() < dt * 2.4) this.can('damla', 0.07 * h.is, { rate: rand(0.9, 1.5), pan: rand(-0.2, 0.2) }); } h.su = p.swim;
  }
  // Olayın yeri: uzaktaki sandığın suya düşüşü burnunun dibindeymiş gibi duyulmaz. Ardından, ekranda görünüp sesi olmayan olaylar
  olay(e, s) {
    if (!this.on) return; const dx = (e.x ?? s.p.x) - s.p.x; this.oy = Math.abs(dx) > 60 && !s.pro ? { g: clamp(1 - (Math.abs(dx) - 260) / 640, 0, 1), pan: clamp(dx / 420, -0.8, 0.8) } : null; switch (e.type) {
      case 'basla': this.song(false, 0); break; // ad belirirken: ezginin ilk iki sesi
      case 'echoend': this.vr('ters', 0.22, { rate: 1.3 }); this.smp('kumas', 0.12, { rate: 0.6 }); break;
      case 'akintikac': this.smp('sicra', 0.2, { rate: 0.7, lp: 2000 }); this.smp('kabar', 0.16, { at: 0.15, rate: 0.7 }); break;
      case 'salgit': this.smp('kayis', 0.22, { rate: 0.7 }); this.smp('sicra', 0.14, { at: 0.5, rate: 0.6, lp: 1400, len: 0.8 }); break;
      case 'vexilk': for (let i = 0; i < 3; i++) this.smp('fis', 0.16, { at: i * 0.12, pan: i - 1, rate: 1 + i * 0.07 }); break;
      case 'sinekgel': this.can('sinek', 0.16, { len: 0.9, rate: 1.08 }); break;
      case 'kacti': this.can('sinek', 0.2, { len: 0.35, rate: 1.3 }); break;
      case 'loop': this.smp('dalis', 0.16, { rate: 0.7 }); break;
      case 'evdon': this.can('mandal', 0.4, { rate: 0.85 }); break;
      case 'yuvaYikik': this.smp('cakil', 0.16, { rate: 0.6 }); this.smp('gicirti', 0.1, { at: 0.7, rate: 0.5, lp: 1400 }); break;
      case 'tired': this.vr('byver', 0.5, { rate: 0.8 }); break;
      case 'damla': if (e.n !== 1) this.can('damla', 0.14, { rate: 0.8 }); break;
      case 'baktilar': this.smp('kumas', 0.3, { rate: 0.5, lp: 1800 }); break;
      case 'sky': if (e.to === 3) this.smp('can', 0.05, { rate: 1.5, tune: true }); break;
    }
  }
  strike(k) { // yakalanış: diş, su, sarsma
    if (this.canB && CAN.dusme) { if (k === 'bite2') { if (this.cz === 'spike') this.can('kazik', 1); return; } if (k === 'maul') { this.can('pence', 1); this.smp('yumusak', 0.4); return; } if (k === 'bite') { this.can(this.cz === 'fish' ? 'cene' : 'pence', this.cz === 'fish' ? 1 : 0.55, { rate: this.cz === 'fish' ? 1 : 1.12 }); return; } if (k === 'grab') { this.can('pence', 0.8, { rate: 0.85 }); return; } }
    if (k === 'bite2') { this.smp('demir', 0.6, { rate: 0.9 }); this.smp('zincir', 0.4); this.smp('derinvur', 0.4); } else if (k === 'bite') { this.smp('kalas', 0.4, { rate: 0.7, lp: 2600 }); this.smp('derinvur', 0.5); this.smp('dal', 0.4, { len: 1.2 }); } else if (k === 'dive') { this.smp('dal', 0.46, { rate: 0.8 }); for (let i = 0; i < 4; i++) this.smp('kabar', 0.2, { at: 0.3 + i * 0.2, rate: 0.6, lp: 1200 }); } else if (k === 'maul') { this.roar(0.9); this.smp('kumas', 0.5, { rate: 0.8 }); this.smp('yumusak', 0.5); } else if (k === 'shake') { this.smp('kumas', 0.4, { rate: 0.9 }); this.smp('cakil', 0.3, { rate: 0.7 }); this.roar(0.35); } else { this.smp('kumas', 0.4, { rate: 0.6 }); this.roar(0.5); }
  }
  splash(v = 1) { this.smp(v > 0.9 ? 'dal' : 'sicra', 0.42 * Math.min(1.3, v), { len: 1.6 }); this.smp('kabar', 0.15 * v, { at: 0.18 }); this.smp('derinvur', 0.16 * v); }
  thud(v = 1) { this.smp('sandik', 0.42 * v, { rate: 0.82 }); this.smp('yumusak', 0.4 * v, { rate: 0.7, lp: 900 }); this.smp('derinvur', 0.4 * v); if (v > 0.6) this.duck(0.5, 0.35); }
  death(cause) { // ölünce dünya susar
    if (!this.on) return; this.duck(0.05, 1.7); this.ten = 0; this.cur?.t.g.setTargetAtTime(0, this.c.currentTime, 0.12);
    this.cz = cause; if (this.canB && CAN.dusme) { // her ölümün kendi kaydı; soluğu kesilen hep aynı kız
      const c = (n, g, o) => this.can(n, g, o), sol = (g, at, o = {}) => this.can('soluk', g, { at, ...o });
      if (cause === 'drown') c('bogul', 1); else if (cause === 'fish') sol(0.45, 0); else if (cause === 'fall') { c('dusme', 1); sol(0.6, 0.07); this.smp('cakil', 0.25, { at: 0.12, rate: 0.7 }); }
      else if (cause === 'ball') { c('carpis', 1); sol(0.75, 0.05); c('dusme', 0.6, { at: 0.62, rate: 1.08 }); this.smp('zincir', 0.3, { at: 0.08, rate: 0.6 }); }
      else if (cause === 'crush' || cause === 'press') { sol(0.4, 0); c('blok', 0.9, { at: 0.03, rate: 0.75 }); c('dusme', 0.9, { at: 0.03, rate: 0.72 }); this.smp('dal', 0.3, { at: 0.06, len: 0.6 }); }
      else if (cause === 'spike') sol(0.8, 0.04); else if (cause === 'trap') { c('kapan', 1); sol(0.85, 0.05); c('dusme', 0.4, { at: 0.5 }); } else if (cause === 'beast' || cause === 'maw') { sol(0.8, 0); if (cause === 'maw') c('pence', 0.9, { rate: 0.7, at: 0.1 }); }
      else if (cause === 'buried') { c('kum', 0.9); sol(0.6, 0.1); } else { sol(0.55, 0, { rate: 0.94 }); this.smp('kumas', 0.3, { at: 0.5, rate: 0.7 }); this.smp('yumusak', 0.5, { at: 0.75, rate: 0.7 }); }
      this.smp('derinvur', 0.3, { rate: 0.6, at: 0.1 }); this.quietFor(1.8); return;
    }
    if (cause === 'drown') { this.splash(0.8); for (let i = 0; i < 5; i++) this.smp('kabar', 0.2, { at: 0.2 + i * 0.22, rate: rand(0.6, 0.9), lp: 1400 }); } else if (cause === 'fish') { this.thud(1.1); this.splash(1.2); this.smp('gicirti', 0.4, { rate: 0.22, lp: 700 }); } else { this.thud(0.95); this.smp('kumas', 0.24); this.smp('solver', 0.3); }
    this.smp('derinvur', 0.4, { rate: 0.6, at: 0.1 }); this.quietFor(1.8);
  }
  light(i) { this.bowl([19, 12, 7][i], 0.22); this.bowl([24, 19, 12][i], 0.1, { at: 0.5 }); }
  set(i) { this.bowl([7, 0, -5][i], 0.26); this.smp('derinvur', 0.3, { rate: 0.7, at: 0.1 }); }
  creak() { this.smp('gicirti', 0.44, { rate: 0.8 }); this.smp('gicirti', 0.3, { rate: 0.66, at: 0.2 }); }
  snap() { this.smp('kalas', 0.38, { rate: 1.3 }); this.smp('kayis', 0.26); }
  pick() { if (this.can('tasal', 0.6)) { this.smp('caba', 0.24); this.smp('kumas', 0.1); return; } this.smp('maden', 0.17, { rate: 0.9, lp: 2600 }); this.smp('kumas', 0.14); this.smp('caba', 0.24); this.bowl(12, 0.05); }
  plate(on) { if (this.can(on ? 'bas' : 'kalk', on ? 0.85 : 0.6)) { if (on) { this.smp('derinvur', 0.22, { at: 0.1 }); this.bowl(0, 0.06, { at: 0.25 }); } return; } this.smp('tas', 0.36, { rate: on ? 0.62 : 0.8, lp: 2400 }); this.smp('maden', 0.12, { rate: 0.7, lp: 900 }); this.bowl(on ? 0 : -5, on ? 0.08 : 0.05); }
  gate(open) { if (this.canB && CAN.kaldir) { if (open) { this.can('kilit', 0.3, { rate: 1.25 }); this.bowl(7, 0.07, { at: 0.2 }); this.ten *= 0.3; } else { this.can('carp', 0.9); this.duck(0.6, 0.4); } return; } this.smp('zincir', 0.22, { rate: 0.8 }); this.smp('gicirti', 0.2, { rate: 0.6, at: 0.05 }); this.smp('demir', open ? 0.13 : 0.28, { at: open ? 0.45 : 0.8, rate: 0.7, lp: 2200 }); this.smp('derinvur', 0.22, { at: open ? 0.45 : 0.8 }); if (open) { this.bowl(7, 0.09, { at: 0.2 }); this.ten *= 0.3; } }
  echo() { [0, 0.24, 0.5, 0.78].forEach((at, i) => this.bowl(12, 0.13 * 0.55 ** i, { at, pan: i % 2 ? 0.5 : -0.5, lp: 5000 - i * 1100 })); }
  regret() { this.bowl(3, 0.14); this.bowl(2, 0.12, { at: 0.16 }); }
  flutter(pan, v = 1) { for (let i = 0; i < 9; i++) this.smp('kumas', 0.09 * v * (1 - i / 11), { rate: rand(1.6, 2.1), at: i * 0.055 + Math.random() * 0.012, pan, len: 0.12 }); }
  // ── sözler. Fısıltı iki kulak arasında dolaşır, dede uzaktan, iç ses yakından gelir. Uzunluğu döndürür
  // Çevre söze yer açar: yumuşakça çekilir, art arda sözlerde aşağıda bekler, sonra ağır ağır döner. Hiç susmaz
  yerAc(t, du) { for (const [g, k, n] of [[this.amb, 0.5, 1], [this.vur, 0.36, 1], [this.yatS, 0.4 * YAT, YAT]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(k, Math.max(this.c.currentTime, t - 0.12), 0.09); g.gain.setTargetAtTime(n, t + du + 0.9, 1.3); } }
  // Kayıtların kimi kısık kimi yüksek: her cümle aynı seviyeye getirilir
  esit(st, du) { const M = (this.sev ||= new Map()); let k = M.get(st); if (k) return k; const b = this.sozB, d = b.getChannelData(0), a = (st * b.sampleRate) | 0, z = Math.min(d.length, a + ((du * b.sampleRate) | 0)), P = []; for (let i = a; i < z; i += 2400) { let q = 0; for (let j = i; j < i + 2400 && j < z; j += 3) q += d[j] * d[j]; P.push(q / 800); } const m = Math.max(...P) * 0.02, f = P.filter((q) => q > m), v = Math.sqrt(f.reduce((x, y) => x + y, 0) / (f.length || 1)); k = clamp(0.112 / (v || 0.112), 0.65, 2.2); M.set(st, k); return k; }
  speak(text, o = {}) {
    const q = SOZ[text]; if (!q) return 0; const [st, du, who] = q; if (!this.on || !this.sozB || (this.mute && who !== 'fis')) return 0; const c = this.c, t = c.currentTime + (o.at || 0) + 0.12, far = o.far || 0, esk = this.esit(st, du); this.yerAc(t, du);
    const one = (gain, at, pan0, pan1, lp, send, rate = 1) => { const b = c.createBufferSource(), g = this.G(gain * esk), f2 = this.F('lowpass', lp), w = this.G(send); b.buffer = this.sozB; b.playbackRate.value = rate; b.connect(f2); f2.connect(g); let e = g; if (c.createStereoPanner) { e = c.createStereoPanner(); e.pan.setValueAtTime(clamp(pan0, -1, 1), t + at); e.pan.linearRampToValueAtTime(clamp(pan1, -1, 1), t + at + du); g.connect(e); } e.connect(this.voc); e.connect(w); w.connect(this.send); b.start(t + at, st, du); };
    if (who === 'fis') { const d = (this.side = -(this.side || 1)); one(0.6, 0, d * 0.95, -d * 0.5, 9000, 0.3); one(0.25, 0.13, -d * 0.9, d * 0.8, 6000, 0.6, 0.97); one(0.14, 0.31, d * 0.4, -d, 3600, 0.8, 1.04); }
    else if (who === 'ded') one((o.gain ?? 0.8) * (1 - far * 0.45), 0, o.pan || 0, o.pan2 ?? (o.pan || 0), 6500 - far * 5000, 0.12 + far * 0.75);
    else one(who === 'vic' ? 0.78 : 1, 0, 0, 0, 9000, who === 'vic' ? 0.4 : 0.14);
    if (!o.at) this.talk = Math.max(this.talk || 0, t + du); return du;
  }
  // Uzaklaşan yankı: her dönüşte biraz daha kısık, biraz daha boğuk, biraz daha geniş bir yerden gelir
  yanki(text, i) {
    const q = SOZ[text]; if (!q || !this.on || !this.sozB || this.mute) return; const c = this.c, [st, du] = q, t = c.currentTime + 0.02, k = 0.62 ** i, yer = (gain, at, pan, lp, send) => { const b = c.createBufferSource(), g = this.G(gain), f = this.F('lowpass', lp), w = this.G(send); b.buffer = this.sozB; b.playbackRate.value = 1 - i * 0.008; b.connect(f); f.connect(g); let e = g; if (c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = pan; g.connect(e); } e.connect(this.voc); e.connect(w); w.connect(this.send); b.start(t + at, st, du); };
    this.yerAc(t, du); const d = i % 2 ? -1 : 1, lp = 7000 * 0.72 ** i + 500; yer(0.62 * k, 0, d * Math.min(0.7, i * 0.14), lp, 0.3 + i * 0.16); yer(0.3 * k, 0.34, -d * 0.6, lp * 0.7, 0.7); yer(0.16 * k, 0.72, d * 0.85, lp * 0.5, 1);
  }
  // Uzak minareden gelen çağrı: sözü yok, yalnız yönü var
  call(k = 0, v = 1) { if (!this.on || !this.neyB) return; const c = this.c, [st, du] = NEY[[1, 2, 4, 6, 8][k % 5]], b = c.createBufferSource(), f = this.F('lowpass', 1500), g = this.G(0.34 * v), w = this.G(1.1); b.buffer = this.neyB; b.playbackRate.value = 0.75; b.connect(f); f.connect(g); g.connect(this.amb); g.connect(w); w.connect(this.send); this.neT = Math.max(this.neT || 0, c.currentTime + 8); b.start(c.currentTime, st, Math.min(du, 8)); this.bowl(0, 0.12); this.bowl(7, 0.07, { at: 0.8 }); }
  // Yaşlı bir soluk: oyunun başında ve sonunda aynı
  old(inn, v = 1) { this.oi = ((this.oi ?? -1) + (inn ? 1 : 0)) || 0; if (!this.ek(inn ? 'al' : 'ver', 0.75 * v, { i: this.oi, send: 0.1 })) this.smp(inn ? 'alis' : 'birak', 0.36 * v, { rate: 0.68, lp: 3400, i: 1, tune: true }); }
  flood() { this.duck(0.2, 5); this.muzKes(0.15); this.ek('sel', 1); for (let i = 0; i < 9; i++) this.smp('derinvur', 0.14 + i * 0.04, { at: i * 0.55, rate: 0.5 }); }
  // Son ezgi: aynı ney, bu kez tamamı. Dem tutan ses ve uzaktan bendir
  son() { if (!this.on) return; this.sonBit(); const c = this.c, no = this.sNo; this.mT = c.currentTime + 200; this.muzKes(1.2); this.get('son').then((b) => { if (no !== this.sNo) return; const t = c.currentTime, s = c.createBufferSource(), g = this.G(0); s.buffer = b; s.connect(g); g.connect(this.amb); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.95, t + 2); s.start(t); this.sonS = { g: g.gain, s }; s.onended = () => { if (this.sonS?.s === s) this.sonS = null; }; }).catch(() => {}); }
  sonKis(k) { const g = this.sonS?.g; if (!g) return; const t = this.c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(k, t, 1.2); }
  sonBit() { this.sNo = (this.sNo || 0) + 1; const q = this.sonS; if (q) { const t = this.c.currentTime; this.sonS = null; q.g.cancelScheduledValues(t); q.g.setTargetAtTime(0, t, 0.8); q.s.stop(t + 5); } this.jenerikSon(); this.mT = 0; }
  // Jenerik: ezginin baştan sona duyulduğu tek yer. Neyden çekilmiş dem, cümlelerin arasında soluk payı, uzakta bendir. Ney ilk kez karara varır, son ezginin bitişi onu karşılar.
  // saniye 60 ile 90 arası. Gerçek süreyi döndürür, kendiliğinden biter
  jenerik(saniye = 75) {
    if (!this.on) return 0; const S = clamp(saniye, 60, 90), c = this.c; this.sonBit(); this.muzKes(0.8); const no = this.jNo;
    Promise.all([this.get('ney'), this.get('hava'), this.get('varlik'), this.get('son')]).then(([ney, hava, vb, son]) => {
      if (no !== this.jNo) return; const t0 = c.currentTime + 0.05, g = this.G(1.3), y = this.G(0.32), K = []; g.connect(this.amb); g.connect(y); y.connect(this.send);
      const cal = (b, at, st, du, v, a, z) => { const q = c.createBufferSource(), e = this.G(0); q.buffer = b; q.connect(e); e.connect(g); e.gain.setValueAtTime(0, t0 + at); e.gain.linearRampToValueAtTime(v, t0 + at + a); e.gain.setValueAtTime(v, t0 + at + Math.max(a, du - z)); e.gain.linearRampToValueAtTime(0, t0 + at + du); q.start(t0 + at, st); q.stop(t0 + at + du + 0.05); K.push(q); return q; };
      const CUM = [[0.1, 5.65], [5.78, 10.2], [16, 8], [24.35, 6.2], [30.75, 9.5]], P = S < 68 ? CUM.filter((_, i) => i !== 2) : CUM, KARAR = [13.84, 2.25], SON = [83.3, 21.2], ara = clamp((S - 2.5 - P.reduce((q, p) => q + p[1], 0) - KARAR[1] - SON[1]) / (P.length + 1), 0.15, 4);
      let at = 2.4; const bas = S - SON[1] - 0.2, ilk = at + P[0][1] + ara; for (const p of P) { cal(ney, at, p[0], p[1], 0.5, 0.04, 0.25); at += p[1] + ara; } at -= ara * 0.6; cal(ney, at, KARAR[0], KARAR[1], 0.5, 0.05, 1.1);
      const [ds, dd] = HAVA.dem[0], q = cal(hava, 0, ds, bas + 7, 0.44, 3.5, 8); q.loop = true; q.loopStart = ds; q.loopEnd = ds + dd; const [dum, tek] = VAR.bendir; for (let i = 0, b = ilk; b < bas + 8; b += 4.2, i++) { cal(vb, b, dum[0], dum[1], 0.34, 0.002, 0.4); if (i % 2) cal(vb, b + 2.8, tek[0], tek[1], 0.15, 0.002, 0.3); }
      cal(son, bas, SON[0], SON[1], 0.95, 1.5, 3.5).onended = () => { if (no === this.jNo) this.jenerikSon(); }; this.jen = { g, K };
    }).catch(() => {}); return S;
  }
  jenerikSon(k = 1) { this.jNo = (this.jNo || 0) + 1; const q = this.jen; if (!q) return; this.jen = null; const t = this.c.currentTime; q.g.gain.setTargetAtTime(0, t, k / 3); for (const s of q.K) { try { s.stop(t + k * 2); } catch { /* bitmiş */ } } setTimeout(() => q.g.disconnect(), k * 2000 + 4000); }
  // Menü: dem ve arada bir, o güne dek hatırlanan parça. Oyun başlayınca söner. k: biten bölüm sayısı
  menu(on, k = 0) { this.mn = on ? { k, t: 0 } : null; }
  sus() { this.muzKes(0.04); this.duck(0.08, 2.5); }
  cry(k) { this.smp('solal', 0.12 * k, { rate: 1.5, lp: 4200 }); this.smp('veris', 0.1 * k, { rate: 1.55, at: 0.26, lp: 3600 }); }
  whisper() { for (let i = 0; i < 3; i++) this.smp('fis', 0.13, { at: i * 0.28, pan: rand(-1, 1), rate: 0.94 }); }
  lie(n) { for (let i = 0; i < Math.max(2, n / 3); i++) this.smp('fis', 0.24, { at: i * 0.3, pan: Math.sin(i * 1.9) * 0.9, rate: 0.96 }); }
  siren() { if (!this.on) return; for (const [f, v] of [[1, 0.03], [1.006, 0.02]]) { this.tone(120 * f, v, 2.8, 5, { type: 'sawtooth', to: 400 * f, pan: 0.6, bus: this.now }); } }
  // Ezgi: bölüm biterken (k: biten bölüm sayısı) hatırlanan yere kadar çalar; oyunun içinde yalnız tanınan başı duyulur. full: kayıktaki son hâli
  song(full, k) {
    if (!this.on) return 0; const c = this.c, n = c.currentTime; if (full) { this.mT = n + MUZ[4] + 5; this.get('ms').then((b) => this.play1(b, 4, 0.85, 0.05)).catch(() => {}); return MUZ[4]; }
    const uzun = k !== undefined; if (!this.neyB || (!uzun && n < (this.neT || 0))) return 0; this.neySus(0.3); const st = uzun ? EZ0 : 5.8, du = EZGI[uzun ? clamp(k, 0, 9) : Math.min(4, this.ch)] - st, s = c.createBufferSource(), g = this.G(0), w = this.G(0.5), t = n + 0.02;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.44, t + (uzun ? 0.9 : 0.04)); g.gain.setValueAtTime(0.44, t + du - 0.35); g.gain.linearRampToValueAtTime(0, t + du); s.buffer = this.neyB; s.connect(g); g.connect(this.amb); g.connect(w); w.connect(this.send); s.start(t, st); s.stop(t + du + 0.1); this.nS = { s, g: g.gain }; this.neT = n + du + 3; return du;
  }
  neySus(k) { const q = this.nS; if (!q) return; this.nS = null; const t = this.c.currentTime; q.g.cancelScheduledValues(t); q.g.setTargetAtTime(0, t, k); try { q.s.stop(t + k * 5); } catch { /* bitmiş */ } }
  memory() { this.song(false); [0, 7, 12].forEach((q, i) => this.bowl(q + 12, 0.09, { at: i * 0.16 })); }

  // ── her karede: oyunun durumundan karışım çıkar
  update(s, dt, th, paused) {
    if (!this.on) return; const t = this.c.currentTime, p = s.p, past = s.past, set = (a, v, k = 0.12) => this.ayar(a, v, k), low = 1 - s.breath / s.maxBreath, ch = Math.max(0, s.L.chapters.findIndex((q) => q.th === th)); this.ch = ch; this.world(ch, 2.2);
    const T = (v, k = 0.8) => { this.ten += (v - this.ten) * Math.min(1, dt / (v > this.ten ? k : 2.4)); if (this.cur) set(this.cur.t.g, this.ten ** 1.4 * 1.05, 0.15); }, son = this.jen || this.sonS, ney = son || t < (this.neT || 0) - 2.5;
    // bölümün tınısı müzik varken susar, neyin altında çekilir
    if (this.cur) set(this.cur.b.g, 0.3 * BBOY[this.cur.k] * (this.mu && t < this.mu.end - 4 ? 0 : ney ? 0.2 : 1), 1.4);
    if (paused) {
      this.supur(t, true); if (t > (this.dk || 0)) set(this.now.g, son ? 0.3 : 0.55, 0.4); set(this.now.f, 5200, 0.5); set(this.past.g, 0); if (this.bW) { set(this.bW.g, WIND[ch] * 0.5, 0.6); set(this.bC.g, 0); set(this.bS.g, 0); } T(0);
      const m = this.mn; if (this.havB && (m || this.dg?.menu)) { this.dongu('dem', m ? 0.3 : 0, 0, 1, { k: 'menu', bus: this.mus, hiz: m ? 2.5 : 0.8 }); if (m && (m.t += dt) > 5 && t > (this.neT || 0)) { m.t = -rand(26, 40); this.song(false, m.k); } } return;
    }
    if (s.belly) { // balığın karnı: her yandan gelen bir kalp, gerilip gevşeyen kaburgalar. Durdukça hepsi söner, yalnız soluk kalır
      const k = Math.min(1, s.belly.still / 5); this.supur(t, true); set(this.now.f, 260); set(this.now.g, 0.8 * (1 - k)); set(this.past.g, 0); if (this.bC) { set(this.bC.g, 0.24 * (1 - k)); set(this.bC.f, 420); } T(0.75 * (1 - k)); if ((this.nextBeat -= dt) < 0) { this.beat(0.95 - k * 0.5); this.nextBeat = 0.6 + k * 0.75; }
      if ((this.nextNote = (this.nextNote || 0) - dt) < 0) { this.inhale = !this.inhale; this.smp(this.inhale ? 'alis' : 'veris', 0.08 + 0.2 * k); this.nextNote = 1.9; } if ((this.kab = (this.kab ?? 2) - dt) < 0) { this.kab = rand(5, 8); this.can('balik', 0.5 - 0.25 * k, { rate: 0.55, lp: 420, pan: rand(-0.5, 0.5) }); this.smp('gicirti', 0.16 * (1 - k), { rate: 0.34, lp: 600, at: 1.2 }); } return;
    }
    this.supur(t, false); varliklar(this, s, t, dt); this.hava(s, t, dt);
    this.score(s, ch, t); this.canlilar(s);
    set(this.now.f, past ? 240 : 16000 * (1 - 0.95 * Math.min(1, s.drow || 0)), past ? 0.07 : 0.25); if (t > (this.dk || 0)) set(this.now.g, past ? 0.5 : 1, 0.25);
    set(this.past.g, past ? (t < (this.sesT || 0) ? 0.08 : 0.95) : 0, past ? 0.22 : 0.06); set(this.past.f, past ? 7000 - low * 6100 : 400, 0.2);
    this.dry = ch === 3 || ch === 5 || ch === 8 || ch === 9; this.heavy = !!s.load; this.lastLook = p.look; this.gT = Math.abs(p.vx) > 40 && p.ground ? this.gT + dt : Math.max(-0.5, this.gT - dt * 2);
    const inP = s.L.solids.some((o) => o.look === 'plant' && p.x > o.x - 30 && p.x < o.x + o.w + 30), inW = p.y > s.L.well.y + 60 && Math.abs(p.x - s.L.well.x) < 160; set(this.fx.s, inP ? 0.55 : inW ? 0.8 : ROOM[ch][2], 0.5);
    if (this.bW) {
      const gust = this.esinti = 0.62 + 0.38 * Math.sin(t * 0.23) * Math.sin(t * 0.37 + 1) + (p.vy > 260 ? 0.9 : 0); set(this.bW.g, WIND[ch] * gust * (inP || inW ? 0.35 : 1), 0.5); set(this.bW.f, 700 + 2600 * gust, 0.6);
      let d = 1e9; for (const w of s.L.waters) if (w.cur < w.floor - 2) d = Math.min(d, Math.max(0, w.x0 - p.x, p.x - w.x1)); set(this.bS.g, d < 420 ? 0.26 * (1 - d / 420) ** 2 : 0, 0.4); set(this.bC.g, p.swim ? 0.42 : 0, 0.3); set(this.bC.f, 1400, 0.3);
    }
    if (p.pull || p.push) { if (Math.abs(p.vx) > 6 && (this.dT = (this.dT || 0) - dt) < 0) { this.drag(); this.dT = 0.19; } } if (p.state === 'climb' && p.rope?.kind === 'rope' && Math.sign(p.rope.om) !== this.oS) { this.oS = Math.sign(p.rope.om); if (Math.abs(p.rope.th) > 0.16) this.strain(Math.abs(p.rope.th)); }
    if (past && (this.cT = (this.cT || 0) - dt) < 0) { this.cT = rand(0.9, 1.6); for (const q of s.L.cares) if (q.kind === 'cocuk' && Math.abs(q.x - p.x) < 420) this.cry((1 - Math.abs(q.x - p.x) / 420) * (s.cared.has(s.L.cares.indexOf(q)) ? 0.25 : 1)); }
    // gerilim: tehlike yaklaştıkça, daha görünmeden
    const near2 = s.vex > 0.05 ? s.vex : s.nefs ? Math.max(0, 1 - Math.abs(s.nefs.x - p.x) / 420) * (s.nefs.seen ? 0.55 : 1) : s.shade ? Math.max(0, 1 - Math.hypot(s.shade.x - p.x, s.shade.y - p.y) / 330) : 0, ahead = (x, r) => clamp(1 - Math.abs(x - p.x) / r, 0, 1); let z = Math.max(near2 * 0.9, s.fish.on ? 0.45 + clamp(1 - (p.x - s.fish.x) / 420, 0, 1) * 0.6 : 0, s.hunter && s.hunter.st === 'av' ? 0.95 - 0.3 * (s.hunter.sok || 0) : s.hunter && (s.hunter.st === 'yokla' || s.hunter.st === 'uyan' || s.hunter.st === 'ara') ? 0.72 : s.hunter && s.hunter.st === 'uyku' ? ahead(s.hunter.x, 620) * 0.5 : s.well.on && !s.well.st ? 0.8 : s.well.st === 1 ? 0.6 : 0, (past ? 0.25 : 0) + (past ? low * 0.6 : 0));
    for (const b of s.L.balls) z = Math.max(z, ahead(b.x, 520) * 0.55); for (const h of s.L.hammers) z = Math.max(z, ahead(h.x, 420) * 0.5); for (const g of s.L.spikes) if (p.x > g.x0 - 160 && p.x < g.x1 + 40) z = Math.max(z, 0.28); for (const d of s.dooms) z = Math.max(z, d.on ? 0.9 : ahead((d.x0 + d.x1) / 2, 500) * 0.4); if (s.lamp === 1) z = Math.max(z, 0.4); T(clamp(z, 0, 1));
    if (past || low > 0.35) { if ((this.nextBeat -= dt) < 0) { this.beat(past ? 0.28 + low * 0.75 : 0.35 * low); this.nextBeat = past ? 1 - low * 0.55 : 0.8; } }
    if ((this.nextBell -= dt) < 0) { const b = s.L.bells.find((q) => q.x > p.x - 40); if (b) this.goatBell(Math.hypot(b.x - p.x, b.y - p.y), (b.x - p.x) / 500, past); this.nextBell = rand(4, 9); }
    if ((this.nB -= dt) < 0) { this.nB = rand(9, 22); if (!past) this.smp(ch < 2 ? 'kus' : ch === 5 ? 'zincir' : ch === 7 ? 'can' : 'gicirti', ch < 2 ? 0.02 : 0.035, { bus: this.now, pan: rand(-0.9, 0.9), rate: ch < 2 ? 0.9 : rand(0.5, 0.8), lp: ch < 2 ? 2400 : 1500 }); }
    // gülle ve şahmerdan vuruşları konumlarından duyulur
    for (const b of s.L.balls) if (Math.abs(b.x - p.x) < 640) { const v = Math.cos((s.time * 2 * Math.PI) / b.period + b.phase), k = (1 - Math.abs(b.x - p.x) / 640) * (past ? 1 : 0.4), pan = (b.x - p.x) / 400; if (Math.sign(v) !== b.sg) { b.sg = Math.sign(v); this.smp('gicirti', 0.3 * k, { rate: 0.42, pan, lp: 1700 }); } const q = Math.abs(s.ballPos(b).a) < 0.12; if (q && !b.wh) { this.hit('lowpass', 260, 1, 0.5 * k, 0.14, 0.3, { to: 120 }); this.smp('zincir', 0.14 * k, { rate: 0.6, pan }); } b.wh = q; }
    for (const h of s.L.hammers) if (Math.abs(h.x - p.x) < 560) { const q = s.hammerY(h).k > 0.98; if (q && !h.wh) { const k = (1 - Math.abs(h.x - p.x) / 560) * (past ? 1 : 0.35), pan = (h.x - p.x) / 420; this.can('tokmak', 0.8 * k, { pan, lp: past ? 15000 : 900 }) || this.smp('demir', 0.34 * k, { rate: 0.55, lp: 2600, pan }); this.smp('derinvur', 0.5 * k); } h.wh = q; }
  }
}
