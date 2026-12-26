// Hacim: siluetten heykel. Bedenin parçaları maske olarak verilir; yükseklik, kas, kürk ve ışık burada hesaplanır.
// R uzak bacaklar, G gövde ve baş, B yakın bacaklar. Sağ yarı maddedir: R kürk boyu, G kıvırcık, B benek ya da ıslaklık
export const EN = 320, BOYU = 210, SX = 150, SY = 184;
const K = 1.6, VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 u;uniform sampler2D M,Z;uniform vec3 ink,uz,isik,gok;uniform vec2 L;uniform float T,islak,guc;
const vec2 B=vec2(320.,210.);
vec4 mk(vec2 q,float b){vec2 v=clamp(q/B,0.,1.);return texture2D(M,vec2(v.x*.5,v.y*.65625),b);}
vec4 md(vec2 q,float b){vec2 v=clamp(q/B,vec2(.02),vec2(.98));return texture2D(M,vec2(.5+v.x*.5,v.y*.65625),b);}
float hs(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float ns(vec2 q){return texture2D(Z,q/256.).r;}
float cv(vec4 m){return max(m.r,max(m.g,m.b));}
float yk(vec2 q){vec4 a=mk(q,1.6),b=mk(q,3.2),c=mk(q,4.4);vec4 h=a*.16+b*.36+c*.48;return h.g+h.b*.42+h.r*.34*(1.-a.g);}
void main(){vec2 q=u*B;if(cv(mk(q,5.))<.004){gl_FragColor=vec4(0.);return;}vec4 fm=md(q,3.);float d=2.2;
 float bx=cv(mk(q+vec2(d*2.,0),3.4))-cv(mk(q-vec2(d*2.,0),3.4)),by=cv(mk(q+vec2(0,d*2.),3.4))-cv(mk(q-vec2(0,d*2.),3.4));vec2 dis=-vec2(bx,by);float dl=length(dis);dis=dl>.001?dis/dl:vec2(0.);
 float boy=fm.r*15.,kiv=fm.g;vec2 akis=normalize(dis*(.55+.5*fm.r)*min(1.,dl*4.)+vec2(-.82,.5)+vec2(sin(T*1.3+q.x*.05),cos(T*1.1+q.x*.04))*.08);
 float al=0.;vec4 m0=mk(q,-1.);float kok=0.;
 float jt=hs(floor(q*3.))*.07;for(int i=0;i<10;i++){float k=max(0.,float(i)/10.+jt-.07);vec2 r=q-akis*k*boy;r+=vec2(-akis.y,akis.x)*(ns(q*.35)-.5)*boy*.28*k;float c=smoothstep(.35,.65,cv(mk(r,-1.)));float n=ns(r*mix(.95,.55,fm.r))*.7+ns(r*1.9)*.3;float t=c*smoothstep(k,k+.22,n*1.25+.02-k*.1);if(i==0)t=c;if(t>al){al=t;kok=k;}}
 if(kiv>.05){float w=ns(q*.34+3.)*.6+ns(q*.7)*.4;al=max(al,smoothstep(.42,.6,cv(mk(q,2.2))+ (w-.5)*.5*kiv));}
 if(al<.01){gl_FragColor=vec4(0.);return;}
 float hx=yk(q+vec2(d,0))-yk(q-vec2(d,0)),hy=yk(q+vec2(0,d))-yk(q-vec2(0,d));
 float lic=0.;for(int i=0;i<6;i++)lic+=ns((q-akis*float(i)*1.2+jt*4.)*1.25);lic/=6.;lic=smoothstep(.34,.66,lic);
 float kas=ns(q*.09+7.)-.5;
 vec2 gr=vec2(hx,hy)*2.7;if(kiv>.05){float e=1.6;float w0=ns(q*.36),wx=ns((q+vec2(e,0))*.36)-w0,wy=ns((q+vec2(0,e))*.36)-w0;gr+=vec2(wx,wy)*2.4*kiv;}
 vec3 N=normalize(vec3(-gr,.62));vec3 Lt=normalize(vec3(L,.5));
 float yak=smoothstep(.3,.7,max(m0.g,m0.b)),df=max(0.,dot(N,Lt)),rim=pow(1.-N.z,1.7)*clamp(dot(N.xy,normalize(L))*.9+.2,0.,1.),ust=clamp(-N.y,0.,1.);
 float ben=fm.b*(1.-islak);float leke=smoothstep(.52,.62,ns(vec2(q.x*.16+ns(q*.12)*2.,q.y*.05)));
 float tuy=mix(1.,.45+1.1*lic,clamp(fm.r*3.,0.,1.));
 float isi=(df*df*.26+df*.06)*tuy*(1.+kas*.7)+rim*.85*tuy;isi*=1.-ben*leke*.75;isi*=1.-kok*.35;
 vec3 ta=mix(uz,ink,yak);vec3 c=mix(ta,isik,clamp(isi*guc,0.,1.));c+=gok*ust*.10*tuy*(1.-kok);
 if(islak>.01){vec3 H=normalize(Lt+vec3(0,0,1));float sp=pow(max(0.,dot(N,H)),34.);float dal=ns(vec2(q.x*.11-T*.9,q.y*.16+T*.3))*ns(vec2(q.x*.07+T*.6,q.y*.2));c+=isik*(sp*.75+smoothstep(.3,.42,dal)*ust*.22)*islak;float kar=smoothstep(.55,.8,fm.b);c=mix(c,mix(isik,gok,.35)*.30*(.35+df),kar*.75);}
 gl_FragColor=vec4(c*al,al);}`;
let H = null; const renk = (s) => { if (s[0] === '#') { const n = parseInt(s.length < 5 ? s.slice(1).replace(/./g, '$&$&') : s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => v / 255); } return s.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255); };
function kur() {
  const cv = document.createElement('canvas'); cv.width = 960; cv.height = 630; const g = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!g) return (H = { yok: true });
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
  const pr = g.createProgram(); try { g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); } catch (e) { console.warn(e); return (H = { yok: true }); } g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(pr, 'p'), 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  { const n = 256, z = new Uint8Array(n * n); let a = 7; for (let i = 0; i < n * n; i++) { a = (a * 1103515245 + 12345) & 0x7fffffff; z[i] = a >> 16 & 255; } g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, n, n, 0, g.LUMINANCE, g.UNSIGNED_BYTE, z); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.uniform1i(g.getUniformLocation(pr, 'Z'), 1); g.uniform1i(g.getUniformLocation(pr, 'M'), 0); g.activeTexture(g.TEXTURE0); }
  const mc = document.createElement('canvas'); mc.width = 1024; mc.height = 512; const U = {}; for (const n of ['ink', 'uz', 'isik', 'gok', 'L', 'T', 'islak', 'guc']) U[n] = g.getUniformLocation(pr, n);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); H = null; }); return (H = { cv, g, mc, m: mc.getContext('2d'), U });
}
export const hacimVar = () => !(H || kur()).yok;
// ciz(c): maskeyi, madde(c): maddeyi çizer; ikisi de yer y = 0, +x öne
export function heykel(ciz, madde, o) {
  const h = H || kur(), { g, m, U } = h; m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.fillStyle = '#000'; m.fillRect(0, 0, 1024, 512); const k = K * (o.kucult || 1);
  const yari = (dx, f, op) => { m.save(); m.beginPath(); m.rect(dx, 0, 512, 336); m.clip(); m.setTransform(k, 0, 0, k, dx + SX * K, (o.sy ?? SY) * K); if (o.yer !== false) { m.beginPath(); m.rect(-400, -400, 800, 400.8); m.clip(); } m.globalCompositeOperation = op; f(m); m.restore(); };
  yari(0, ciz, 'lighter'); yari(512, madde, 'lighter');
  g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, h.mc); g.generateMipmap(g.TEXTURE_2D);
  g.uniform3fv(U.ink, renk(o.ink)); g.uniform3fv(U.uz, renk(o.uzak || o.ink)); g.uniform3fv(U.isik, renk(o.isik)); g.uniform3fv(U.gok, renk(o.gok || o.isik)); g.uniform2f(U.L, o.L?.[0] ?? 0.8, o.L?.[1] ?? -0.7); g.uniform1f(U.T, (o.T || 0) % 600); g.uniform1f(U.islak, o.islak || 0); g.uniform1f(U.guc, o.guc ?? 1);
  const w = h.w = Math.min(960, Math.max(64, Math.ceil(EN * (o.px || 3)))), b = h.b = Math.ceil(w * BOYU / EN); g.viewport(0, 630 - b, w, b); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); return h;
}
