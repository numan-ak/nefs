// Et: karanlığın bedeni. Kemiklerden hacim kurar, ışığı yüzeyinde gezdirir, kıyısını duman gibi çözer.
// Bedeni (kemik) her karede gölgelendirici doldurur; duman sabit adımla yürür, kare hızından etkilenmez
const MAX = 64, DN = 144, VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const BAS = `precision highp float;varying vec2 u;uniform sampler2D Z;uniform float T;
float n(vec2 q){return texture2D(Z,q).r;}`;
// Alan: p birim uzayında (ayak 0,0; yukarı eksi). Dönen: kıyıya uzaklık, yüzey yönü, derinlik, kumaş mı
const ALAN = BAS + `
uniform vec4 A[${MAX}];uniform vec4 B[${MAX}];uniform vec4 C[${MAX}];uniform vec4 D1,D2,Y,AG,AG2;uniform vec4 BB;uniform int N;uniform float yum,kat;
float dG;vec3 nG;float zG,mG,eG;
void alan(vec2 p){dG=1e3;nG=vec3(0.,0.,1.);zG=mG=eG=0.;if(p.x<BB.x||p.y<BB.y||p.x>BB.z||p.y>BB.w)return;float s=1e3,W=0.;vec3 no=vec3(0.);float zz=0.,mm=0.,ee=0.;
 for(int i=0;i<${MAX};i++){if(i>=N)break;vec4 a=A[i],b=B[i],c=C[i];vec2 ba=a.zw-a.xy,pa=p-a.xy;float t=clamp(dot(pa,ba)/(dot(ba,ba)+1e-4),0.,1.);vec2 q=pa-ba*t;float r=mix(b.x,b.y,t),d=length(q),e=d-r;
  float h=clamp(.5+.5*(s-e)/yum,0.,1.);s=mix(s,e,h)-yum*h*(1.-h);
  if(e<yum*.8){float R=r+yum*.5;vec2 m=q/R;float l=min(dot(m,m),1.),nz=sqrt(1.-l*.96),z=mix(b.z,b.w,t)+nz*r;float w=exp2(z*1.7)*smoothstep(yum*.8,-.25,e);no+=w*vec3(m,nz);zz+=w*z;mm+=w*c.x;ee+=w*mix(c.y,c.z,t);W+=w;}}
 if(D2.z>.5){vec2 ax=D1.zw-D1.xy;float L=length(ax);ax/=L;vec2 yn=vec2(-ax.y,ax.x);vec2 q=p-D1.xy;float v=dot(q,ax)/L,x=dot(q,yn),vc=clamp(v,0.,1.7),hw=mix(D2.x,D2.y,pow(min(vc,1.),.7));x+=sin(v*2.6+T*1.3+D2.w)*.9*max(0.,v-.5);
  float us=(x/hw*.5+.5)*6.,id=clamp(floor(us),0.,5.),fx=us-id-.5,bo=fract(sin(id*12.9+floor(D2.w*3.)+3.1)*43758.5),len=.72+.95*bo*kat,acl=smoothstep(.5+.25*bo,len,v),e=max(abs(x)-hw,-v*L-1.);e=max(e,(abs(fx)-(.58-.36*acl))*hw*.34*step(.42,v)+step(v,.42)*-9.);e=max(e,(v-len)*L);
  float h=clamp(.5+.5*(s-e)/yum,0.,1.);s=mix(s,e,h)-yum*h*(1.-h);
  if(e<yum*.8){float m=clamp(x/(hw+.5),-1.,1.),nz=sqrt(1.-m*m*.96);vec2 k=yn*(m*.7+fx*1.5*smoothstep(.0,.5,v))+ax*(-.12);float z=nz*hw*.6+1.3-bo*1.1*v;float w=exp2(z*1.7)*smoothstep(yum*.8,-.25,e);no+=w*normalize(vec3(k,nz+.1));zz+=w*z;ee+=w*smoothstep(.75,1.,v/len)*.35;W+=w;}}
 dG=s;nG=W>0.?normalize(no/W+1e-5):vec3(0.,0.,1.);zG=W>0.?zz/W:0.;mG=W>0.?mm/W:0.;eG=W>0.?ee/W:0.;}`;
