// Hologram kaca cahaya: panel berlapis dengan gelang HUD dan jejaring heksagon, objek 3D berorbit, dinding kaca hologram dan orang hologram padu.
// Tiada punca cahaya, pancaran, garis imbas atau kelipan.
// Fail ini dikongsi oleh Bilik e-RPH, Bilik PBS dan Bilik Disiplin (salinan yang sama).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI, HURUF = '"Segoe UI", Roboto, sans-serif', V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const jam = { value: 0 };
/** Tanpa komposer (kualiti rendah) campuran dibuat selepas pengekodan sRGB, jadi cahaya dimalapkan supaya tidak silau. */
const akhir = (k) => `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#ifdef TONE_MAPPING\ngl_FragColor.rgb*=${k};\n#endif\n`, AKHIR = akhir('.92'), PUDAR = akhir('.5');
const BISING = 'float hz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+1.),f.x),f.y);}';
/** Jejaring heksagon: hx memulangkan kedudukan dalam sel dan nombor sel; hg jarak ke tepi sel. spk: warna pelangi halus kaca hologram. */
const HEKS = 'vec4 hx(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5,h=vec4(p-c.xy*s,p-(c.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy):vec4(h.zw,c.zw+9.73);}float hg(vec2 p){p=abs(p);return .5-max(dot(p,vec2(.5,.8660254)),p.x);}vec3 spk(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}';
/** Cahaya ditambah pada latar, dan latar yang terang dimalapkan sedikit (alfa) supaya hologram kekal jelas di hadapan dinding cerah. */
const tambahBahan = (o) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide, ...o });
/** material.opacity kekal boleh digunakan oleh kod sedia ada. */
const ikatLegap = (m) => { Object.defineProperty(m, 'opacity', { get: () => m.uniforms.legap.value, set: (v) => { if (m.uniforms?.legap) m.uniforms.legap.value = v; }, configurable: true }); return m; };

