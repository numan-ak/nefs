// Yüz: annesinin yüzü. Yolu onun ışığı kurar; ama baktıkça silinir. Bütünüyle silindiğinde bile saklandığı bir yer vardır
import { disc, rng } from './art.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ez = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const ESIK = 0.1;

export const yuzBas = (s) => { const Y = s.L.yuz; if (!Y) { s.yz = null; return; } const y = s.p.x > Y.ada[1][0] - 4; s.yz = { st: y ? 'yitik' : 'yok', k: 0, cap: 1, bak: 0, t: 0, gel: false }; };
export const yuzVar = (s, o) => (o.yuz === 2 ? s.past && s.yz.st === 'yitik' : !s.past && s.yz.st === 'var' && s.yz.k > ESIK);
export const yuzBolge = (s) => { const Y = s.L.yuz; return !!Y && s.p.x > Y.x0 - 220 && s.p.x < Y.x1 + 60; };
export function yuzAdim(s, dt) {
  const Y = s.L.yuz, z = s.yz, p = s.p; if (!Y || !yuzBolge(s)) return; const de = (n) => { if (!s.said.has('yz' + n)) { s.said.add('yz' + n); s.emit('yuz', { n, yine: s.duyulan.has('yz' + n) }); s.duyulan.add('yz' + n); } }; z.t += dt;
  if (z.st === 'yok') { z.st = 'var'; de(0); }
  if (z.st === 'var') {
    if (s.past) return; const son = p.x > Y.ada[1][0] - 2, ilk = p.x < Y.x0 - 26, bakar = p.face > 0;
    if (son) { z.k = Math.max(0, z.k - dt / 2.4); if (z.k <= 0) { z.st = 'yitik'; z.t = 0; de(4); } return; }
    if (bakar && !ilk) { const o = z.k; z.k = Math.max(0, z.k - dt / 1.6); z.bak += dt; z.cap = Math.max(0.56, 1 - 0.05 * z.bak); if (o > 0.4 && z.k <= 0.4) de(1); if (o > ESIK && z.k <= ESIK) s.emit('yuzson'); }
    else { const o = z.k; z.k = Math.min(z.cap, z.k + dt / 1.05); if (!ilk && o < z.cap && z.k >= z.cap && z.cap < 1) { s.emit('yuzgel'); de(2); } }
    if (p.x > Y.ada[0][0] + 20) de(3);
  } else { if (s.past && p.x < Y.x1) de(5); if (p.x > Y.x1 + 24 && p.ground) de(6); }
}

