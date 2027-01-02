// Üç boyutlu beden: kas ve kemik, yarıçapı değişen küre süpürmeleridir. Ekran kartı her noktada en öndeki yüzeyi bulur,
// komşu kasları birbirine kaynatır; ikinci geçişte kürk, ıslaklık, öz gölge ve arkadan gelen ışık işlenir.
// x öne, y aşağı, z bakana doğru. Bir kas: uçlar (a, b), yarıçaplar, kürk boyu, ton (eksi koyu, artı kemik), ıslaklık, tüy yönü, benek
const KAS = 200, OY = 248, SAT = 2048, KARO = 88, CW = 1280, CH = 800;
const VS = '#version 300 es\nin vec2 p;out vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const F1 = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;uniform sampler2D D;uniform ivec4 dz;uniform vec4 kut;uniform float px,kay;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
void main(){vec2 q=kut.xy+u*kut.zw;float W=0.,S=0.;vec3 N=vec3(0.);vec2 A=vec2(0.);vec4 M=vec4(0.);
 for(int i=dz.x;i<dz.y;i++){vec4 a=texelFetch(D,ivec2(0,i),0),b=texelFetch(D,ivec2(1,i),0);vec3 ba=b.xyz-a.xyz;vec2 pa=q-a.xy;float L=max(dot(ba.xy,ba.xy),1e-3),l=sqrt(L),t0=dot(pa,ba.xy)/L,tc=clamp(t0,0.,1.);
  vec2 pc=pa-ba.xy*t0;float r0=mix(a.w,b.w,tc),d0=dot(pc,pc),wz=ba.z/sqrt(L+ba.z*ba.z);float t=clamp(t0+(r0*wz*sqrt(max(0.,1.-d0/max(r0*r0,1e-4))))/l,0.,1.);
  vec3 c=a.xyz+ba*t;float r=mix(a.w,b.w,t);vec2 e=q-c.xy;float d=length(e),s=r*r-d*d;float h;vec3 nn;if(s>0.){float z=sqrt(s);h=c.z+z;nn=vec3(e,z)/max(r,1e-3);}else{float ds=d-r;h=c.z-ds*(3.+ds*.6)-min(ds*8.,24.);nn=vec3(e/max(d,1e-3),0.);}
  float w=exp(clamp(kay*h,-80.,80.));W+=w;N+=nn*w;S+=exp(-1.5*clamp(d-r,-40.,50.));
  vec4 g=texelFetch(D,ivec2(2,i),0),k=texelFetch(D,ivec2(3,i),0);M+=vec4(g.x,g.y,g.z,k.x)*w;A+=(ba.xy/l)*g.w*w;}
 W=max(W,1e-36);float h=log(W)/kay;N/=W;M/=W;A/=W;float sd=-log(max(S,1e-30))/1.5;
 for(int i=dz.z;i<dz.w;i++){vec4 a=texelFetch(D,ivec2(0,i),0),b=texelFetch(D,ivec2(1,i),0),g=texelFetch(D,ivec2(2,i),0);vec3 ba=b.xyz-a.xyz,P=vec3(q,h);float t=clamp(dot(P-a.xyz,ba)/max(dot(ba,ba),1e-3),0.,1.);vec3 e=P-a.xyz-ba*t;float r=mix(a.w,b.w,t),d=length(e)/max(r,1e-3);if(d<1.){float w=1.-d*d;w*=w;N.xy-=e.xy/r*w*g.x*2.;M.y+=g.y*w;M.z=mix(M.z,g.z,w);M.x*=1.-w*g.w;}}
 N=normalize(N+vec3(0.,0.,1e-3));o0=vec4(N.xy*.5+.5,clamp(h/180.+.5,0.,1.),clamp(.5-sd*px,0.,1.));o1=vec4(A*.5+.5,clamp(M.x/20.,0.,1.),clamp(M.y*.5+.5,0.,1.));o2=vec4(clamp(M.z,0.,1.),clamp(M.w,0.,1.),0.,1.);}`;
const F2 = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D G0,G1,G2,Z;uniform vec4 kut;uniform vec2 olc,ben;uniform vec3 ink,uz,isik,gok,kemik;uniform vec2 L;uniform float T,guc,islak,sis,px,kar,su;uniform vec3 hat;uniform vec4 sur;
vec4 g0(vec2 q){return texture(G0,(q-kut.xy)/kut.zw*olc);}vec4 g1(vec2 q){return texture(G1,(q-kut.xy)/kut.zw*olc);}
float ns(vec2 q){return texture(Z,q/256.).r;}float hs(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
void main(){vec2 q=kut.xy+u*kut.zw,b=q-ben;vec4 a=g0(q),m=g1(q);vec2 k2=texture(G2,u*olc).rg;float boy=m.b*20.;if(a.a<.004&&boy<.3){o=vec4(0.);return;}
 vec2 A=m.rg*2.-1.;float al0=length(A);A=normalize(A+vec2(-.34,.24)+1e-4);A=normalize(A+vec2(sin(T*1.3+b.x*.06+b.y*.04),cos(T*1.1+b.x*.05))*.07*clamp(boy*.25,0.,1.));vec2 Y=vec2(-A.y,A.x);
 float al=a.a,kok=0.,jt=hs(floor(q*px))*.08;vec4 g=a;if(boy>.25){al=0.;for(int i=0;i<11;i++){float k=max(0.,float(i)/10.+jt-.08);vec2 r=q-A*k*boy;r+=Y*((ns(b*.21)-.5)*.34+(ns(b*.8+9.)-.5)*.2)*boy*k;vec4 s=g0(r);float n=ns((r-ben)*.9)*.62+ns((r-ben)*2.1+4.)*.38;float t=s.a*(i==0?1.:smoothstep(k,k+.3,n*1.35-k*.12));if(t>al){al=t;kok=k;if(a.a<.5)g=s;}}}
 if(al<.01){o=vec4(0.);return;}
 if(kar>.5){o=vec4(ink*al,al);return;}
 vec2 nxy=g.rg*2.-1.;float lic=0.,lic2=0.;for(int i=0;i<7;i++){vec2 r=b-A*float(i)*.95+jt*3.;lic+=ns(r*1.5)*.45+ns(r*3.1+5.)*.55;lic2+=ns((r+Y*.5)*1.5)*.45+ns((r+Y*.5)*3.1+5.)*.55;}lic/=7.;lic2/=7.;float kil=clamp(boy*.5,0.,1.)*smoothstep(.9,4.5,px);float ob=ns(b*.33+A*2.)-.5;
 nxy+=Y*((lic-lic2)*1.7+ob*.42*clamp(boy*.14,0.,1.))*kil;float deri=ns(b*.6)*.6+ns(b*1.9)*.4-.5;nxy+=vec2(ns(b*.55+2.)-.5,ns(b*.55+31.)-.5)*.16*(1.-kil);
 float nl=dot(nxy,nxy);vec3 N=vec3(nxy,sqrt(max(.0,1.-nl)));if(nl>1.)N.xy/=sqrt(nl);
 float oc=0.;for(int i=0;i<8;i++){float an=float(i)*.785+jt*9.;vec2 e=vec2(cos(an),sin(an))*(i%2==0?3.2:6.4);vec4 s=g0(q+e);float dh=(s.b-g.b)*180.;oc+=s.a*clamp((dh-1.4)/7.,0.,1.)*clamp(1.6-dh/26.,.25,1.);}oc=1.-min(1.,oc/8.*1.7);
 float go=1.;for(int i=1;i<7;i++){float t=float(i)*2.3+jt*6.;vec4 s=g0(q+L*t);go=min(go,1.-s.a*clamp(((s.b-g.b)*180.-t*.52)/5.,0.,1.));}
 vec3 Lt=normalize(vec3(L,.42));float df=max(0.,dot(N,Lt)),fr=pow(1.-clamp(N.z,0.,1.),1.9),yon=clamp(dot(normalize(N.xy+1e-4),normalize(L))*.75+.32,0.,1.);
 float tuy=mix(1.,.62+.76*smoothstep(.36,.64,lic),kil),ton=clamp(m.a*2.-1.,-1.,1.);
 float sert=max(k2.r,islak),leke=k2.g*smoothstep(.5,.62,ns(vec2(b.x*.2+ns(b*.13)*2.4,b.y*.06+3.)));
 float isi=(df*df*.17+df*.035)*tuy*(1.+deri*.35*smoothstep(1.,4.,px))+fr*yon*1.35*mix(1.,tuy,.6);isi*=(1.-.72*leke)*(1.-kok*.25)*(1.+min(0.,ton)*.95);isi*=mix(.30,1.,oc)*mix(.34,1.,go)*(1.-.55*clamp((.5-g.b)*9.,0.,1.));
 if(su>.01){float yv=ns(vec2(b.x*.035+ns(b*.05)*1.5,b.y*.42))-.5;isi*=1.+yv*1.1*step(.8,su);}float uzk=clamp((.5-g.b)*180./26.,0.,1.);vec3 ta=mix(ink,uz,uzk*sis);vec3 c=mix(ta,isik,clamp(isi*guc,0.,1.));c+=gok*clamp(-N.y*.5+.35,0.,1.)*.035*tuy*oc*(1.+min(0.,ton));
 if(ton>0.)c=mix(c,kemik*(.16+.95*df+.5*fr)*mix(.35,1.,oc),ton);
 if(sert>.01){vec3 H=normalize(Lt+vec3(0.,0.,1.));float sp=pow(max(0.,dot(N,H)),mix(18.,46.,sert))*(.8+.3*deri);c+=isik*sp*sert*mix(.4,1.,go)*(su>.01?.35:.85);}
 if(su>.01){float w=ns(vec2(b.x*.10-T*1.1,b.y*.16+T*.5))*ns(vec2(b.x*.065+T*.8,b.y*.13-T*.35));c+=isik*smoothstep(.27,.42,w)*clamp(-N.y+.15,0.,1.)*.20*su*oc;}
 if(sur.a>0.){float d=dot(hat.xy,q)+hat.z+sin(q.x*.11+T*3.1)*1.1+sin(q.x*.047-T*2.)*1.6;c=mix(c,sur.rgb,sur.a*smoothstep(-2.,8.,d)*(.45+.55*clamp(d/110.,0.,1.)));c+=isik*.35*smoothstep(2.6,0.,abs(d))*1.4;}
 o=vec4(c*al,al);}`;