// Dumana kaynak: bedenin kıyısından kopan yamalar. Bütün beden değil; yoksa arkasında kopyası kalır
const KAY = ALAN + `uniform vec4 V;uniform vec2 K;uniform sampler2D E;uniform float dt,kop,tum,ru,r0;
 float hs(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233))+r0)*43758.5453);}
 void main(){vec2 q=u;float a=n(q*.9+vec2(T*.021,-T*.05)),b=n(q*.9+vec2(.37-T*.017,.61-T*.043)),c=n(q*2.6+vec2(-T*.05,-T*.09)),d=n(q*2.6+vec2(.5+T*.04,-T*.1));
 vec2 v=vec2(a-b,c-d)*vec2(.42,.26)+vec2((c-.5)*.16+ru,.11);vec2 g=q-v*dt+K;float e=texture2D(E,g).r;vec2 h=vec2(1.4/${DN}.,0.);float o=(texture2D(E,g+h).r+texture2D(E,g-h).r+texture2D(E,g+h.yx).r+texture2D(E,g-h.yx).r)*.25;e=mix(e,o,.26);
 if(g.x<.01||g.x>.99||g.y<.01||g.y>.99)e=0.;e=e*exp(-dt*(2.3+2.6*(1.-e)))-dt*.06;
 vec2 p=vec2(mix(V.x,V.z,q.x),mix(V.w,V.y,q.y));alan(p);float y=n(p*.03+vec2(T*.35,T*.5))*.5+n(p*.09+vec2(-T*.7,T*.8))*.5;
 float s=smoothstep(1.,-1.6,dG)*mix(smoothstep(.6-.14*kop,.8-.12*kop,y),1.,tum)*min(1.,.3+.45*kop);
 e=max(e,s);gl_FragColor=vec4(clamp(e+(hs(q*${DN}.)-.5)/255.,0.,1.),0.,0.,1.);}`;