function kanvas3(w, h, lapis) {       // tiga lapisan dalam satu tekstur: R hadapan, G tengah, B belakang
  const px = lapis.map((f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round'; if (f) f(x, w, h); return x.getImageData(0, 0, w, h).data; });
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h), o = d.data; for (let i = 0; i < o.length; i += 4) { o[i] = Math.max(px[0][i], px[0][i + 1], px[0][i + 2]); o[i + 1] = Math.max(px[1][i], px[1][i + 1]); o[i + 2] = Math.max(px[2][i], px[2][i + 1]); o[i + 3] = 255; } x.putImageData(d, 0, 0);
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 8; return t;
}
const VP = 'varying vec2 u;varying vec3 vp;varying vec3 wp;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vp=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;gl_Position=projectionMatrix*viewMatrix*w;}';
/** Warna terang (kuning, putih) dimalapkan supaya kaca tidak mengatasi tulisan. */
const redup = (neon, had) => { const c = new T.Color(neon), l = c.r * 0.21 + c.g * 0.72 + c.b * 0.07; return c.multiplyScalar(Math.min(1, had / l)); };
/** Panel kaca hologram: grid heksagon berkedalaman, gelang HUD berputar, denyut cahaya, tepi bercahaya dan kilauan pelangi. Stabil: tiada kelipan atau garis imbas.
 *  peta: tiga lapisan (panelHolo) atau gambar berwarna biasa (skrinHolo). */
function bahanPanel(peta, neon, l, t, benih, berwarna) {
  const m = tambahBahan({
    uniforms: { peta: { value: peta }, w: { value: berwarna ? redup(neon, 0.4) : new T.Color(neon) }, t: jam, legap: { value: 1 }, terang: { value: 0 }, tekan: { value: -1 }, titik: { value: new T.Vector2(0.6, 0.45) }, saiz: { value: new T.Vector2(l, t) }, b: { value: benih } },
    vertexShader: VP,
    fragmentShader: `uniform sampler2D peta;uniform vec3 w;uniform float t,legap,terang,tekan,b;uniform vec2 saiz,titik;varying vec2 u;varying vec3 vp,wp;${BISING}${HEKS}
      float gl(vec2 p,float R,float lb,float n,float isi,float kj){float r=length(p),f=fwidth(r)+.0004,a=atan(p.y,p.x)/6.2832,s=fract(a*n+t*kj),q=fwidth(a*n);q=min(q,.2);float g=smoothstep(lb+f,lb,abs(r-R));return g*(isi>=1.?1.:smoothstep(0.,q+.01,s)*smoothstep(isi+q+.01,isi,s));}
      void main(){vec3 v=normalize(vp);float jrk=length(vp);vec2 lari=v.xy/max(abs(v.z),.35)*sign(v.z),p=(u-.5)*saiz,e=saiz*.5-abs(p);
      vec2 k=abs(p)-saiz*.5+.05;float sd=length(max(k,0.))+min(max(k.x,k.y),0.)-.05,fs=fwidth(sd)+.0004,dlm=smoothstep(fs,-fs,sd),tp=-sd;vec3 putih=mix(w,vec3(1.),.6);
      ${berwarna ? `vec3 c=max(texture2D(peta,u).rgb-.03,0.)*1.5;float lum=max(c.r,max(c.g,c.b));c=mix(c,w*lum*1.2,.14);vec2 o=p*vec2(1.,1.);float hs=9.;` : `
      vec3 d=texture2D(peta,u).rgb;float te=texture2D(peta,u-lari*.03/saiz).g;vec3 c=d.r*mix(w,vec3(1.),.8)*1.08+te*w*1.3;vec2 o=p-vec2(0.,saiz.y*.17);float hs=15.;
      vec2 o1=o+lari*.03,o2=o+lari*.06;float R=saiz.y*.243;
      c+=putih*gl(o,R,.0016,3.,.72,.045)*1.05+w*(gl(o1,R*1.09,.0035,24.,.42,-.12)*.85+gl(o1,R*1.17,.0009,1.,2.,0.)*.5+gl(o2,R*1.24,.0022,2.,.3,.09)*1.1+gl(o2,R*.86,.0008,1.,2.,0.)*.35+gl(o,R*1.17,.006,2.,.035,-.06)*1.5);
      float dl=length(o);c+=w*exp(-dl*dl/(R*R*.55))*.16;`}
      vec2 g=p+lari*.09;vec4 h=hx(g*hs);float hd=hg(h.xy),fh=fwidth(g.x*hs)+fwidth(g.y*hs),gr=smoothstep(.035+fh,.0,hd),rj=length(g-vec2(0.,saiz.y*.1)),dn=fract(t*.085+b*.37),dy=exp(-pow((rj-dn*1.5*max(saiz.x,saiz.y))*3.4,2.))*smoothstep(0.,.12,dn)*smoothstep(1.,.55,dn);
      float sel=hz(h.zw+b),ny=smoothstep(.78,1.,sel)*pow(.5+.5*sin(t*(.35+sel*.5)+sel*40.),3.)*smoothstep(.02,.16,hd);
      float rd=${berwarna ? '.45' : '1.'},tepi=exp(-tp*tp*2600.)*1.15+exp(-tp*26.)*.32+exp(-tp*7.)*.12;
      c+=w*((gr*(.04+.34*dy)+ny*.12+dy*.03)*rd+tepi)+w*(.055+.05*pow(clamp(1.-u.y,0.,1.),2.)+.05*terang)*${berwarna ? '.45' : '1.'};
      float mir=1.-abs(v.z);vec3 pl=spk(u.x*.55+u.y*.35+dot(v.xy,vec2(.9,.6))+b*.13);float kl=pow(max(0.,1.-abs(dot(p/saiz.y,vec2(.8,.6))-v.x*1.1+v.y*.5)*1.7),3.);
      c+=mix(w,pl,.65)*(.045+.22*mir*mir+.07*kl)*rd+putih*kl*.022;
      if(tekan>=0.){vec2 r=(u-titik)*saiz;float rr=length(r),q=tekan;c+=putih*exp(-pow((rr-q*.75)*22.,2.))*(1.-q)*1.5+w*gr*exp(-pow((rr-q*.75)*7.,2.))*(1.-q)*1.6+w*exp(-rr*rr*90.)*(1.-q)*2.2;}
      float serong=smoothstep(.02,.3,abs(v.z)),dekat=smoothstep(.45,1.15,jrk),kk=legap*serong*dekat*dlm;
      c=max(c,0.)*(1.+.3*terang)*kk;gl_FragColor=vec4(c,min(.9,max(c.r,max(c.g,c.b))*.9+${berwarna ? '.72' : '.4'}*kk));${AKHIR}}`,
  });
  return ikatLegap(m);
}
export function panelHolo(l, t, neon, lapis, { benih = 0, px = 1024 } = {}) { const j = new T.Mesh(new T.PlaneGeometry(l, t), bahanPanel(kanvas3(px, Math.round(px * t / l), lapis), neon, l, t, benih, false)); j.renderOrder = 4; return j; }
/** Kandungan berwarna (carta, senarai) sebagai cahaya. */
export function skrinHolo(l, t, neon, peta, { benih = 0 } = {}) { const j = new T.Mesh(new T.PlaneGeometry(l, t), bahanPanel(peta, neon, l, t, benih, true)); j.renderOrder = 4; return j; }

// ---------- Lukisan lapisan panel ----------
/** Bingkai siku dan tanda ukur halus. */
export const bingkaiHolo = (x, w, h) => { const m = h * 0.05, s = h * 0.12; x.strokeStyle = '#fff'; x.lineWidth = h * 0.009; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = a ? w - m : m, Y = b ? h - m : m, p = a ? -1 : 1, q = b ? -1 : 1; x.beginPath(); x.moveTo(X + p * s, Y); x.lineTo(X + p * h * 0.03, Y); x.quadraticCurveTo(X, Y, X, Y + q * h * 0.03); x.lineTo(X, Y + q * s); x.stroke(); } x.globalAlpha = 0.6; for (let i = 0; i < 24; i++) { x.fillStyle = '#fff'; x.fillRect(m + s * 1.3 + i * (w - 2 * m - s * 2.6) / 23, h - m - (i % 4 ? h * 0.01 : h * 0.022), h * 0.004, i % 4 ? h * 0.01 : h * 0.022); } x.globalAlpha = 1; };
export function tulisHolo(x, s, X, Y, maks, saiz, { baris = 3, tebal = 700 } = {}) {
  const pecah = (z) => { x.font = `${tebal} ${z}px ${HURUF}`; const o = []; let b = ''; for (const p of s.split(' ')) { const q = b ? `${b} ${p}` : p; if (b && x.measureText(q).width > maks) { o.push(b); b = p; } else b = q; } o.push(b); return o; }; let z = saiz, L; do { L = pecah(z); z -= 2; } while ((L.length > baris || L.some((v) => x.measureText(v).width > maks)) && z > 14); z += 2;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = z * 0.07; L.forEach((v, i) => x.fillText(v, X, Y + (i - (L.length - 1) / 2) * z * 1.12)); x.shadowBlur = 0; return z;
}