// Yüz sisten ve ay ışığından yapılmıştır: örtü, ten, burun, gözler, ağız ayrı katmanlardır; ağız önce gider, örtü en son
const N = 460, SC = 2.6; let KAT = null, TUV = null;
const kat = (f) => { const o = document.createElement('canvas'); o.width = o.height = N; const c = o.getContext('2d'); c.translate(N / 2, N / 2 - 6); c.scale(SC, SC); c.lineCap = c.lineJoin = 'round'; f(c); return o; };
// Bulanıklık: küçültüp geri büyütür; her tarayıcıda çalışır
const bulan = (o, m) => { for (const k of m) { const n = Math.round(N / k), a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = a.height = n; b.width = b.height = N; const x = a.getContext('2d'), y = b.getContext('2d'); x.imageSmoothingQuality = y.imageSmoothingQuality = 'high'; x.drawImage(o, 0, 0, n, n); y.drawImage(a, 0, 0, N, N); o = b; } return o; };
// Yumuşak fırça: aynı yolu daralan kalınlıklarla, hafif hafif üst üste sürer
const firca = (c, renk, w, a, yol, n = 7) => { for (let i = 0; i < n; i++) { c.strokeStyle = `rgba(${renk},${a / n * 1.7})`; c.lineWidth = w * (1 - (i / n) * 0.86); c.beginPath(); yol(c); c.stroke(); } };
const leke = (c, renk, x, y, rx, ry, a, d = 0) => { c.save(); c.translate(x, y); c.rotate(d); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(0.45, `rgba(${renk},${a * 0.62})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
const yuzYol = (c) => { c.moveTo(0, -45); c.bezierCurveTo(-22, -45, -30, -25, -28, -4); c.bezierCurveTo(-27, 14, -17, 31, -5, 36.5); c.quadraticCurveTo(0, 38.4, 5, 36.5); c.bezierCurveTo(17, 31, 27, 14, 28, -4); c.bezierCurveTo(30, -25, 22, -45, 0, -45); };
const ortuYol = (c) => { c.moveTo(0, -61); c.bezierCurveTo(-34, -61, -45, -34, -42, -4); c.bezierCurveTo(-40, 24, -48, 44, -76, 64); c.lineTo(76, 64); c.bezierCurveTo(48, 44, 40, 24, 42, -4); c.bezierCurveTo(45, -34, 34, -61, 0, -61); };
// Annenin yüzü gerçek bir hacimdir: bir kez yontulur, ay ışığında pişer. Ağız, göz, burun ayrı ayrı silinebilir
const YONT = `precision highp float;varying vec2 u;uniform vec4 F;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}float sx(float a,float b,float k){return -sm(-a,-b,k);}
float el(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}float ka(vec3 p,vec3 a,vec3 b,float r,float q){vec3 o=p-a,d=b-a;float h=clamp(dot(o,d)/dot(d,d),0.,1.);return length(o-d*h)-mix(r,q,h);}
float ten(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=el(p-vec3(0.,.3,-.06),vec3(.66,.82,.76));d=sm(d,el(p-vec3(0.,-.32,.14),vec3(.47,.6,.52)),.22);d=sm(d,length(q-vec3(.33,-.14,.42))-.17,.24);d=sm(d,length(p-vec3(0.,-.8,.47))-.12,.2);
 d=sm(d,el(p-vec3(0.,.25,.5),vec3(.4,.1,.2)),.2);d=sx(d,-(length((q-vec3(.26,.085,.8))*vec3(1.,1.25,1.))-.15),.13);
 if(F.y>.01){d=sm(d,length((q-vec3(.262,.07,.5))*vec3(1.,1.12,1.))-.142*F.y,.035);}
 if(F.z>.01){float n=ka(p,vec3(0.,.26,.64),vec3(0.,-.14,.81),.06,.078);n=sm(n,length(p-vec3(0.,-.16,.815))-.074,.06);n=sm(n,length(q-vec3(.074,-.19,.74))-.05,.06);d=sm(d,n+(1.-F.z)*.12,.09);}
 if(F.x>.01){float l=el(q-vec3(.055,-.425,.645),vec3(.115,.04,.075));l=sm(l,el(p-vec3(0.,-.495,.635),vec3(.125,.048,.075)),.014);d=sm(d,l+(1.-F.x)*.1,.035);d=sx(d,-(length(p-vec3(0.,-.32,.755))-.03),.05);}return d;}
float kiv(vec3 p){float a=atan(p.x,p.y+.2);return .02*sin(a*9.+p.y*4.+sin(p.z*5.)*1.2)+.012*sin(a*19.+p.z*7.);}
float ortu(vec3 p){float d=el(p-vec3(0.,.2,-.16),vec3(.92,1.08,.98));d=sm(d,el(p-vec3(0.,-.98,-.06),vec3(.74,.72,.72)),.42);d=sm(d,el(p-vec3(0.,-2.,-.2),vec3(1.5,.95,.85)),.6);d+=kiv(p)*smoothstep(-.1,-1.,p.y)*1.8+kiv(p*1.1)*.5;
 vec3 o=p-vec3(0.,-.03,.0);float y=max(el(vec3(o.xy,0.),vec3(.575+.02*sin(o.y*6.),.865,1.)),-p.z-.1);d=sx(d,-y,.07);return d;}
float ad(vec3 p){return min(F.w>.5?ten(p):9.,ortu(p));}
mat3 dn(float a,float b,float c){float s=sin(a),k=cos(a),t=sin(b),m=cos(b),e=sin(c),f=cos(c);return mat3(k,0.,-s,0.,1.,0.,s,0.,k)*mat3(1.,0.,0.,0.,m,t,0.,-t,m)*mat3(f,e,0.,-e,f,0.,0.,0.,1.);}
float gur(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){mat3 M=dn(-.46,.24,.06);vec2 q=(u-.5)*vec2(3.5,3.5)+vec2(0.,-.14);vec3 o=vec3(q,3.),d=vec3(0.,0.,-1.);float t=0.,h=1.;for(int i=0;i<110;i++){h=ad((o+d*t)*M);if(h<.0012||t>5.5)break;t+=h*.72;}
 if(t>5.5||h>.02){gl_FragColor=vec4(0.);return;}vec3 w=o+d*t,p=w*M;vec2 e=vec2(.0035,-.0035);vec3 n=normalize(e.xyy*ad((w+e.xyy)*M)+e.yyx*ad((w+e.yyx)*M)+e.yxy*ad((w+e.yxy)*M)+e.xxx*ad((w+e.xxx)*M));
 float te=F.w>.5&&ten(p)<ortu(p)?1.:0.;vec3 L=normalize(vec3(-.5,.66,.66));float sh=1.,k=.05;for(int i=0;i<26;i++){float r=ad((w+n*.012+L*k)*M);sh=min(sh,5.*r/k+.1);k+=clamp(r,.025,.16);if(k>2.2||sh<.02)break;}sh=mix(clamp(sh,0.,1.),1.,te*.72);float ao=0.,g=1.;for(int i=1;i<6;i++){float r=.055*float(i);ao+=(r-ad((w+n*r)*M))*g;g*=.72;}ao=clamp(1.-1.7*ao,0.,1.);
 float df=dot(n,L),lam=mix(max(df,0.),clamp(df*.62+.38,0.,1.),te*.55);float al=1.;vec3 c=te>.5?vec3(.93,.84,.82):vec3(.3,.33,.41);float dk=0.;vec3 a=vec3(abs(p.x),p.yz);
 if(te>.5){float ya=smoothstep(.3,.0,length(a-vec3(.34,-.16,.52)));c=mix(c,vec3(.95,.72,.7),ya*.35);
  if(F.y>.01){float x=(a.x-.262)/.15,yy=.07-.062*(1.-x*x)+.018*x;float kr=smoothstep(.016,.004,abs(p.y-yy))*smoothstep(1.06,.86,abs(x));c=mix(c,vec3(.07,.06,.09),kr*F.y);float ki=smoothstep(.034,.0,yy-p.y)*step(p.y,yy)*smoothstep(.0,.9,x+.25)*smoothstep(1.2,.9,abs(x));c=mix(c,vec3(.1,.08,.1),ki*F.y*.6*(.4+.6*step(.45,fract(x*9.))));c*=1.-.22*F.y*smoothstep(.022,.0,abs(p.y-.137-.02*(1.-x*x)))*smoothstep(1.,.6,abs(x));
   float kx=(a.x-.26)/.2,ky=.262+.05*(1.-kx*kx)-.012*kx;float ka2=smoothstep(.03-.012*kx,.006,abs(p.y-ky))*smoothstep(1.05,.75,abs(kx));c=mix(c,vec3(.16,.13,.14),ka2*.82*F.y);}
  if(F.x>.01){float r=(p.x*p.x)/(.155*.155)+pow((p.y+.452)/.086,2.);c=mix(c,vec3(.72,.38,.4),smoothstep(1.,.5,r)*.4*F.x);dk=F.x*smoothstep(2.1,.8,r);float cz=smoothstep(.013,.003,abs(p.y+.458-.016*cos(p.x*30.)*exp(-p.x*p.x*90.)))*smoothstep(.17,.12,abs(p.x));c=mix(c,vec3(.2,.07,.09),cz*F.x);}
  if(F.z>.01)c=mix(c,vec3(.12,.06,.07),smoothstep(.03,.012,length((a-vec3(.04,-.245,.79))*vec3(1.,1.5,.5)))*.85*F.z);}
 vec3 H=normalize(L+vec3(0.,0.,1.));float sp=pow(max(dot(n,H),0.),te>.5?24.:12.)*sh*(te>.5?.16:.06)*(1.-.85*dk),ri=pow(1.-max(n.z,0.),3.)*max(n.y*.5+.5,0.);
 vec3 is=c*(vec3(.95,1.,1.12)*1.12*lam*sh+vec3(.16,.2,.33)*ao*(.6+.4*n.y)+vec3(.1,.05,.05)*te*ao)+sp+vec3(.3,.38,.6)*ri*.22*ao;is=is/(1.+is*.28);is+=(gur(gl_FragCoord.xy)-.5)*.02;
 is*=mix(vec3(1.),vec3(.82,.74,.73),dk);float lu=dot(is,vec3(.3,.5,.2));al=mix(.82,1.,smoothstep(.0,.2,lu))*smoothstep(.0,.3,n.z)*smoothstep(-1.6,-.75,w.y-.12*w.x);gl_FragColor=vec4(is*al,al);}`;
export function yont() {
  const n = N * 2, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) return null;
  try { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, YONT]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); g.viewport(0, 0, n, n);
    const L = [[0, 0, 0, 0, 0.02], [0, 0, 0, 1, 0.07], [0, 0, 1, 1, 0.11], [0, 1, 1, 1, 0.16], [1, 1, 1, 1, 0.25]].map((q) => { g.uniform4f(g.getUniformLocation(p, 'F'), ...q.slice(0, 4)); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); const o = document.createElement('canvas'); o.width = o.height = N; const k = o.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(cv, 0, 0, N, N); return [o, q[4]]; }); g.getExtension('WEBGL_lose_context')?.loseContext(); return L;
  } catch (e) { console.warn(e); return null; }
}
const KOYU = '18,22,38', ACIK = '236,240,255';
function boya() { // WebGL yoksa elle boyanmış yüz
  const ortu = kat((c) => {
    let g = c.createLinearGradient(-40, -50, 46, 50); g.addColorStop(0, 'rgba(206,216,246,.92)'); g.addColorStop(0.45, 'rgba(120,132,172,.8)'); g.addColorStop(1, 'rgba(46,54,86,.62)'); c.fillStyle = g; c.beginPath(); ortuYol(c); c.fill();
    // kıvrımlar: çenenin altında toplanır, omuza dökülür; kumaş gibi yumuşak geçer
    const kv = bulan(kat((q2) => { const K = (p, w, a) => { firca(q2, KOYU, w, a, (q) => { q.moveTo(p[0], p[1]); q.bezierCurveTo(...p.slice(2)); }); firca(q2, ACIK, w * 0.6, a * 0.55, (q) => { q.moveTo(p[0] - 5, p[1] + 2); q.bezierCurveTo(p[2] - 5, p[3], p[4] - 5, p[5] - 2, p[6] - 5, p[7] - 4); }); };
      K([-31, -40, -42, 4, -32, 34, 0, 50], 8, 0.55); K([32, -38, 42, 8, 30, 38, -20, 60], 9, 0.7); K([-43, -6, -41, 32, -54, 48, -78, 66], 9, 0.5); K([-33, 26, -26, 46, -34, 58, -46, 74], 8, 0.5); K([27, 24, 34, 44, 50, 56, 72, 70], 10, 0.55); K([2, 44, 10, 52, 4, 62, -4, 76], 8, 0.5); K([-18, 44, -16, 54, -22, 62, -28, 76], 6, 0.35); K([40, -14, 43, 20, 50, 42, 78, 62], 6, 0.4); K([-6, -60, -28, -54, -38, -34, -39, -10], 5, 0.25);
      firca(q2, KOYU, 7, 0.9, (q) => yuzYol(q)); }), [5, 7]);
    c.save(); c.beginPath(); ortuYol(c); c.clip(); c.drawImage(kv, -N / 2 / SC, (-N / 2 + 6) / SC, N / SC, N / SC); c.restore();
    c.globalCompositeOperation = 'destination-out'; g = c.createLinearGradient(0, 34, 0, 66); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(-90, 34, 180, 40);
  });
  const ten = bulan(kat((c) => {
    let g = c.createRadialGradient(-9, -18, 3, 3, -4, 47); g.addColorStop(0, '#f6f7ff'); g.addColorStop(0.42, '#cfd6ee'); g.addColorStop(0.78, '#8a94b8'); g.addColorStop(1, '#4a5478'); c.fillStyle = g; c.beginPath(); yuzYol(c); c.fill(); c.save(); c.beginPath(); yuzYol(c); c.clip();
    firca(c, KOYU, 17, 0.62, (q) => { q.moveTo(0, -48); q.bezierCurveTo(-24, -48, -33, -25, -31, -4); }); firca(c, KOYU, 22, 0.8, (q) => { q.moveTo(0, -48); q.bezierCurveTo(26, -48, 34, -25, 32, -2); q.bezierCurveTo(31, 18, 18, 34, 6, 40); }); // örtünün alna ve yanağa düşen gölgesi
    leke(c, KOYU, 17, 14, 12, 20, 0.34, 0.4); leke(c, KOYU, -20, 17, 7, 14, 0.26, -0.4); leke(c, ACIK, -13, 7, 9, 8, 0.5); leke(c, ACIK, 11, 6, 7, 7, 0.24); leke(c, ACIK, -1, 31, 6, 4, 0.36); leke(c, KOYU, 0, 27, 7, 2.4, 0.3); c.restore();
  }), [3]);
  const burun = kat((c) => { firca(c, KOYU, 5, 0.42, (q) => { q.moveTo(4, -13); q.bezierCurveTo(3, -4, 4.6, 3, 5.4, 8); }); firca(c, ACIK, 3.4, 0.75, (q) => { q.moveTo(-0.6, -14); q.bezierCurveTo(-0.8, -4, -1, 2, -0.8, 7); }); leke(c, ACIK, -0.8, 7.6, 3, 2.6, 0.7); leke(c, KOYU, 0.4, 11.4, 6.6, 2, 0.62); leke(c, KOYU, -3, 11, 1.7, 1, 0.7); leke(c, KOYU, 3.2, 11, 1.8, 1, 0.75); leke(c, KOYU, 0, 14.6, 1.8, 3, 0.22); });
  const goz = kat((c) => { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); leke(c, KOYU, 12, -7, 9.6, 6.4, 0.46); leke(c, ACIK, 12.4, -5.6, 6.6, 3, d < 0 ? 0.28 : 0.2); firca(c, KOYU, 2.1, 1.1, (q) => { q.moveTo(5.8, -3.6); q.bezierCurveTo(8.6, -0.7, 15.4, -0.5, 19, -3.9); }, 4); firca(c, KOYU, 1.2, 0.5, (q) => { q.moveTo(6.6, -8.6); q.bezierCurveTo(9.6, -11, 15.6, -10.8, 18.6, -7.4); }, 4); c.strokeStyle = `rgba(${KOYU},.62)`; c.lineWidth = 0.55; c.beginPath(); for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(7.4, 18.6, u), y = -3.4 + Math.sin(u * Math.PI) * 2.1; c.moveTo(x, y); c.quadraticCurveTo(x + 0.4 + u * 0.8, y + 1.6, x + 0.6 + u * 2.2, y + 2.1 - u * 0.5); } c.stroke();
    firca(c, KOYU, 2.7, 0.8, (q) => { q.moveTo(4.6, -14.6); q.bezierCurveTo(8.6, -18, 15.4, -18.4, 21.4, -13.4); }, 4); leke(c, KOYU, 12, 3.4, 7, 2, 0.16); c.restore(); } });
  const agiz = kat((c) => { leke(c, KOYU, 0, 24.4, 7, 1.9, 0.4); c.fillStyle = 'rgba(112,78,104,.72)'; c.beginPath(); c.moveTo(-8.8, 20.4); c.bezierCurveTo(-5, 17.8, -2.4, 16.8, 0, 18); c.bezierCurveTo(2.4, 16.8, 5, 17.8, 8.8, 20.4); c.bezierCurveTo(4.6, 24.6, -4.6, 24.6, -8.8, 20.4); c.fill(); leke(c, ACIK, -1.4, 22, 4.6, 1.3, 0.5); firca(c, KOYU, 1.1, 1, (q) => { q.moveTo(-9.4, 19.9); q.bezierCurveTo(-4.6, 20.9, -2, 20.2, 0, 20.7); q.bezierCurveTo(2, 20.2, 4.6, 20.9, 9.4, 19.9); }, 3); leke(c, KOYU, -10, 19.8, 1.9, 1.5, 0.42); leke(c, KOYU, 10, 19.8, 1.9, 1.5, 0.42); });
  return [[bulan(ortu, [1.8]), 0.1], [ten, 0.07], [bulan(burun, [2.4]), 0.11], [bulan(goz, [1.5]), 0.16], [bulan(agiz, [1.7]), 0.25]];
}
function kur() {
  const r = rng(61), del = Array.from({ length: 58 }, () => { const a = r() * TAU, d = Math.sqrt(r()); return { x: Math.cos(a) * d * 46, y: Math.sin(a) * d * 56 - 4, r: 9 + r() * 13, e: clamp(0.3 - d * 0.24 + (r() - 0.5) * 0.1, 0.02, 0.28), f: r() * TAU }; }); // önce yüzün ortası açılır, kenar en son
  const toz = Array.from({ length: 90 }, () => { const a = r() * TAU, d = Math.sqrt(r()); return { x: Math.cos(a) * d * 40, y: Math.sin(a) * d * 54 - 4, e: 0.08 + r() * 0.5, v: 26 + r() * 50, f: r() * TAU, r: 0.35 + r() * 0.7 }; });
  return { L: yont() || boya(), del, toz };
}
function yuz(c, x, y, b, k, T, sicak) {
  KAT ||= kur(); TUV ||= document.createElement('canvas'); if (TUV.width !== N) TUV.width = TUV.height = N; const o = TUV.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, N, N);
  for (const [im, th] of KAT.L) { const a = ez((k - th + 0.1) / 0.2); if (a > 0.01) { o.globalAlpha = a; o.drawImage(im, 0, 0); } }
  o.globalAlpha = 1; o.setTransform(SC, 0, 0, SC, N / 2, N / 2 - 6); o.globalCompositeOperation = 'destination-out'; if (k < 0.99) for (const q of KAT.del) { const u = ez((q.e - k + 0.04) / 0.12); if (u > 0.01) leke(o, '0,0,0', q.x + Math.sin(T * 0.6 + q.f) * 2, q.y + Math.cos(T * 0.5 + q.f) * 2, q.r * (0.5 + u), q.r * (0.5 + u), u); }
  if (sicak) { o.globalCompositeOperation = 'source-atop'; o.fillStyle = 'rgba(255,196,112,.36)'; o.fillRect(-90, -90, 180, 180); }
  const t = sicak ? '255,214,150' : '190,206,255'; c.save(); c.globalCompositeOperation = 'lighter'; leke(c, t, x, y, 170 * b, 160 * b, 0.26 * clamp(k * 1.6, 0, 1)); c.globalCompositeOperation = 'source-over'; c.globalAlpha = clamp(k * 3, 0, 1) * 0.9; const w = (N / SC) * b; c.drawImage(TUV, x - w / 2, y - w / 2 + (6 / SC) * b, w, w); c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
  for (const q of KAT.toz) { const u = (q.e - k + 0.05) / 0.4; if (u <= 0 || u >= 1) continue; c.fillStyle = `rgba(${t},${Math.sin(u * Math.PI) * 0.8})`; disc(c, x + (q.x + Math.sin(T + q.f) * 4 + u * 26) * b, y + (q.y - u * q.v) * b, q.r); } c.restore();
}
export function yuzCiz(R, c, x0, x1, T, past) {
  const s = R.s, Y = s.L.yuz, z = s.yz, p = s.p; if (!Y || x1 < Y.x0 - 400 || x0 > Y.x1 + 500) { R.yzx = undefined; return; }
  const v = R.view(), sakli = z.st === 'yitik', bit = 1 - ez((p.x - Y.x1 - 40) / 300), k = (past ? (sakli ? 1 : 0) : sakli ? 0 : z.k), hx = R.vx + v.w * 0.72 - clamp((p.x - Y.x0) * 0.03, -10, 60), hy = Y.y - 172 + Math.sin(T * 0.5) * 3; { const dt = clamp(T - (R.yzt ?? T), 0, 0.05); R.yzt = T; R.yzk = lerp(R.yzk ?? 0, k, 1 - Math.exp(-dt * (past && sakli ? 3 : 40))); } const kk = R.yzk * bit;
  if (kk > 0.01) yuz(c, hx, hy, 1.12, kk, T, past);
  // ışığından yol: yüz silinirken titrer
  c.save(); c.globalCompositeOperation = 'lighter'; const yol = (x, w, a, t) => { if (a < 0.01) return; const g = c.createLinearGradient(0, Y.y - 2, 0, Y.y + 40); g.addColorStop(0, `rgba(${t},${0.44 * a})`); g.addColorStop(1, `rgba(${t},0)`); c.fillStyle = g; c.fillRect(x, Y.y, w, 40); c.fillStyle = `rgba(${t},${a})`; c.fillRect(x, Y.y, w, 1.9); };
  if (!past && z.st === 'var') { const a = z.k <= ESIK ? 0 : clamp(0.3 + z.k, 0, 1) * (z.k < 0.42 ? 0.6 + 0.4 * Math.sin(T * 38) : 1); for (const o of Y.yol) yol(o[0], o[1], a, '214,224,255'); }
  if (past && sakli) yol(Y.son[0], Y.son[1], R.yzk, '255,228,170'); c.restore();
}