// Son görüntü: ıslak kurum. hal 0: nefis, 1: soluktan kalan iz
const CIZ = ALAN + `uniform sampler2D E;uniform vec4 V;uniform vec2 Lg,K;uniform vec3 R;uniform float coz,hal,isl,fl,az,dum,duz;uniform float yon,ol,kan;
 void main(){vec2 p=vec2(mix(V.x,V.z,u.x),mix(V.w,V.y,u.y));alan(p);
 vec2 m=p*.05*ol,ak0=vec2(p.x*.075,p.y*.021)*ol;float g1=n(m+vec2(0.,-T*.045)),g2=n(m*2.7+vec2(.3+T*.01,-T*.09)),g3=n(ak0*2.+vec2(.7,-T*.035)),g4=n(m*9.);
 float ar=clamp(-p.x*yon*.05+.35,0.,1.);float er=(coz*(.35+ar)+eG*(.55+coz))*((g1*.55+g2*.45)*3.1-.7);
 er-=(1.-hal)*max(0.,nG.y)*.9*smoothstep(.5,.72,n(vec2(p.x*.16*ol,T*.05+.2)))*(.4+isl);float al=smoothstep(.4/ol,-.4/ol,dG+er-.06);
 vec3 N=nG;vec2 e1=vec2(.035,0.);N.xy+=(vec2(g3-n(ak0*2.+vec2(.7,-T*.035)+e1),.5*(g3-n(ak0*2.+vec2(.7,-T*.035)+e1.yx)))*1.5+vec2(g2-n(m*2.7+vec2(.3+T*.01,-T*.09)+e1*1.4),g2-n(m*2.7+vec2(.3+T*.01,-T*.09)+e1.yx*1.4))*.55)*(.3+.35*kat)*(1.-hal*.5);N=normalize(N);
 float cu=0.;if(Y.z>.1){vec2 f=(p-Y.xy)/Y.z;float d=dot(f,f);cu=smoothstep(1.1,.2,d);N.xy=mix(N.xy,-f*.8,cu*.85);N=normalize(N);}
 float fr=pow(clamp(1.-N.z,0.,1.),1.35),yo=dot(N.xy,Lg),ku=smoothstep(-.05,.85,yo);
 vec3 H=normalize(vec3(Lg*.85,.55));float nh=clamp(dot(N,H),0.,1.),sp=pow(nh,26.)*(.35+.65*smoothstep(.35,.62,g3))+pow(nh,7.)*.1;
 vec3 et=mix(vec3(.011,.011,.013),mix(vec3(.088,.026,.022),vec3(.3,.018,.026),kan),clamp(mG,0.,1.));
 vec3 c=et*(1.+1.4*ku)+R*(.055*ku*(.5+g1)+.018*(1.-N.y));c+=mix(R,R*mix(vec3(.62,.27,.23),vec3(1.,.3,.28),kan),clamp(mG,0.,1.))*(fr*ku*.92+sp*(.1+.34*isl));c+=R*fr*smoothstep(.1,-.9,yo)*.1;c*=.82+.36*g4;
 c*=mix(1.,.16,cu*(1.-fl*.55));if(cu>0.){vec2 f=(p-Y.xy)/Y.z;f.x*=yon;float yt=smoothstep(1.25,.75,length(f*vec2(.95,.82)));vec3 tn=R*vec3(.5,.42,.38)*(.55+.45*clamp(dot(N.xy,Lg)+.4,0.,1.));tn*=1.-.85*smoothstep(.24,.12,length((f-vec2(.38,-.12))*vec2(1.,.8)));c=mix(c,tn,yt*fl*.9);}
 c=mix(c,vec3(.008,.008,.01),duz);
 if(AG.z>.05){vec2 f=p-AG.xy;float cs=cos(AG2.x),sn=sin(AG2.x);f=vec2(f.x*cs+f.y*sn,-f.x*sn+f.y*cs);float a=AG.z,o=max(AG.w,.02),x=f.x/a,kn=max(.0001,1.-x*x),ic=step(abs(x),.999);f.y-=a*.12*x*x;float ya=a*(.05+.52*o)*pow(kn,.62)*(f.y<0.?.8+.0*x:1.15),du=a*(f.y<0.?.27*(1.-.3*exp(-x*x*26.)):.36)*pow(kn,.42)+.001,d=abs(f.y)-ya;
  float dl=smoothstep(du+.2,du-.2,d)*ic,gi=smoothstep(.12,-.12,d)*ic,t=clamp(d/du,0.,1.),bo=max(0.,sin(t*3.1416)),ust=f.y<0.?1.:-1.;
  vec3 dd=vec3(.07,.014,.016)+R*vec3(1.,.66,.62)*(pow(bo,1.3)*(.2+.5*clamp(ust*(-Lg.y)*.6+.5,0.,1.))*(.75+.5*g4));float wl=pow(clamp(1.-length((f-vec2(-a*.3,-ya-du*.45))*vec2(.55,2.1))/a*2.6,0.,1.),2.);dd+=R*wl*.9;dd*=1.-.55*smoothstep(.72,1.,abs(x));c=mix(c*(1.-.5*smoothstep(a*.5,0.,d)*ic),dd,dl*al);
  float ds=smoothstep(.1,.28,o),dt2=f.y+ya*(.8);vec3 ag=vec3(.02,.002,.003)+R*vec3(.95,.88,.72)*(.62*ds*step(f.y,0.)*smoothstep(a*.3,a*.22,dt2+.06*abs(sin(x*14.)))*smoothstep(.9,.6,abs(x))*(.55+.45*smoothstep(.04,.2,abs(fract(x*3.+.5)-.5))));c=mix(c,ag,gi*al);}
 float e=texture2D(E,u+K).r,w=n(u*3.+vec2(T*.02,-T*.08));float da=smoothstep(.06,.7,e*(.66+.6*w))*dum;vec2 h=vec2(2./${DN}.,0.);float dk=clamp(dot(vec2(texture2D(E,u+h).r-texture2D(E,u-h).r,-(texture2D(E,u+h.yx).r-texture2D(E,u-h.yx).r)),-Lg)*2.,0.,1.);vec3 dc=vec3(.014)+R*dk*.3*(1.-e);
 if(hal>.5){float f2=pow(clamp(1.-nG.z,0.,1.),1.35);float ak=n(p*.035+vec2(T*.03,T*.1))*.6+n(p*.09+vec2(-T*.05,T*.17))*.4;float a=al*(.15+1.1*f2+.4*smoothstep(.42,.72,ak))*(1.-.35*eG);float ya2=smoothstep(-.55,.35,yo);vec3 b=mix(R*vec3(.1,.13,.2),R*(.75+.4*ku+.5*sp),ya2);a=clamp(a+f2*(1.-ya2)*.35,0.,1.)*.94;float di=smoothstep(1.5,.1,dG)*(1.-al)*.34;float s2=da*.5;vec3 rc=b*a+R*.8*s2*(1.-a);float ra=a+s2*(1.-a);gl_FragColor=vec4(rc+R*vec3(.08,.1,.16)*di*(1.-ra),ra+di*(1.-ra))*az;return;}
 float A2=al+da*(1.-al);gl_FragColor=vec4(c*al+dc*da*(1.-al),A2)*az;}`;