// ---------- Objek 3D hologram ----------
const K = (w, h, d, x = 0, y = 0, z = 0, a = 0, b = 0, c = 0) => new T.BoxGeometry(w, h, d).rotateX(a).rotateY(b).rotateZ(c).translate(x, y, z), S = (r, x = 0, y = 0, z = 0, n = 20) => new T.SphereGeometry(r, n, Math.round(n * 0.7)).translate(x, y, z), C = (a, b, h, x = 0, y = 0, z = 0, n = 24) => new T.CylinderGeometry(a, b, h, n).translate(x, y, z), G = (R, r, x = 0, y = 0, z = 0, a = 0, b = 0, arc = PI * 2) => new T.TorusGeometry(R, r, 8, 48, arc).rotateX(a).rotateY(b).translate(x, y, z);
const L_ = (p, n = 32) => new T.LatheGeometry(p.map((q) => new T.Vector2(...q)), n), B = (p, r, n = 40, tutup = false) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => V(...q)), tutup), n, r, 7, tutup);
const E = (p, d, lubang = []) => { const s = new T.Shape(); p.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](...q)); s.closePath(); for (const h of lubang) { const u = new T.Path(); h.forEach((q, i) => u[i ? 'lineTo' : 'moveTo'](...q)); s.holes.push(u); } return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); };
const bulatan = (n, R, f = 0) => Array.from({ length: n }, (_, i) => [Math.cos(f + i / n * PI * 2) * R, Math.sin(f + i / n * PI * 2) * R]);
const bintang = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + i * PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
const perisai = (k) => { const o = []; for (let i = 0; i <= 12; i++) { const u = i / 12; o.push([0.4 * k * (u < 0.4 ? 1 : Math.cos((u - 0.4) / 0.6 * PI / 2) ** 0.75), (0.36 - 0.86 * u) * k]); } const kiri = o.slice(0, -1).reverse().map(([a, b]) => [-a, b]); return [[0, 0.48 * k], ...o, ...kiri]; };
const BENTUK = {
  book: () => { const m = (d) => { const g = new T.BoxGeometry(0.44, 0.03, 0.62, 10, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.22) / 0.44; p.setXYZ(i, d * u * 0.44, p.getY(i) + 0.1 * Math.sin(u * PI) + u * 0.07, p.getZ(i)); } g.computeVertexNormals(); return g; }; return [m(1), m(-1), m(1).scale(0.94, 0.9, 0.94).translate(0, 0.045, 0), m(-1).scale(0.94, 0.9, 0.94).translate(0, 0.045, 0), ...[-1, 1].flatMap((d) => [0, 1, 2, 3, 4].map((i) => K(0.28, 0.006, 0.014, d * 0.23, 0.215, -0.2 + i * 0.1)))].map((g) => g.rotateX(0.75)); },
  bubble: () => [E([[-0.5, -0.2], [-0.42, -0.28], [-0.16, -0.28], [-0.28, -0.48], [0.04, -0.28], [0.42, -0.28], [0.5, -0.2], [0.5, 0.28], [0.42, 0.36], [-0.42, 0.36], [-0.5, 0.28]], 0.14), S(0.055, -0.22, 0.04, 0.09), S(0.055, 0, 0.04, 0.09), S(0.055, 0.22, 0.04, 0.09)],
  mic: () => [S(0.17, 0, 0.3, 0, 26).scale(1, 1.2, 1).translate(0, -0.05, 0), G(0.168, 0.018, 0, 0.27, 0, PI / 2), L_([[0.1, 0.13], [0.115, 0.1], [0.07, -0.45], [0.055, -0.48], [0, -0.48]]), G(0.112, 0.012, 0, 0.09, 0, PI / 2), G(0.07, 0.01, 0, -0.4, 0, PI / 2)],
  ruler: () => [E([[-0.48, -0.42], [0.48, -0.42], [-0.48, 0.48]], 0.06, [[[-0.34, -0.29], [-0.34, 0.14], [0.13, -0.29]]]), ...Array.from({ length: 10 }, (_, i) => K(0.008, i % 5 ? 0.04 : 0.07, 0.064, -0.4 + i * 0.09, -0.4 + (i % 5 ? 0 : 0.015), 0))],
  flask: () => [L_([[0.11, 0.48], [0.13, 0.46], [0.1, 0.42], [0.1, 0.12], [0.4, -0.38], [0.39, -0.45], [0, -0.46]], 36), L_([[0, -0.1], [0.235, -0.1], [0.375, -0.37], [0.36, -0.43], [0, -0.44]], 36), S(0.035, 0.05, 0.02, 0), S(0.025, -0.05, 0.14, 0.02), S(0.045, -0.08, -0.2, 0.06), S(0.03, 0.12, -0.28, -0.04)],
  dna: () => { const h = (f) => Array.from({ length: 25 }, (_, i) => { const u = i / 24, a = u * PI * 3 + f; return [Math.cos(a) * 0.22, u - 0.5, Math.sin(a) * 0.22]; }), g = [B(h(0), 0.024, 70), B(h(PI), 0.024, 70)]; for (let i = 1; i < 14; i++) { const u = i / 14, a = u * PI * 3; g.push(new T.CylinderGeometry(0.011, 0.011, 0.42, 6).rotateZ(PI / 2).rotateY(-a).translate(0, u - 0.5, 0), S(0.034, Math.cos(a) * 0.22, u - 0.5, Math.sin(a) * 0.22, 10), S(0.034, -Math.cos(a) * 0.22, u - 0.5, -Math.sin(a) * 0.22, 10)); } return g; },
  magnet: () => { const g = []; for (const [r, q] of [[0.2, 0]]) g.push(new T.TorusGeometry(0.28, 0.095, 14, 36, PI).rotateZ(PI)); for (const d of [-1, 1]) g.push(C(0.095, 0.095, 0.24, d * 0.28, 0.12, 0), C(0.1, 0.1, 0.12, d * 0.28, 0.3, 0)); for (const r of [0.12, 0.2, 0.28]) g.push(new T.TorusGeometry(0.28, 0.005, 5, 40, PI).scale(1, r / 0.28 * 1.1, 1).translate(0, 0.38, 0)); return g; },
  atom: () => { const g = [0, 1, 2].flatMap((i) => { const r = new T.TorusGeometry(0.44, 0.009, 7, 70).scale(1, 0.36, 1).rotateZ(i * PI / 3), a = i * 2.1, e = V(Math.cos(a) * 0.44, Math.sin(a) * 0.44 * 0.36, 0).applyAxisAngle(V(0, 0, 1), i * PI / 3); return [r.rotateY(i * 0.7), S(0.04, ...e.applyAxisAngle(V(0, 1, 0), i * 0.7).toArray(), 12)]; }); for (let i = 0; i < 9; i++) g.push(S(0.05, Math.cos(i * 2.4) * 0.06, (i / 8 - 0.5) * 0.13, Math.sin(i * 2.4) * 0.06, 12)); return g; },
  graph: () => { const g = new T.PlaneGeometry(0.86, 0.86, 22, 22).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 7, z = p.getZ(i) * 7, r = Math.hypot(x, z); p.setY(i, 0.34 * Math.cos(r * 1.7) * Math.exp(-r * 0.32)); } g.computeVertexNormals(); return [g, K(0.008, 0.8, 0.008, -0.43, 0.05, -0.43), K(0.88, 0.008, 0.008, 0, -0.35, -0.43), K(0.008, 0.008, 0.88, -0.43, -0.35, 0)]; },
  wrench: () => [E([[-0.06, -0.2], [0.06, -0.2], [0.06, 0.16], [0.17, 0.24], [0.19, 0.4], [0.1, 0.5], [0.07, 0.36], [-0.07, 0.36], [-0.1, 0.5], [-0.19, 0.4], [-0.17, 0.24], [-0.06, 0.16]], 0.08), new T.TorusGeometry(0.1, 0.045, 8, 6).translate(0, -0.32, 0)].map((g) => g.rotateZ(-0.6)).concat(Array.from({ length: 1 }, () => E(Array.from({ length: 36 }, (_, i) => { const a = i / 36 * PI * 2, r = i % 4 < 2 ? 0.2 : 0.155; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.07, [bulatan(20, 0.075)]).translate(-0.27, 0.17, 0))),
  pot: () => [L_([[0, -0.3], [0.3, -0.3], [0.34, -0.26], [0.34, 0.06], [0.36, 0.08], [0.33, 0.08]], 40), L_([[0.35, 0.09], [0.3, 0.14], [0.05, 0.2], [0, 0.2]], 40), S(0.045, 0, 0.24, 0), ...[-1, 1].map((d) => new T.TorusGeometry(0.07, 0.018, 7, 18, PI).rotateZ(-d * PI / 2).translate(d * 0.34, -0.05, 0)), ...[-0.12, 0, 0.12].map((x, i) => B([[x, 0.3, 0], [x + 0.04, 0.36, 0], [x - 0.04, 0.42, 0], [x + 0.02, 0.5, 0]], 0.009, 14))],
  monitor: () => [K(0.9, 0.56, 0.05, 0, 0.12, 0), K(0.82, 0.48, 0.01, 0, 0.12, 0.034), K(0.08, 0.2, 0.05, 0, -0.24, -0.02), K(0.36, 0.025, 0.22, 0, -0.35, 0), ...[0, 1, 2, 3].map((i) => K([0.34, 0.22, 0.42, 0.28][i], 0.022, 0.01, -0.36 + [0.17, 0.17, 0.27, 0.2][i], 0.27 - i * 0.09, 0.048)), K(0.7, 0.02, 0.2, 0, -0.42, 0.26)],
  chip: () => [K(0.56, 0.56, 0.07), K(0.3, 0.3, 0.03, 0, 0, 0.05), ...[-2, -1, 0, 1, 2].flatMap((i) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => K(a ? 0.16 : 0.028, b ? 0.16 : 0.028, 0.02, a * 0.36 + (b ? i * 0.105 : 0), b * 0.36 + (a ? i * 0.105 : 0), 0))), ...[-1, 1].flatMap((i) => [K(0.12, 0.008, 0.01, i * 0.2, 0.1 * i, 0.04), K(0.008, 0.12, 0.01, 0.1 * i, i * 0.2, 0.04)])],
  case: () => [K(0.86, 0.54, 0.24, 0, -0.06, 0), K(0.88, 0.02, 0.26, 0, 0.0, 0), K(0.1, 0.1, 0.03, 0, 0, 0.13), B([[-0.16, 0.2, 0], [-0.15, 0.32, 0], [0.15, 0.32, 0], [0.16, 0.2, 0]], 0.02, 24)],
  bars: () => [...[0.22, 0.36, 0.52, 0.72].map((h, i) => K(0.15, h, 0.15, -0.33 + i * 0.22, -0.4 + h / 2, 0)), K(0.96, 0.015, 0.3, 0, -0.41, 0), B([[-0.36, -0.08, 0.02], [-0.12, 0.08, 0.02], [0.1, 0.22, 0.02], [0.32, 0.46, 0.02]], 0.012, 30), new T.ConeGeometry(0.045, 0.1, 12).rotateZ(-0.75).translate(0.35, 0.49, 0.02)],
  scroll: () => { const g = new T.PlaneGeometry(0.62, 0.7, 14, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getY(i) * 7)); g.computeVertexNormals(); return [g, ...[-1, 1].flatMap((d) => [new T.CylinderGeometry(0.055, 0.055, 0.66, 18).rotateZ(PI / 2).translate(0, d * 0.37, 0.02), S(0.045, -0.37, d * 0.37, 0.02, 12), S(0.045, 0.37, d * 0.37, 0.02, 12)]), ...[0, 1, 2, 3].map((i) => K(0.4 - (i === 3 ? 0.14 : 0), 0.016, 0.01, i === 3 ? -0.07 : 0, 0.18 - i * 0.12, 0.07))]; },
  globe: () => { const g = [S(0.33, 0, 0.04, 0, 30)]; for (let i = 0; i < 6; i++) g.push(new T.TorusGeometry(0.334, 0.004, 5, 56).rotateY(i * PI / 6).translate(0, 0.04, 0)); for (const y of [-0.2, -0.1, 0, 0.1, 0.2]) g.push(new T.TorusGeometry(Math.sqrt(0.334 ** 2 - y * y), 0.004, 5, 56).rotateX(PI / 2).translate(0, 0.04 + y, 0)); for (const [a, b, r] of [[0.4, 0.3, 0.11], [1.9, -0.2, 0.13], [3.2, 0.5, 0.09], [4.4, 0.05, 0.15], [5.4, -0.4, 0.08]]) g.push(new T.CircleGeometry(r, 9).translate(0, 0, 0.336).rotateX(-b).rotateY(a).translate(0, 0.04, 0)); g.push(new T.TorusGeometry(0.4, 0.014, 7, 40, PI).rotateZ(-PI / 2 + 0.4).translate(0, 0.04, 0), C(0.02, 0.02, 0.1, 0, -0.4, 0), C(0.14, 0.17, 0.03, 0, -0.45, 0)); return g; },
  mosque: () => [L_([[0.21, 0.02], [0.225, 0.1], [0.19, 0.2], [0.1, 0.29], [0.02, 0.36], [0, 0.42]], 36), K(0.56, 0.4, 0.44, 0, -0.2, 0), K(0.64, 0.03, 0.5, 0, -0.42, 0), K(0.6, 0.025, 0.47, 0, 0.012, 0), E([[-0.07, -0.4], [0.07, -0.4], [0.07, -0.18], [0, -0.09], [-0.07, -0.18]], 0.46), ...[-1, 1].flatMap((d) => [C(0.035, 0.045, 0.72, d * 0.4, -0.06, 0.1, 14), C(0.06, 0.06, 0.02, d * 0.4, 0.2, 0.1, 14), new T.ConeGeometry(0.045, 0.13, 14).translate(d * 0.4, 0.365, 0.1)]), new T.TorusGeometry(0.035, 0.009, 6, 24, PI * 1.45).rotateZ(-PI * 0.2).translate(0, 0.465, 0)],
  compass: () => [G(0.42, 0.028), new T.CylinderGeometry(0.4, 0.4, 0.03, 48, 1, true).rotateX(PI / 2), E(bintang(0.34, 0.09, 4), 0.03), E([[0, 0.3], [0.055, 0], [-0.055, 0]], 0.05).rotateZ(-0.6).translate(0, 0, 0.05), E([[0, -0.3], [0.055, 0], [-0.055, 0]], 0.05).rotateZ(-0.6).translate(0, 0, 0.05), S(0.035, 0, 0, 0.07), ...Array.from({ length: 24 }, (_, i) => K(0.007, i % 6 ? 0.03 : 0.06, 0.01, 0, 0.37, 0).rotateZ(i * PI / 12))],
  palette: () => { const p = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * PI * 2; return [Math.cos(a) * 0.46 * (1 - 0.1 * Math.max(0, Math.cos(a + 0.8))), Math.sin(a) * 0.36]; }), g = [E(p, 0.05, [bulatan(18, 0.065).map(([x, y]) => [x + 0.2, y - 0.14])])]; for (const [x, y] of [[-0.28, 0.02], [-0.16, 0.2], [0.05, 0.24], [0.26, 0.13], [-0.18, -0.17]]) g.push(S(0.062, x, y, 0.03, 14).scale(1, 1, 0.8)); g.push(new T.CylinderGeometry(0.014, 0.02, 0.62, 8).rotateZ(0.7).translate(0.16, 0.02, 0.12), new T.ConeGeometry(0.03, 0.13, 10).rotateZ(0.7).translate(-0.08, 0.31, 0.12)); return g; },
  ball: () => { const g = [S(0.4, 0, 0, 0, 30)], q = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const v of [[0, a, b * q], [a, b * q, 0], [b * q, 0, a]]) { const n = V(...v).normalize(), c = new T.CircleGeometry(0.13, 5), e = new T.TorusGeometry(0.13, 0.008, 5, 5); for (const u of [c, e]) { u.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n)).translate(n.x * 0.405, n.y * 0.405, n.z * 0.405); g.push(u); } } return g; },
  rokok: () => [G(0.42, 0.035), K(0.8, 0.055, 0.05, 0, 0, 0.05, 0, 0, -PI / 4), new T.CylinderGeometry(0.045, 0.045, 0.36, 18).rotateZ(PI / 2).translate(-0.06, -0.04, 0), new T.CylinderGeometry(0.047, 0.047, 0.12, 18).rotateZ(PI / 2).translate(0.2, -0.04, 0), B([[-0.24, 0.02, 0], [-0.2, 0.1, 0], [-0.27, 0.16, 0], [-0.21, 0.25, 0]], 0.013, 20)],
  ponteng: () => [K(0.78, 0.7, 0.06, 0, -0.04, 0), K(0.78, 0.16, 0.08, 0, 0.24, 0), ...[-0.2, 0.2].map((x) => C(0.02, 0.02, 0.16, x, 0.35, 0, 10)), K(0.4, 0.05, 0.05, 0, -0.12, 0.05, 0, 0, PI / 4), K(0.4, 0.05, 0.05, 0, -0.12, 0.05, 0, 0, -PI / 4)],
  gaduh: () => { const s = (k) => [[0, 0.46 * k], [0.5 * k, -0.4 * k], [-0.5 * k, -0.4 * k]]; return [E(s(1), 0.09, [s(0.72).map(([x, y]) => [x, y - 0.035])]), E([[-0.045, 0.16], [0.045, 0.16], [0.028, -0.12], [-0.028, -0.12]], 0.08), S(0.045, 0, -0.21, 0)]; },
  sahsiah: () => [E([[-0.16, 0.4], [-0.44, 0.26], [-0.36, -0.02], [-0.25, 0.04], [-0.26, -0.45], [0.26, -0.45], [0.25, 0.04], [0.36, -0.02], [0.44, 0.26], [0.16, 0.4], [0, 0.27]], 0.14), E([[-0.045, 0.26], [0.045, 0.26], [0.075, -0.14], [0, -0.24], [-0.075, -0.14]], 0.03).translate(0, 0, 0.09), E([[-0.16, 0.41], [0, 0.27], [-0.09, 0.2]], 0.05).translate(0, 0, 0.08), E([[0.16, 0.41], [0, 0.27], [0.09, 0.2]], 0.05).translate(0, 0, 0.08)],
  pengawas: () => [E(perisai(1), 0.09, [perisai(0.84).reverse()]), E(perisai(0.82), 0.03), E(bintang(0.2, 0.085), 0.07).translate(0, 0.02, 0.05)],
  harian: () => [K(0.62, 0.78, 0.05, 0, -0.04, 0), K(0.52, 0.64, 0.02, 0, -0.06, 0.04), K(0.24, 0.09, 0.06, 0, 0.36, 0.03), ...[0, 1, 2].flatMap((i) => [K(0.22, 0.026, 0.02, 0.08, 0.14 - i * 0.18, 0.06), B([[-0.2, 0.14 - i * 0.18, 0.06], [-0.165, 0.105 - i * 0.18, 0.06], [-0.1, 0.19 - i * 0.18, 0.06]], 0.013, 14)])],
  mingguan: () => [K(0.8, 0.7, 0.05, 0, -0.04, 0), K(0.8, 0.14, 0.07, 0, 0.25, 0), ...[-0.2, 0.2].map((x) => C(0.02, 0.02, 0.16, x, 0.36, 0, 10)), ...[0, 1].flatMap((j) => [-1, 0, 1].map((i) => K(0.14, 0.14, 0.05, i * 0.22, 0.03 - j * 0.24, 0.04)))],
  topi: () => [K(0.8, 0.035, 0.8, 0, 0.14, 0, 0, PI / 4), L_([[0.26, 0.12], [0.27, -0.12], [0.25, -0.16], [0, -0.16]], 36), S(0.03, 0, 0.17, 0), B([[0, 0.17, 0], [0.24, 0.17, 0.02], [0.43, 0.13, 0.04], [0.44, -0.1, 0.04]], 0.01, 26), C(0.018, 0.035, 0.13, 0.44, -0.16, 0.04, 12)],
  dambel: () => [new T.CylinderGeometry(0.035, 0.035, 0.6, 16).rotateZ(PI / 2), ...[-1, 1].flatMap((d) => [new T.CylinderGeometry(0.2, 0.2, 0.09, 6).rotateZ(PI / 2).translate(d * 0.27, 0, 0), new T.CylinderGeometry(0.15, 0.15, 0.07, 6).rotateZ(PI / 2).translate(d * 0.37, 0, 0)])],
  trofi: () => [L_([[0, -0.24], [0.05, -0.22], [0.04, -0.12], [0.16, -0.02], [0.24, 0.16], [0.25, 0.38], [0.23, 0.38]], 36), ...[-1, 1].map((d) => new T.TorusGeometry(0.11, 0.018, 7, 24, PI * 1.25).rotateZ(d > 0 ? -PI * 0.6 : PI * 0.4).translate(d * 0.25, 0.2, 0)), K(0.3, 0.08, 0.3, 0, -0.28, 0), K(0.38, 0.1, 0.38, 0, -0.38, 0), E(bintang(0.09, 0.04), 0.04).translate(0, 0.17, 0.22)],
  otak: () => { const s = (d) => { const g = new T.SphereGeometry(0.34, 44, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + 0.05 * Math.sin(y * 46 + Math.sin(z * 26 + x * 9) * 2.2) + 0.03 * Math.sin(z * 40 + y * 18); p.setXYZ(i, Math.max(0.012, x * 0.8 * q + 0.03) * d, y * 0.82 * q, z * 1.2 * q); } g.computeVertexNormals(); return g; }; return [s(1), s(-1), L_([[0.05, -0.42], [0.06, -0.2], [0, -0.18]], 14).translate(0, 0, -0.12)]; },
};
const simpanObjek = new Map();
const jirim = (neon, kuat, benih, garis) => ikatLegap(tambahBahan({
  uniforms: { w: { value: new T.Color(neon) }, t: jam, k: { value: kuat }, b: { value: benih }, legap: { value: 1 } }, side: T.FrontSide,
  vertexShader: `varying vec3 n,e,lp;void main(){vec4 p=modelMatrix*vec4(position,1.);lp=position;n=${garis ? 'vec3(0.)' : 'mat3(modelMatrix)*normal'};e=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader: `uniform vec3 w;uniform float t,k,b,legap;varying vec3 n,e,lp;${HEKS}void main(){float al=.5+.5*sin(dot(lp,vec3(3.1,4.7,2.3))-t*1.1+b*3.),lg=.82+.18*al;
    ${garis ? 'vec3 c=mix(w,vec3(1.),.5)*(.3+.6*al*al);float a=.3;' : 'vec3 N=normalize(n),E=normalize(e);float q=abs(dot(N,E)),r=pow(clamp(1.-q,0.,1.),2.2),s=clamp(.25+.55*q+.45*N.y,0.,1.2),kl=pow(max(0.,dot(reflect(-E,N),normalize(vec3(.1,.95,.1)+E*.6))),22.);vec3 pl=spk(q*.8+lp.y*.5+b*.2+t*.03);vec3 c=mix(w,vec3(1.),.12)*(.1+.72*s*s)*lg+mix(w,pl,.45)*r*1.05+mix(w,vec3(1.),.75)*(kl*.7+pow(r,3.)*.5);float a=.72;'}
    float kk=k*legap*smoothstep(.3,.9,length(e));c=max(c,0.)*kk;gl_FragColor=vec4(c,min(.86,max(c.r,max(c.g,c.b))*.6+a*min(kk,1.)));${akhir('.78')}}`,
}));
/** Objek 3D bercahaya: isi berpinggir terang serta garis rangka. saiz dalam meter. */
export function objekHolo(nama, neon, saiz = 0.36, { benih = 0, kuat = 1 } = {}) {
  if (!simpanObjek.has(nama)) { const g = mergeGeometries((BENTUK[nama] || BENTUK.book)().map((q) => { const h = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(h.attributes)) if (!['position', 'normal'].includes(k)) h.deleteAttribute(k); h.clearGroups?.(); return h; })); simpanObjek.set(nama, [g, new T.EdgesGeometry(g, nama === 'otak' ? 75 : 38)]); }
  const [g, e] = simpanObjek.get(nama), o = new T.Group(), a = new T.Mesh(g, jirim(neon, kuat, benih, false)), b = new T.LineSegments(e, jirim(neon, kuat * 0.75, benih, true)); a.renderOrder = 5; b.renderOrder = 6; o.add(a, b); o.scale.setScalar(saiz); o.userData.bahan = [a.material, b.material]; return o;
}

// ---------- Zarah, gelang orbit dan dinding kaca ----------
/** Zarah debu yang berkilau di dalam cahaya. */
export function debu(neon, l, t, d, n = 46, benih = 1) {
  const p = new Float32Array(n * 3), q = new Float32Array(n); let s = benih * 7919 + 13; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < n; i++) { p.set([(r() - 0.5) * l, (r() - 0.5) * t, (r() - 0.5) * d], i * 3); q[i] = r(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('q', new T.BufferAttribute(q, 1)); g.boundingSphere = new T.Sphere(V(), Math.max(l, t));
  const m = ikatLegap(tambahBahan({ uniforms: { w: { value: new T.Color(neon) }, t: jam, tg: { value: t }, sk: { value: 700 }, legap: { value: 1 } }, vertexShader: 'attribute float q;uniform float t,tg,sk;varying float a;void main(){vec3 p=position;float u=fract((p.y/tg+.5)+t*(.02+.05*q));p.y=(u-.5)*tg;p.x+=.03*sin(t*.7+q*40.);p.z+=.03*cos(t*.6+q*31.);a=smoothstep(0.,.12,u)*smoothstep(1.,.8,u)*(.35+.65*pow(.5+.5*sin(t*(1.+q*2.)+q*60.),2.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(sk*(.003+.004*q)/-m.z,1.,7.);}', fragmentShader: `uniform vec3 w;uniform float legap;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(w,vec3(1.),.45)*a*legap*smoothstep(.5,.05,d)*1.2,0.);${PUDAR}}` }));
  const j = new T.Points(g, m); j.renderOrder = 6; j.onBeforeRender = (R) => { m.uniforms.sk.value = R.domElement.height; }; return j;
}
const bahanGelang = (neon) => ikatLegap(tambahBahan({ uniforms: { w: { value: new T.Color(neon) }, legap: { value: 1 } }, side: T.FrontSide, vertexShader: 'varying float j;varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);j=length(p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: `uniform vec3 w;uniform float legap;varying float j;varying vec2 u;void main(){vec3 c=mix(w,vec3(1.),.35)*1.1*legap*smoothstep(1.1,2.2,j)*(.35+.65*u.x);gl_FragColor=vec4(c,.4*max(c.r,max(c.g,c.b)));${AKHIR}}` }));
/** Gelang orbit nipis yang mengelilingi objek pada paksi berbeza. */
export function orbitHolo(neon, R, tebal = 0.0024) {
  const g = new T.Group(), L = [[1, 1.75, 0.35, 0.2, 0.55], [1.12, 1.35, -0.6, 0.5, -0.42], [1.24, 0.5, 1.2, -0.4, 0.8]].map(([r, busur, a, c, kj]) => { const p = new T.Group(), j = new T.Mesh(new T.TorusGeometry(R * r, tebal, 6, 90, PI * busur).rotateX(PI / 2), bahanGelang(neon)), m = new T.Mesh(new T.SphereGeometry(tebal * 3.2, 12, 8).translate(R * r, 0, 0), j.material); j.renderOrder = m.renderOrder = 6; j.add(m); p.rotation.set(a, 0, c); p.add(j); g.add(p); return [j, kj]; });
  g.userData.kemas = (e) => { for (const [j, kj] of L) j.rotation.y = e * kj; }; return g;
}
/** Hologram terapung bebas: objek 3D, gelang orbit dan zarah halus. Tiada projektor atau pancaran. */
export function apungHolo(objek, neon, saiz, { benih = 4, kuat = 1.35, zarah = 40 } = {}) {
  const q = new T.Group(), o = objekHolo(objek, neon, saiz, { benih, kuat }), r = orbitHolo(neon, saiz * 0.72, Math.max(0.0012, saiz * 0.0042)); q.add(o, r); if (zarah) q.add(debu(neon, saiz * 1.7, saiz * 1.4, saiz * 1.7, zarah, benih + 1));
  q.userData.kemas = (e) => { o.rotation.y = e * 0.4 + benih; o.position.y = Math.sin(e * 0.9 + benih) * saiz * 0.025; r.userData.kemas(e); }; return q;
}
/** Dinding kaca hologram: kaca gelap berkilat dengan jejaring heksagon dua lapisan di dalamnya, denyut cahaya perlahan dan tepi bercahaya. */
export function dindingKaca(l, t, neon, benih = 0) {
  const m = new T.MeshStandardMaterial({ color: '#0b1524', roughness: 0.36, metalness: 0.55, envMapIntensity: 1.3 }), U = { t: jam, w: { value: redup(neon, 0.4) }, saizK: { value: new T.Vector2(l, t) }, bK: { value: benih } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { tK: U.t, wK: U.w, saizK: U.saizK, bK: U.bK });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 uK;varying vec3 vK;').replace('#include <project_vertex>', '#include <project_vertex>\nuK=uv;vK=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-transformed;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float tK,bK;uniform vec3 wK;uniform vec2 saizK;varying vec2 uK;varying vec3 vK;${BISING}${HEKS}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {vec2 p=(uK-.5)*saizK;vec3 v=normalize(vK);vec2 lr=v.xy/max(abs(v.z),.35);vec3 c=wK*(.022+.05*pow(1.-uK.y,2.));float dn=fract(tK*.05+bK*.31),rj=length(p-vec2(0.,-.1)),dy=exp(-pow((rj-dn*1.4*max(saizK.x*.6,saizK.y))*1.9,2.))*smoothstep(0.,.1,dn)*smoothstep(1.,.6,dn);
      for(int i=0;i<2;i++){float k=float(i),hs=i==0?5.2:10.4;vec2 g=p-lr*(.05+.16*k);vec4 h=hx(g*hs+bK);float d=hg(h.xy),f=fwidth(g.x*hs)+fwidth(g.y*hs),gr=smoothstep(.018+f,.0,d),sl=hz(h.zw+bK*3.),ny=smoothstep(.8,1.,sl)*pow(.5+.5*sin(tK*(.25+sl*.4)+sl*50.),3.)*smoothstep(0.,.3,d);
      c+=wK*(gr*(i==0?.042:.016)*(1.+3.4*dy)+ny*(i==0?.075:.04));}
      vec2 e=saizK*.5-abs(p);float tp=min(e.x,e.y);c+=wK*(exp(-tp*9.)*.16+exp(-tp*70.)*.7);float m1=1.-abs(v.z);c+=mix(wK,spk(uK.x*.7+uK.y*.3+v.x*.8),.6)*(.012+.09*m1*m1);totalEmissiveRadiance+=c;}`); };
  m.customProgramCacheKey = () => 'dindingKaca'; const j = new T.Mesh(new T.PlaneGeometry(l, t), m); j.receiveShadow = true; return j;
}