let H = null;
const renk = (s) => { if (typeof s !== 'string') return s; if (s[0] === '#') { const n = parseInt(s.length < 5 ? s.slice(1).replace(/./g, '$&$&') : s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => v / 255); } return s.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255); };
function kur() {
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const g = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!g) return (H = { yok: true });
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
  const prog = (f, ad) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const U = {}; for (const a of ad) U[a] = g.getUniformLocation(p, a); return { p, U }; };
  let a, b; try { a = prog(F1, ['D', 'dz', 'kut', 'px', 'kay']); b = prog(F2, ['G0', 'G1', 'G2', 'Z', 'kut', 'olc', 'ben', 'ink', 'uz', 'isik', 'gok', 'kemik', 'L', 'T', 'guc', 'islak', 'sis', 'px', 'kar', 'su', 'hat', 'sur']); } catch (e) { console.warn(e); return (H = { yok: true }); }
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const tex = (i, mn, w) => { g.activeTexture(g.TEXTURE0 + i); const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mn); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, mn); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); return t; };
  const fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); for (let i = 0; i < 3; i++) { const t = tex(1 + i, g.LINEAR, g.CLAMP_TO_EDGE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, CW, CH, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, t, 0); } g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1, g.COLOR_ATTACHMENT2]); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) return (H = { yok: true });
  { const n = 256, z = new Uint8Array(n * n); let q = 7; for (let i = 0; i < n * n; i++) { q = (q * 1103515245 + 12345) & 0x7fffffff; z[i] = q >> 16 & 255; } tex(4, g.LINEAR, g.REPEAT); g.texImage2D(g.TEXTURE_2D, 0, g.R8, n, n, 0, g.RED, g.UNSIGNED_BYTE, z); }
  tex(0, g.NEAREST, g.CLAMP_TO_EDGE); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, 4, SAT);
  g.useProgram(a.p); g.uniform1i(a.U.D, 0); g.useProgram(b.p); g.uniform1i(b.U.G0, 1); g.uniform1i(b.U.G1, 2); g.uniform1i(b.U.G2, 3); g.uniform1i(b.U.Z, 4); g.disable(g.BLEND); g.disable(g.DEPTH_TEST);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); H = null; }); return (H = { cv, g, a, b, fb, D: new Float32Array(SAT * 16) });
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const etVar = () => !(H || kur()).yok;