const tuval = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let G = null;
function kur() {
  const cv = tuval(512, 512), g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g || g.getParameter(g.MAX_FRAGMENT_UNIFORM_VECTORS) < MAX * 3 + 24) return (G = { yok: true });
  const ad = ['Z', 'T', 'A', 'B', 'C', 'N', 'D1', 'D2', 'Y', 'AG', 'AG2', 'BB', 'yum', 'kat', 'V', 'K', 'E', 'dt', 'kop', 'tum', 'ru', 'r0', 'Lg', 'R', 'coz', 'hal', 'isl', 'fl', 'az', 'dum', 'duz', 'yon', 'ol', 'kan'];
  const pr = (f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (const n of ad) u[n] = g.getUniformLocation(p, n); return { p, u }; };
  try {
    const P1 = pr(KAY), P2 = pr(CIZ); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const tex = (w, h, f, d, r) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, f, w, h, 0, f, g.UNSIGNED_BYTE, d); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, r ? g.REPEAT : g.CLAMP_TO_EDGE); return t; };
    const z = new Uint8Array(128 * 128), hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, vn = (x, y, p) => { const X = Math.floor(x), Y = Math.floor(y), e = (t) => t * t * (3 - 2 * t), a = e(x - X), b = e(y - Y), h = (i, j) => hs((X + i) % p, (Y + j) % p); return (h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) + (h(0, 1) * (1 - a) + h(1, 1) * a) * b; };
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) z[y * 128 + x] = 255 * (vn(x / 16, y / 16, 8) * 0.55 + vn(x / 8, y / 8, 16) * 0.3 + vn(x / 4, y / 4, 32) * 0.15);
    const hav = () => [0, 1].map(() => { const t = tex(DN, DN, g.RGBA, null), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f }; });
    G = { cv, g, P1, P2, Z: tex(128, 128, g.LUMINANCE, z, true), H: [0, 1, 2].map(() => ({ F: hav(), id: null, T: 0, ar: 0, k: [0, 0], son: 0 })), sa: 0 }; cv.addEventListener('webglcontextlost', () => { G = null; });
  } catch (e) { console.warn(e); G = { yok: true }; } return G;
}
export const etVar = () => !(G || kur()).yok;

