// Kemasan bilik: parket sebenar, teduhan sudut, simbahan lampu dinding, siling berlampu dan taman di luar tingkap.
// Fail ini dikongsi oleh Bilik e-RPH, Bilik PBS dan Bilik Disiplin (salinan yang sama).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tekstur, bahan, banyak, jejaring, rawak } from '/virtual-school/baharu/src/alat.js';
import { semai } from '/virtual-school/baharu/src/alam.js';
import { pokokHutan, renek, rumput, bahanDaun, bahanKulit } from '/virtual-school/baharu/src/flora.js';

const PI = Math.PI;
const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const peta = (c, warna = true) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (warna) t.colorSpace = T.SRGBColorSpace; return t; };

/** Lantai parket tulang ikan (herringbone) atau papan berselang daripada tekstur kayu. ubin: saiz satu ulangan dalam meter. */
export async function parket(nama, { corak = 'tulang', warna = '#ffffff', kasar = 0.42, lebar = 6, dalam = 6, benih = 5 } = {}) {
  const asal = (await tekstur(nama + '.webp')).image, S = 1024, r = rawak(benih), garis = [], P = [];
  if (corak === 'tulang') { const w = S / 8; for (let j = 0; j < 8; j++) P.push([j * w, j * w, w * 4, w, 0], [(j + 4) * w, (j - 3 + 0) * w, w, w * 4, 1].map((v) => v)); for (const p of P) if (p[4]) { const x = p[0] / w; p[1] = (x - 7) * w; } }
  else { const w = S / 6; for (let j = 0; j < 6; j++) { const a = (r() * S) | 0; P.push([a, j * w, S * 0.52, w, 0], [a + S * 0.52, j * w, S * 0.48, w, 0]); } }
  const cw = kanvas(S, S, (x) => { for (const [X, Y, a, b, tegak] of P) { const L = Math.max(a, b), l = Math.min(a, b), sx = r() * (asal.width - l * 0.9), sy = r() * Math.max(1, asal.height - L), gl = 0.78 + r() * 0.34; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const u = X + dx, v = Y + dy; if (u > S || v > S || u + a < 0 || v + b < 0) continue; x.save(); x.translate(u, v); x.beginPath(); x.rect(0, 0, a, b); x.clip(); if (!tegak) { x.translate(0, b); x.rotate(-PI / 2); } const kx = Math.floor(sx / (asal.width / 6)) * (asal.width / 6) + 6; x.drawImage(asal, kx, sy, asal.width / 6 - 12, Math.min(L, asal.height - sy), 0, 0, l, L); x.restore(); x.fillStyle = gl < 1 ? `rgba(30,14,4,${(1 - gl) * 0.9})` : `rgba(255,236,206,${(gl - 1) * 0.9})`; x.fillRect(u, v, a, b); x.strokeStyle = 'rgba(28,14,6,.75)'; x.lineWidth = 2.2; x.strokeRect(u, v, a, b); } } });
  const cb = kanvas(S, S, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); for (const [X, Y, a, b] of P) { const g = 214 + r() * 41 | 0; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(X + dx, Y + dy, a, b); x.strokeStyle = '#222'; x.lineWidth = 3.4; x.strokeRect(X + dx, Y + dy, a, b); } } });
  const m = peta(cw), q = peta(cb, false), u = corak === 'tulang' ? 1.15 : 1.5; for (const t of [m, q]) { t.repeat.set(lebar / u, dalam / u); if (corak === 'tulang') { t.rotation = PI / 4; } } return bahan({ map: m, bumpMap: q, bumpScale: 1.1, roughnessMap: q, color: warna, roughness: kasar * 1.12 });
}