// Kas listesi. don: gövdenin dikey eksende dönüşü (0 yandan, yarım pi bakana dönük), mx: dönüş ekseni; egim: bakışın hafif yukarıdan oluşu
export class Et {
  constructor() { this.d = new Float32Array(OY * 16); this.sil(); }
  sil() { this.n = this.m = 0; this.c = 1; this.s = 0; this.mx = 0; this.eg = 0; return this; }
  don(a, mx = 0, eg = 0) { this.c = Math.cos(a); this.s = Math.sin(a); this.mx = mx; this.eg = eg; return this; }
  yer(p) { const x = p[0] - this.mx, z = p[2] || 0, Z = x * this.s + z * this.c; return [this.mx + x * this.c - z * this.s, p[1] + Z * this.eg, Z]; }
  yaz(i, a, b, ra, rb, q) { const d = this.d, o = i * 16, A = this.yer(a), B = this.yer(b); if (Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) < 0.02) B[0] += 0.02; d[o] = A[0]; d[o + 1] = A[1]; d[o + 2] = A[2]; d[o + 3] = ra; d[o + 4] = B[0]; d[o + 5] = B[1]; d[o + 6] = B[2]; d[o + 7] = rb; for (let k = 0; k < 8; k++) d[o + 8 + k] = q[k] || 0; }
  // mad: [kürk, ton, ıslak, tüy yönü, benek]
  kas(a, b, ra, rb, mad) { if (this.n < KAS) this.yaz(this.n++, a, b, ra, rb, mad); return this; }
  zincir(P, R, mad) { for (let i = 1; i < P.length; i++) this.kas(P[i - 1], P[i], R[i - 1], R[i], mad); return this; }
  // oyuk: göz çukuru, ağız çizgisi, yara. derin, ton, ıslak, tüysüz
  oyuk(a, b, ra, rb, derin, ton = 0, islak = 0, kel = 0) { if (this.m < OY - KAS) this.yaz(KAS + this.m++, a, b, ra, rb, [derin, ton, islak, kel]); return this; }
  kutu(pay = 2) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const d = this.d; for (let i = 0; i < this.n; i++) for (const k of [0, 4]) { const o = i * 16, r = d[o + k + 3] + d[o + 8] * 0.95 + pay; x0 = Math.min(x0, d[o + k] - r); x1 = Math.max(x1, d[o + k] + r); y0 = Math.min(y0, d[o + k + 1] - r); y1 = Math.max(y1, d[o + k + 1] + r); } return [x0, y0, x1 - x0, y1 - y0]; }
}
// Bedeni c'nin o anki eksenlerine çizer. o: { ink, uzak, isik, gok, kemik, L, T, guc, islak, su, sis, kay, ben, yer: zeminin y'si, kar: düz karaltı, cozum }
export function etCiz(c, et, o) {
  const k = et.kutu(); if (o.yer !== undefined) k[3] = Math.min(k[3], o.yer - k[1]); if (k[3] <= 0) return;
  const h = H || kur(); if (h.yok) { c.save(); c.fillStyle = o.ink; const d = et.d; for (let i = 0; i < et.n; i++) { const q = i * 16, a = Math.atan2(d[q + 5] - d[q + 1], d[q + 4] - d[q]), ra = d[q + 3] + d[q + 8] * 0.2, rb = d[q + 7] + d[q + 8] * 0.2; c.beginPath(); c.arc(d[q], d[q + 1], ra, a + 1.571, a - 1.571); c.arc(d[q + 4], d[q + 5], rb, a - 1.571, a + 1.571); c.fill(); } c.restore(); return; }
  const { g, a, b } = h, t = c.getTransform(), ol0 = Math.hypot(t.a, t.b), ol = ol0 * (o.cozum || clamp(3.4 / ol0, 1, 1.8)), px = Math.min(ol, CW / k[2], CH / k[3]), w = Math.max(2, Math.ceil(k[2] * px)), y = Math.max(2, Math.ceil(k[3] * px)), W = Math.min(CW, w), Y = Math.min(CH, y);
  // karolar: her kare yalnız yakınındaki kasları hesaplar
  const nx = Math.ceil(W / KARO), ny = Math.ceil(Y / KARO), q = et.d, D = h.D, K = []; let r = 0; const ek = (i0, i1, X0, Y0, X1, Y1, pay) => { for (let i = i0; i < i1; i++) { const o = i * 16, p = pay + q[o + 8] * (i < KAS ? 1 : 0), x = Math.min(q[o] - q[o + 3], q[o + 4] - q[o + 7]), xx = Math.max(q[o] + q[o + 3], q[o + 4] + q[o + 7]), y = Math.min(q[o + 1] - q[o + 3], q[o + 5] - q[o + 7]), yy = Math.max(q[o + 1] + q[o + 3], q[o + 5] + q[o + 7]); if (x - p < X1 && xx + p > X0 && y - p < Y1 && yy + p > Y0 && r < SAT) { D.set(q.subarray(o, o + 16), r * 16); r++; } } };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X0 = k[0] + i * KARO / px, Y0 = k[1] + j * KARO / px, X1 = X0 + KARO / px, Y1 = Y0 + KARO / px, a0 = r; ek(0, et.n, X0, Y0, X1, Y1, 7); const a1 = r; if (a1 === a0) continue; ek(KAS, KAS + et.m, X0, Y0, X1, Y1, 0.5); K.push([i * KARO, j * KARO, a0, a1, a1, r]); }
  if (!r) return; g.activeTexture(g.TEXTURE0); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 4, r, g.RGBA, g.FLOAT, D);
  g.bindFramebuffer(g.FRAMEBUFFER, h.fb); g.viewport(0, 0, W, Y); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(a.p); g.uniform4f(a.U.kut, k[0], k[1] + k[3], k[2], -k[3]); g.uniform1f(a.U.px, px); g.uniform1f(a.U.kay, o.kay || 0.62); g.enable(g.SCISSOR_TEST); for (const [x, y, ...z] of K) { g.scissor(x, y, KARO, KARO); g.uniform4i(a.U.dz, ...z); g.drawArrays(g.TRIANGLES, 0, 3); } g.disable(g.SCISSOR_TEST);
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, CH - Y, W, Y); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(b.p); const U = b.U, v3 = (n, s) => g.uniform3fv(U[n], renk(s));
  g.uniform4f(U.kut, ...k); g.uniform2f(U.olc, W / CW, Y / CH); g.uniform2f(U.ben, ...(o.ben || [0, 0])); v3('ink', o.ink); v3('uz', o.uzak || o.ink); v3('isik', o.isik || o.ink); v3('gok', o.gok || o.isik || o.ink); v3('kemik', o.kemik || '#cfc4b0');
  { const l = o.L || [0.6, -0.75], n = Math.hypot(...l) || 1; g.uniform2f(U.L, l[0] / n, l[1] / n); } g.uniform1f(U.T, (o.T || 0) % 600); g.uniform1f(U.guc, o.guc ?? 1); g.uniform1f(U.islak, o.islak || 0); g.uniform1f(U.su, o.su || 0); g.uniform1f(U.sis, o.sis ?? 0.8); g.uniform1f(U.px, px); g.uniform1f(U.kar, o.kar ? 1 : 0); g.uniform3f(U.hat, ...(o.hat || [0, 0, 0])); g.uniform4f(U.sur, ...(o.hat ? [...renk(o.sur), 0.62] : [0, 0, 0, 0])); g.drawArrays(g.TRIANGLES, 0, 3);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(h.cv, 0, 0, W, Y, k[0], k[1], k[2], k[3]);
}