/** Orang sebagai hologram padu: warna asal masih kelihatan, disaluti cahaya biru di pinggir. Legap sepenuhnya, jadi tiada bahagian dalam badan yang tembus.
 *  U.k: 0 biasa, 1 hologram; U.n: ketinggian yang sudah terbentuk (0 hingga 1), badan muncul dari kaki ke kepala. */
export function tampalOrang(m, U) {
  const a = m.onBeforeCompile, k0 = m.customProgramCacheKey?.bind(m), asal = k0 ? k0() : ''; m.onBeforeCompile = (x, r) => {
    a?.call(m, x, r); x.uniforms.jH = jam; x.uniforms.kH = U.k; x.uniforms.wH = U.w; x.uniforms.nH_ = U.n;
    x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 pH;').replace('#include <project_vertex>', '#include <project_vertex>\npH=(modelMatrix*vec4(transformed,1.)).xyz;');
    x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 pH;uniform float jH,kH,nH_;uniform vec3 wH;' + HEKS).replace('#include <opaque_fragment>', `{vec3 nH=normalize(normal);float qH=clamp(abs(dot(nH,normalize(vViewPosition))),0.,1.),rH=pow(1.-qH,2.4);
      vec4 hH=hx(vec2(pH.x+pH.z*.6,pH.y)*22.);float had=nH_*2.15-.05*fract(sin(dot(hH.zw,vec2(12.98,78.2)))*43758.5);if(nH_<.999&&pH.y>had)discard;float tl=nH_<.999?exp(-(had-pH.y)*16.):0.;
      float gl=dot(outgoingLight,vec3(.3,.59,.11));vec3 cH=mix(outgoingLight*.92,wH*(.05+gl),.12)+mix(wH,spk(qH*.7+pH.y*.4),.25)*rH*.72+wH*(.03+.03*(.5+.5*sin(pH.y*2.4-jH*.9)))+mix(wH,vec3(1.),.5)*tl*1.6;outgoingLight=mix(outgoingLight,cH,kH);}\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `${asal}|holoOrang2`; m.needsUpdate = true; return m;
}