// ---------- Teduhan sudut dan simbahan cahaya ----------
let mT = null, mS = null, mC = null, mL = null;
function siap() {
  if (mT) return; const lurus = (f, w) => { const t = peta(kanvas(4, 128, (x) => { for (let i = 0; i < 128; i++) { x.fillStyle = f(i / 127); x.fillRect(0, i, 4, 1); } }), w); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
  mT = new T.MeshBasicMaterial({ color: '#0a0806', alphaMap: lurus((u) => { const a = Math.round(255 * u ** 2.4); return `rgb(${a},${a},${a})`; }, false), transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide });
  mC = new T.MeshBasicMaterial({ color: '#ffe4c2', map: lurus((u) => { const a = Math.round(255 * u ** 2.2); return `rgb(${a},${a},${a})`; }), transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const cs = kanvas(128, 256, (x, w, h) => { const d = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i / (w - 1) - 0.5) * 2, v = j / (h - 1), l = 0.16 + 0.78 * Math.sqrt(v), e = Math.abs(u) / l, a = v < 0.012 ? 0 : Math.max(0, 1 - e ** 2.6) * Math.exp(-v * 2.7) * Math.min(1, v * 9) * (1 - Math.max(0, v - 0.75) / 0.25), p = (j * w + i) * 4; d.data[p] = d.data[p + 1] = d.data[p + 2] = Math.round(255 * a); d.data[p + 3] = 255; } x.putImageData(d, 0, 0); }), ts = peta(cs); ts.wrapS = ts.wrapT = T.ClampToEdgeWrapping;
  mS = new T.MeshBasicMaterial({ color: '#ffdcae', map: ts, transparent: true, opacity: 0.62, blending: T.AdditiveBlending, depthWrite: false }); mL = new T.MeshBasicMaterial({ color: new T.Color('#ffe9c8').multiplyScalar(2.4) });
}
const satah = (w, h) => new T.PlaneGeometry(w, h);
const letak = (g, m, geo, r = 1) => { const j = new T.Mesh(mergeGeometries(geo), m); j.renderOrder = r; g.add(j); return j; };
/** Dinding: arah 'x' atau 'z', dari p ke q, permukaan pada e, dalam: arah ke bilik (1/-1). wash: lampu simbah dengan jarak. */
export function tepiDinding(g, arah, p, q, e, dalam, H, { simbah = true, y0 = 0.09 } = {}) {
  siap(); const L = q - p, c = (p + q) / 2, ry = arah === 'x' ? (dalam > 0 ? 0 : PI) : (dalam > 0 ? PI / 2 : -PI / 2), ke = (geo, u, y, d) => geo.rotateY(ry).translate(arah === 'x' ? u : e + dalam * d, y, arah === 'x' ? e + dalam * d : u); if (L < 0.05) return;
  const lt = satah(L, 0.6).rotateX(-PI / 2).translate(0, 0, 0.3); { const uv = lt.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); } lt.rotateY(ry).translate(arah === 'x' ? c : e, 0.0055, arah === 'x' ? e : c);
  const bw = satah(L, 0.55); ke(bw, c, y0 + 0.275, 0.004); const a0 = satah(L, 0.32); for (let i = 0; i < 4; i++) a0.attributes.uv.setY(i, 1 - a0.attributes.uv.getY(i)); const at = ke(a0, c, H - 0.27, 0.004); letak(g, mT, [lt, bw, at]);
  if (simbah && L > 1.1) { const n = Math.max(1, Math.round(L / 1.55)), S = []; for (let i = 0; i < n; i++) S.push(ke(satah(Math.min(1.5, L / n), 2.3), p + (i + 0.5) * L / n, H - 0.12 - 1.15, 0.005)); letak(g, mS, S, 2); }
}
/** Siling: cahaya alur memudar dari tepi dan lampu benam kecil sepanjang dinding. */
export function silingHalus(g, x, z, w, d, H, { lampu = true, gelap } = {}) {
  siap(); const A = []; for (const [l, X, Z, r] of [[w, 0, -d / 2 + 0.55, 0], [w, 0, d / 2 - 0.55, PI], [d, -w / 2 + 0.55, 0, PI / 2], [d, w / 2 - 0.55, 0, -PI / 2]]) A.push(satah(l, 1.1).rotateX(PI / 2).rotateY(r + PI).translate(x + X, H - 0.004, z + Z)); for (const a of A) { const uv = a.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); } letak(g, mC, A, 1);
  if (!lampu) return; const T1 = [], nx = Math.max(2, Math.round(w / 1.55)), nz = Math.max(2, Math.round(d / 1.55)); for (let i = 0; i < nx; i++) for (const e of [-1, 1]) T1.push([x - w / 2 + (i + 0.5) * w / nx, z + e * (d / 2 - 0.42)]); for (let i = 1; i < nz - 1; i++) for (const e of [-1, 1]) T1.push([x + e * (w / 2 - 0.42), z - d / 2 + (i + 0.5) * d / nz]);
  g.add(banyak(new T.CylinderGeometry(0.043, 0.043, 0.008, 20), mL, T1.map(([a, b]) => ({ p: [a, H - 0.006, b] })), false), banyak(new T.TorusGeometry(0.052, 0.008, 6, 24).rotateX(PI / 2), gelap, T1.map(([a, b]) => ({ p: [a, H - 0.006, b] })), false));
}
/** Tumbuhan pasu menerima cahaya bilik secukupnya. */
export function cerahDaun(p) { p.traverse((o) => { if (o.isMesh && o.material.side === T.DoubleSide && !o.material.userData.cerah) { const m = o.material; m.userData.cerah = 1; m.envMapIntensity = 2.4; m.color.multiplyScalar(1.2); } }); return p; }
/** Kain bertenun: peta benjol untuk sofa dan kerusi. */
let tenun = null; export function kain(warna, kasar = 0.95) { tenun ??= (() => { const t = peta(kanvas(128, 128, (x) => { for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const g = (i + j) % 2 ? 210 : 120, q = (Math.sin(i * 12.9 + j * 78.2) * 43758.5 % 1) * 30; x.fillStyle = `rgb(${g + q},${g + q},${g + q})`; x.fillRect(i * 4, j * 4, 4, 4); } }), false); t.repeat.set(26, 26); return t; })(); return bahan({ color: warna, roughness: kasar, bumpMap: tenun, bumpScale: 0.55 }); }

