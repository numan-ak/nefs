// Yukarıdakinin görüntüsü: ilk seferde yalnız bir atkının ucu, son seferde aşağıda yürüyen sen
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (k) => k * k * (3 - 2 * k);
export function elCiz(R, c, x0, x1, ink, T) {
  const s = R.s, L = s.L; if (!L.el1) return; const f = s.e1?.fig;
  if (f && L.el1.x + f.x > x0 - 100 && L.el1.x + f.x < x1 + 100) { // kenardan bir an görünüp çekilen kırmızı uç
    const u = clamp(f.t / 1.1, 0, 1), a = Math.sin(u * Math.PI), x = L.el1.x + f.x + 14 + u * 34, y = L.el1.y - 171; c.save(); c.globalAlpha *= 0.9 * ease(a); c.strokeStyle = '#b32a27'; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 12; i++) { const k = i / 12, X = x - k * 25, Y = y - 9 - Math.sin(k * 5 - T * 9) * 2.6 * k + k * 5; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); } c.lineWidth = 3; c.stroke(); c.restore();
  }
  const B = R.bel?.elden, G = R.elG; if (B?.o && G.q && B.o.x > x0 - 60 && B.o.x < x1 + 60) {
    const g = B.o, k = ease(B.a); c.save(); c.globalAlpha *= 0.55 * k; const h = c.createRadialGradient(g.x, g.y - 18, 2, g.x, g.y - 18, 58); h.addColorStop(0, 'rgba(255,226,170,.5)'); h.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = h; c.fillRect(g.x - 60, g.y - 78, 120, 120); c.restore(); // o günün ışığı onunla gelir
    c.save(); c.globalAlpha *= k; G.draw(c, { p: { x: g.x, y: g.y, low: g.low, ground: g.g }, dead: 0 }, ink, '#b32a27', { d: [0.3, -0.9], c: 'rgba(255,226,180,.55)', skin: '#4a3a30', cloth: '#1d1613', far: '#0c0908' }); c.restore();
  }
}