/** Satu hologram subjek lengkap: panel kaca berlapis, objek 3D berorbit dan zarah halus. m: kumpulan pada pusat panel. */
export function unitHolo(m, { nama, objek, neon, l, t, benih = 0, label = '' }) {
  const lapis = [(x, w, h) => { x.font = `700 ${h * 0.1}px ${HURUF}`; const satu = x.measureText(nama).width < w * 0.84; tulisHolo(x, nama, w / 2, h * (satu ? 0.835 : 0.815), w * 0.84, h * (satu ? 0.15 : 0.105), { baris: satu ? 1 : 2 }); }, (x, w, h) => { bingkaiHolo(x, w, h); x.fillStyle = '#fff'; if (label) { x.globalAlpha = 0.75; x.font = `600 ${h * 0.045}px ${HURUF}`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(label, h * 0.13, h * 0.12); } x.globalAlpha = 1; }, null];
  const panel = panelHolo(l, t, neon, lapis, { benih }), o = objekHolo(objek, neon, t * 0.45, { benih: benih + 0.5 }), y0 = t * 0.17, r = orbitHolo(neon, t * 0.2, 0.0014), db = debu(neon, l * 0.9, t * 0.9, 0.3, 26, benih + 1); o.position.set(0, y0, 0.12); r.position.copy(o.position); db.position.z = 0.1; m.add(panel, o, r, db);
  let mula = -9, dulu = 0; return { panel, objek: o, kemas(e, h) { if (h.tekan > dulu + 0.4) mula = e; dulu = h.tekan; const k = (e - mula) / 0.9, U = panel.material.uniforms; U.tekan.value = k < 1 ? k : -1; U.terang.value = h.terang; U.titik.value.set(0.5 + 0.145 / l, 0.5 + (Math.min(h.asasY + 0.3, Math.max(h.asasY - 0.36, 1.42)) + 0.03 - h.asasY) / t); o.rotation.y = Math.sin(e * 0.55 + benih * 1.7) * 0.75; o.rotation.x = 0.1 + Math.sin(e * 0.37 + benih) * 0.07; o.position.y = r.position.y = y0 + Math.sin(e * 1.1 + benih) * 0.008; o.scale.setScalar(t * 0.45 * (1 + 0.1 * h.terang)); r.userData.kemas(e); for (const b of o.userData.bahan) b.opacity = 0.9 + 0.25 * h.terang; } };
}