// ---------- Taman di luar tingkap ----------
/** pokok/semak: [[x, z, skala]]; rumputDi: [[x, z, w, d]] petak rumput bilah dekat tingkap. */
export async function taman(G, { pokok = [], semak = [], rumputDi = [], jejari = 60, y = -0.08, ringan = false }) {
  const [dP, dA, kP, kN, rP] = await Promise.all([tekstur('h-daun.webp'), tekstur('h-daun-a.webp', { warna: false }), tekstur('h-kulit.webp'), tekstur('h-kulit-n.webp', { warna: false }), tekstur('a-rumput-tanah.webp', { ulang: [jejari / 1.8, jejari / 1.8] })]), r = rawak(77), D = (go, ti, o = {}) => { const m = bahanDaun({ peta: dP, alfa: dA, goyang: go, tinggi: ti, piawai: true, naik: 0, tembus: 0.9, ...o }); m.envMapIntensity = 1.7; return m; };
  const t = jejaring(new T.CircleGeometry(jejari, 48).rotateX(-PI / 2), bahan({ map: rP, color: '#b9c48c', roughness: 1 }), 0, y, 0); t.castShadow = false; G.add(t);
  const w = () => new T.Color().setHSL(0.22 + r() * 0.05, 0.42, 0.5), add = (geo, l, m) => { if (!l.length) return; const j = semai({ geo }, l, { mat: m }); G.add(j); };
  const A = [pokokHutan({ benih: 3, t: 7.2, r0: 0.17, y0: 2.4, lebar: 2.6, rumpun: 15, kad: 20, saiz: 1.15, sel: 'rimbun', condong: 0.7 }), pokokHutan({ benih: 9, t: 6.2, r0: 0.15, y0: 2.0, lebar: 2.3, rumpun: 14, kad: 20, saiz: 1.05, sel: 'halus', condong: 0.9, warna: [1.08, 1.04, 0.85] })], mk = bahanKulit(kP, kN, { piawai: true, naik: 0, warna: '#d8cbb8' }), md = D(0.12, 7), L = [[], []]; pokok.forEach(([x, z, s = 1], i) => L[i % 2].push({ p: [x, y, z], ry: r() * 6.28, s: s * (0.9 + r() * 0.25), w: w() })); A.forEach((g, i) => { add(g.batang, L[i], mk); add(g.daun, L[i], md); });
  add(renek({ benih: 1, R: 0.6 }).daun, semak.map(([x, z, s = 1]) => ({ p: [x, y, z], ry: r() * 6, s: s * (0.8 + r() * 0.45), w: w() })), D(0.04, 1.2)); const l = []; for (const [x, z, a, b] of rumputDi) for (let i = 0, n = Math.round(a * b * (ringan ? 9 : 18)); i < n; i++) l.push({ p: [x + (r() - 0.5) * a, y, z + (r() - 0.5) * b], ry: r() * 6.28, s: 0.55 + r() * 0.6, w: new T.Color().setHSL(0.2 + r() * 0.07, 0.35, 0.62) }); const mr = bahanDaun({ goyang: 0.05, tinggi: 0.42, warna: '#5d7836', piawai: true, naik: 0, tembus: 0.6 }); mr.envMapIntensity = 1.2; add(rumput({ benih: 1 }).daun, l, mr);
}
export { masa as masaTaman } from '/virtual-school/baharu/src/alam.js';