const FA = new Float32Array(MAX * 4), FB = new Float32Array(MAX * 4), FC = new Float32Array(MAX * 4);
// Kemik listesi: [x0, y0, x1, y1, r0, r1, z0, z1, kumaş, çözülme0, çözülme1]
function yukle(g, u, b, V, T) {
  const L = b.K, n = Math.min(MAX, L.length); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const q = L[i], j = i * 4; FA[j] = q[0]; FA[j + 1] = q[1]; FA[j + 2] = q[2]; FA[j + 3] = q[3]; FB[j] = q[4]; FB[j + 1] = q[5]; FB[j + 2] = q[6] || 0; FB[j + 3] = q[7] || 0; FC[j] = q[8] || 0; FC[j + 1] = q[9] || 0; FC[j + 2] = q[10] || 0; const r = Math.max(q[4], q[5]) + 1.6; x0 = Math.min(x0, q[0] - r, q[2] - r); x1 = Math.max(x1, q[0] + r, q[2] + r); y0 = Math.min(y0, q[1] - r, q[3] - r); y1 = Math.max(y1, q[1] + r, q[3] + r); }
  if (b.etek) { const d = b.etek, w = d[5] + 2.5; x0 = Math.min(x0, d[2] - w); x1 = Math.max(x1, d[2] + w); y1 = Math.max(y1, d[3] + 4); } g.uniform4f(u.BB, x0, y0, x1, y1);
  g.uniform4fv(u.A, FA); g.uniform4fv(u.B, FB); g.uniform4fv(u.C, FC); g.uniform1i(u.N, n); const d = b.etek; g.uniform4f(u.D1, ...(d ? d.slice(0, 4) : [0, 0, 0, 1])); g.uniform4f(u.D2, ...(d ? [d[4], d[5], 1, d[6] || 0] : [1, 1, 0, 0]));
  const y = b.yuz || [0, 0, 0]; g.uniform4f(u.Y, y[0], y[1], y[2], 0); const a = b.agiz || [0, 0, 0, 0, 0]; g.uniform4f(u.AG, a[0], a[1], a[2], a[3]); g.uniform4f(u.AG2, a[4] || 0, 0, 0, 0); g.uniform1f(u.yum, b.yum ?? 0.9); g.uniform1f(u.kat, b.kat ?? 1); g.uniform4f(u.V, ...V); g.uniform1f(u.T, T % 500);
}
const bag = (g, i, t) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); };
function bitir(g, u, V, T, o) {
  const l = o.isik || [0.5, -0.86]; g.uniform1i(u.E, 0); g.uniform1i(u.Z, 1); g.uniform2f(u.Lg, l[0], l[1]); g.uniform3fv(u.R, o.renk || [0.5, 0.5, 0.52]); g.uniform1f(u.coz, o.coz ?? 0.3); g.uniform1f(u.hal, o.hal || 0); g.uniform1f(u.isl, o.isl ?? 0.4); g.uniform1f(u.fl, o.fl || 0); g.uniform1f(u.az, 1); g.uniform1f(u.dum, o.dum ?? 1); g.uniform1f(u.duz, o.duz || 0); g.uniform1f(u.yon, o.yon || 1); g.uniform1f(u.ol, o.ol || 1); g.uniform1f(u.kan, o.kan || 0);
}
const AD = 1 / 30;
// b: beden (K, etek, yuz, agiz), id: kimin dumanı, kay: bedenin bu karede kayması (birim), V: görünen dikdörtgen [x0,y0,x1,y1], n: piksel
export function et(b, id, T, kay, V, n, o = {}) {
  const q = G || kur(), { g, P1, P2 } = q; n = Math.min(1024, Math.max(64, Math.round(n))); g.disable(g.BLEND); g.disable(g.SCISSOR_TEST); bag(g, 1, q.Z); let E = null, k = [0, 0];
  if (id) {
    let h = q.H.find((w) => w.id === id), ilk = !h; h ||= q.H.reduce((a, w) => (w.son < a.son ? w : a)); let dt = T - h.T; if (dt < 0 || dt > 0.5) ilk = true; h.T = T; h.son = ++q.sa; h.id = id;
    if (ilk) { for (const f of h.F) { g.bindFramebuffer(g.FRAMEBUFFER, f.f); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); } h.ar = 0; h.k = [0, 0]; dt = 0; kay = [0, 0]; }
    h.ar += dt; h.k[0] += kay[0] / (V[2] - V[0]); h.k[1] -= kay[1] / (V[3] - V[1]); const m = Math.min(4, Math.floor(h.ar / AD + 1e-3));
    if (m > 0) { g.viewport(0, 0, DN, DN); g.useProgram(P1.p); const u = P1.u; yukle(g, u, b, V, T); g.uniform1i(u.E, 0); g.uniform1i(u.Z, 1); g.uniform1f(u.dt, AD); g.uniform1f(u.kop, o.kop ?? 0.4); g.uniform1f(u.tum, o.tum || 0); g.uniform1f(u.ru, o.ruz || 0);
      for (let i = 0; i < m; i++) { bag(g, 0, h.F[0].t); g.uniform1f(u.T, (T - (m - 1 - i) * AD) % 500); g.uniform1f(u.r0, (h.son * 7.13 + i * 3.7) % 91); g.uniform2f(u.K, h.k[0] / m, h.k[1] / m); g.bindFramebuffer(g.FRAMEBUFFER, h.F[1].f); g.drawArrays(g.TRIANGLES, 0, 3); h.F.reverse(); }
      h.k = [0, 0]; h.ar = Math.min(AD, Math.max(0, h.ar - m * AD)); }
    E = h.F[0].t; k = h.k;
  }
  if (q.cv.width < n || q.cv.width > n * 2.2) q.cv.width = q.cv.height = Math.min(1024, Math.ceil(n / 128) * 128);
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, q.cv.height - n, n, n); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(P2.p); bag(g, 0, E || q.Z); yukle(g, P2.u, b, V, T); g.uniform2f(P2.u.K, ...k); bitir(g, P2.u, V, T, { ...o, dum: E ? o.dum ?? 1 : 0 }); g.drawArrays(g.TRIANGLES, 0, 3); q.n = n; return q.cv;
}
// Birçok küçük bedeni tek tuvale dizer: dönen tuvalde i. kutu [(i%s)*n, (i/s|0)*n]
export function etDizi(L, n, s, T) {
  const q = G || kur(), { g, P2 } = q, r = Math.ceil(L.length / s), W = Math.max(n * s, n * r); if (q.cv.width < W || q.cv.width > W * 2.2) q.cv.width = q.cv.height = Math.min(2048, Math.ceil(W / 128) * 128); const H = q.cv.height;
  g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, H, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(P2.p); bag(g, 1, q.Z); bag(g, 0, q.Z); g.uniform2f(P2.u.K, 0, 0);
  L.forEach((b, i) => { if (!b) return; g.viewport((i % s) * n, H - ((i / s | 0) + 1) * n, n, n); yukle(g, P2.u, b, b.V, T + (b.ph || 0)); bitir(g, P2.u, b.V, T, { dum: 0, ...b.o }); g.drawArrays(g.TRIANGLES, 0, 3); }); return q.cv;
}
