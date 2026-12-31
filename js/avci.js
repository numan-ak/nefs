// Avcı: duyar, kalkar, yoklar, karar verir, koşar ya da sokulur, gerilir, atlar, yorulur. Niyetini hep önce belli eder. Kütlesi vardır; yönünü durmadan değiştiremez.
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), toward = (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));
export const AV = { KOS: 178, YOR: 152, FREN: 640, IVME: 460, DON: 0.2, GER: 0.36, UC: 0.46, HIZ: 345, TOP: 0.42 };

// Kızın çıkardığı ses: koşan duyulur, eğilen duyulmaz
export function gurultu(s) { const p = s.p; if (p.state === 'climb') return 0.12; if (!p.ground) return 0.45; const v = Math.abs(p.vx); return p.low ? v / 420 : clamp(v / 120, 0, 1) + (p.pull && v > 6 ? 0.35 : 0); }

// Tek seferlik ses: bırakılan taş, sert iniş. Uyuyanın kulağına gider
export function tikirti(s, x, y, r, k) { for (const h of s.hunters) if (!h.ozel && h.st === 'uyku' && Math.abs(h.x - x) < r && Math.abs(h.y - y) < 120) h.duy = clamp((h.duy || 0) + k, 0, 1); }

export function avcilar(s, dt) {
  const p = s.p, L = s.L;
  for (const hu of s.hunters) {
    if (hu.ozel) continue; // el.js yönetir
    // Silüet yemdir: avcı, kız burnunun dibine inmedikçe ona gider. Yerdeki silüeti kapar, yüksektekinin altında bekler
    const bait = hu.bait && s.echo && !(Math.abs(p.y - hu.y) < 40 && Math.abs(p.x - hu.x) < 130) ? s.echoAt() : null, d = p.x - hu.x, m = Math.abs(d), hiza = Math.abs(p.y - hu.y) < 34;
    const seen = p.x > hu.x0 - 260 && p.x < hu.x1, tr = s.crates.find((c) => c.trap); hu.t += dt; hu.duy ??= 0; hu.yor ??= 0; hu.hz ??= 0; const ol = (k) => (hu.st = k, hu.t = 0);
    if (hu.st !== 'av') { hu.hz = 0; hu.at = 0; hu.cev = 0; hu.kay = false; hu.yor = Math.max(0, hu.yor - dt * 0.1); }
    if (hu.st === 'uyku') { // kulağı uyumaz: ses arttıkça ve yaklaştıkça başını kaldırır, sonra uyanır
      const ses = gurultu(s), r = hu.bait ? 430 : 105 + 175 * ses, o = hu.duy; // yem odasındaki aç: kokuyu uzaktan alır
      hu.duy = clamp(hu.duy + (seen && m < r ? (m < 95 ? 6 : 1.4 + 3.4 * (1 - m / r)) : -0.35) * dt, 0, 1);
      if (o < 0.3 && hu.duy >= 0.3) s.emit('kulak', { x: hu.x }); if (hu.duy >= 1) { ol('uyan'); s.emit('hirla', { x: hu.x, k: 1 }); } continue;
    }
    if (hu.st === 'uyan') { hu.f = Math.sign(d) || -1; if (hu.t > 0.75) { ol('yokla'); hu.duy = 0; hu.say = 0; } continue; }
    const ses = gurultu(s), kos = () => { ol('av'); hu.lost = 0; hu.sok = 0; s.emit('beast', { x: hu.x }); };
    if (hu.st === 'yokla') { // uyandı ama emin değil: başını kaldırıp dinler, bir iki adım atar, durur. Kımıldarsan karar verir; kıpırdamazsan vazgeçebilir
      hu.f = Math.sign(d) || hu.f; hu.say = clamp((hu.say || 0) + (ses > 0.28 ? dt : -dt * 0.5), 0, 1); const yuru = hu.t > 0.6 && hu.t < 1.35 && m > 150; hu.v = toward(hu.v, yuru ? hu.f * 46 : 0, 200 * dt); hu.x = clamp(hu.x + hu.v * dt, hu.x0, hu.x1);
      if (bait || hu.say > 0.14 || (hiza && m < 130)) kos(); else if (hu.t > 2.3) { if (seen && m < 330 && !p.low) kos(); else ol('ara'); } continue;
    }
    if (hu.st === 'ara') { // izini yitirdi: yeri koklar, öbür yana bakar, döner
      hu.v = toward(hu.v, 0, 500 * dt); if (hu.t > 0.95 && hu.t - dt <= 0.95) hu.f = -hu.f; if (hu.t < dt * 1.5) s.emit('kokla', { x: hu.x }); if (seen && m < 300 && ses > 0.28) kos(); else if (hu.t > 1.9) ol('don'); continue;
    }
    if (hu.st === 'kapan') { if (hu.t < 3 && hiza && d * hu.f > 8 && d * hu.f < 46) s.die('beast'); if (hu.t > 3 && hu.t < 3 + dt * 1.5) s.emit('tired'); continue; }
    if (hu.st === 'ozgur') { hu.f = 1; hu.x += (hu.t > 1.4 ? 34 : 0) * dt; continue; }
    if (hu.st === 'don') { hu.f = Math.sign(hu.home - hu.x) || 1; hu.v = 0; hu.x = toward(hu.x, hu.home, 60 * dt); if (hu.x === hu.home) ol('uyku'); else if (m < 270 && seen && gurultu(s) > 0.25) kos(); continue; }
    // ── av
    const tx = clamp(bait ? bait.x : p.x, hu.x0, hu.x1), yol = tx - hu.x, ist = Math.abs(yol) > 14 ? Math.sign(yol) : hu.f, hiz = Math.abs(hu.v); hu.yor = clamp(hu.yor + (hiz > 130 ? 0.12 : -0.16) * dt, 0, 1); const enc = AV.KOS + (AV.YOR - AV.KOS) * clamp((hu.yor - 0.45) / 0.4, 0, 1);
    // kıpırdamayana koşmaz, sokulur: karnı yerde ilerler, arada donup bakar. Kaçan ise koşturur
    const pusu = !bait && !hu.at && hiza && p.ground && ses < 0.12 && m > 96 && m < 340; hu.sok = clamp((hu.sok || 0) + (pusu ? 1.8 : -5) * dt, 0, 1); hu.sf = hu.sok > 0.5 ? (hu.sf || 0) + dt : 0; const don = hu.sok > 0.5 && hu.sf % 1.5 > 1.05, git = enc * (1 - 0.64 * hu.sok) * (don ? 0 : 1) * (hiza || bait ? 1 : clamp(Math.abs(yol) / 90, 0.3, 1)); hu.don9 = don;
    hu.ust = !bait && !hiza && p.y < hu.y - 40 && Math.abs(p.x - hu.x) < 150 ? (hu.ust || 0) + dt : 0; if (hu.ust > 1.2 && (hu.ust - 1.2) % 3.4 < dt) s.emit('hirla', { x: hu.x, k: 0.7 }); // yetişemediğine bakar, hırlar
    hu.top = Math.max(0, (hu.top || 0) - dt);
    if (hu.at) { // atlayış: önce çöker, sonra yerden kesilir. Havadayken yönü değişmez, altından geçilir
      const o = hu.at; hu.at += dt; if (hu.at < AV.GER) hu.v = toward(hu.v, hu.f * 118, 500 * dt);
      else { if (o < AV.GER) { hu.v = hu.f * AV.HIZ; s.emit('atla', { x: hu.x, f: hu.f }); } const k = (hu.at - AV.GER) / AV.UC; hu.hz = Math.sin(clamp(k, 0, 1) * Math.PI) * 30; if (k >= 1) { hu.at = 0; hu.hz = 0; hu.top = AV.TOP; hu.v = hu.f * 210; s.emit('indi', { x: hu.x }); } }
    } else if (ist !== hu.f || hu.cev) { // dönüş: önce hızını keser, sonra gövdesini çevirir
      if (hiz > 26 && !hu.cev) { if (!hu.kay && hiz > 90) { hu.kay = true; s.emit('kaydi', { x: hu.x, f: hu.f }); } hu.v = toward(hu.v, 0, AV.FREN * dt); }
      else { hu.kay = false; hu.v = 0; hu.cev = (hu.cev || 0) + dt / AV.DON; if (hu.cev >= 0.5 && !hu.dn) { hu.dn = true; hu.f = ist; } if (hu.cev >= 1) { hu.cev = 0; hu.dn = false; } }
    } else { hu.kay = false; hu.v = toward(hu.v, Math.abs(yol) > 6 && !hu.top ? hu.f * git : 0, (hu.top ? AV.FREN * 0.8 : AV.IVME) * dt); if (!bait && !hu.top && hiza && d * hu.f > 40 && d * hu.f < 112 && (hiz > 60 || hu.sok > 0.5)) hu.at = dt; }
    const nx = hu.x + hu.v * dt; hu.x = clamp(nx, hu.x0, hu.x1); if (hu.x !== nx) { hu.v = 0; if (hu.at > AV.GER) { hu.at = 0; hu.hz = 0; hu.top = AV.TOP; } }
    if (bait && Math.abs(bait.y - hu.y) < 34 && Math.abs(bait.x - hu.x) < 30) { s.echo = null; s.emit('echoend'); s.emit('eaten', { x: bait.x, y: bait.y }); }
    hu.lost = !bait && (!seen || m > 620) ? (hu.lost || 0) + dt : 0;
    if (tr && tr.open && hu.hz < 14 && Math.abs(tr.y + tr.h - hu.y) < 6 && Math.abs(hu.x - tr.x - tr.w / 2) < 15) { tr.open = false; tr.grip = false; hu.x = tr.x + tr.w / 2; ol('kapan'); hu.v = 0; hu.at = 0; hu.hz = 0; s.emit('snared', { x: hu.x }); continue; }
    const on = d * hu.f, alti = p.low && p.ground && hu.at > AV.GER; if (hiza && !alti && (hu.at > AV.GER ? on > -13 && on < 44 : on > -14 && on < 29 && !hu.cev)) { s.die('beast'); return; }
    if (hu.lost > 2.4) { hu.lost = 0; ol('ara'); }
  }
}
