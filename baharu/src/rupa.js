// Kemasan bilik: parket sebenar, teduhan sudut, simbahan lampu dinding, siling berlampu, buku sebenar dan taman di luar tingkap.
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

// ---------- Buku sebenar: tulang membulat, kulit keras, blok kertas yang masuk ke dalam, tajuk pada tulang ----------
const JUDUL = ['Matematik', 'Sejarah', 'Kamus Bahasa', 'Sains', 'Geografi', 'Fizik', 'Kimia', 'Biologi', 'Sastera', 'Ensiklopedia', 'Atlas Dunia', 'Kaunseling', 'Disiplin Positif', 'Psikologi', 'Kepimpinan', 'Pedagogi', 'Prakarya', 'Ekonomi', 'Cerpen Pilihan', 'Puisi Moden', 'English Grammar', 'Pendidikan Islam', 'Pendidikan Moral', 'Reka Bentuk', 'Perakaunan', 'Seni Visual', 'Muzik', 'Sukan', 'Astronomi', 'Alam Sekitar', 'Teknologi', 'Komputer'];
const KULIT_BUKU = ['#273448', '#5e2a28', '#b9a67f', '#2f4636', '#6f5330', '#cfc8b8', '#3d3a50', '#83452e', '#22272c', '#526570', '#70303a', '#24494f', '#94733a', '#3d462c', '#d6d2c8', '#47313a'];
let setBuku = null;
function sediaBuku() {
  if (setBuku) return setBuku; const N = 16, W = 128, H = 512, r = rawak(2026), gelapTeks = (w) => { const c = new T.Color(w), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; return l > 0.32; };
  const PENGARANG = ['A. Rahman', 'N. Hashim', 'S. Lim', 'M. Kaur', 'J. Gimbang', 'F. Ismail', 'R. Tan', 'H. Musa'];
  const lukis = (x) => JUDUL.forEach((j, i) => {
    const X = (i % N) * W, Y = Math.floor(i / N) * H, w = KULIT_BUKU[(i * 7 + (i / N | 0) * 3) % KULIT_BUKU.length], cerah = gelapTeks(w), emas = cerah ? '#4f3418' : '#cfae64', gaya = i % 5, a = X + 14, l = W - 14; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.fillStyle = w; x.fillRect(X, Y, W, H);
    for (let k = 0; k < W; k += 3) { x.fillStyle = `rgba(255,248,235,${r() * 0.06})`; x.fillRect(X + k, Y, 1, H); }                       // tenunan kain: benang menegak dan melintang
    for (let k = 0; k < H; k += 3) { x.fillStyle = `rgba(0,0,0,${r() * 0.09})`; x.fillRect(X, Y + k, W, 1); }
    for (let k = 0; k < 2200; k++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '10,8,6'},${r() * 0.1})`; x.fillRect(X + r() * W, Y + r() * H, 1 + r() * 2, 1 + r()); }
    const jalur = (y, t, c) => { x.fillStyle = c; x.fillRect(a, Y + y, l, t); };
    const rabung = (y) => { jalur(y - 9, 6, 'rgba(255,240,220,.2)'); jalur(y - 3, 7, 'rgba(0,0,0,.08)'); jalur(y + 4, 7, 'rgba(0,0,0,.34)'); };     // rabung timbul tulang
    const foil = (y, t) => { const g = x.createLinearGradient(a, 0, a + l, 0); g.addColorStop(0, '#7d5f27'); g.addColorStop(0.45, cerah ? '#6b4a1c' : '#f3dc9a'); g.addColorStop(1, '#7d5f27'); jalur(y, t, g); };
    let warnaT = emas, ty = 0.47, tl = 280;
    if (gaya === 0) { for (const y of [58, 100, 380, 430]) rabung(y); for (const y of [74, 84, 398, 408]) foil(y, 3); ty = 0.47; tl = 250; }
    else if (gaya === 1) { const lb = ['#e9dfc8', '#d5c59c', '#eee9dc'][i % 3]; jalur(92, 268, lb); jalur(98, 3, w); jalur(351, 3, w); warnaT = '#2a2420'; ty = 0.44; tl = 235; rabung(56); foil(424, 4); }
    else if (gaya === 2) { jalur(0, 112, ['#8f4630', '#2c5661', '#9c7a35', '#46593a'][i % 4]); jalur(112, 4, cerah ? '#2a2420' : '#e8e0cf'); warnaT = cerah ? '#26221e' : '#ece5d6'; ty = 0.56; tl = 270; }
    else if (gaya === 3) { for (const y of [66, 152, 352, 432]) { rabung(y); foil(y - 20, 3); } ty = 0.49; tl = 170; }
    else { warnaT = cerah ? '#26221e' : '#ece5d6'; ty = 0.43; tl = 290; jalur(400, 16, ['#a4462c', '#b8933f', '#3f6e6f'][i % 3]); }
    x.save(); x.translate(a + l / 2, Y + H * ty); x.rotate(PI / 2); x.fillStyle = warnaT; x.textAlign = 'center'; x.textBaseline = 'middle'; const serif = gaya < 2 || gaya === 3; let z = 54; do { x.font = `${serif ? 600 : 700} ${z}px ${serif ? 'Georgia, "Times New Roman", serif' : '"Segoe UI", Roboto, sans-serif'}`; z -= 2; } while (x.measureText(j).width > tl && z > 16); x.fillText(j, 0, -5); x.globalAlpha = 0.75; x.font = `400 19px Georgia, serif`; x.fillText(PENGARANG[i % 8], 0, 34); x.restore();
    if (i % 3 === 0) { x.fillStyle = '#e9e6dc'; x.fillRect(a + 14, Y + 446, l - 28, 46); x.fillStyle = '#23262b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 18px "Segoe UI", sans-serif'; x.fillText(String(100 + (i * 37) % 900), a + l / 2, Y + 460); x.fillText(j.slice(0, 3).toUpperCase(), a + l / 2, Y + 480); }     // label pusat sumber
    else { x.strokeStyle = warnaT === '#2a2420' ? '#6b4a1c' : emas; x.lineWidth = 3; x.beginPath(); x.arc(a + l / 2, Y + 474, 12, 0, 7); x.moveTo(a + l / 2 - 7, Y + 474); x.lineTo(a + l / 2 + 7, Y + 474); x.stroke(); }
    for (let k = 0; k < 260; k++) { const atas = r() < 0.5, d = r() ** 3 * 26; x.fillStyle = `rgba(236,222,196,${r() * 0.28})`; x.fillRect(a + r() * l, atas ? Y + d : Y + H - d, 1 + r() * 4, 1 + r() * 2); }      // haus di hujung tulang
    const g = x.createLinearGradient(a, 0, X + W, 0); for (const [q, o] of [[0, 0.5], [0.1, 0.16], [0.4, 0], [0.55, 0], [0.9, 0.16], [1, 0.5]]) g.addColorStop(q, `rgba(0,0,0,${o})`); x.fillStyle = g; x.fillRect(a, Y, l, H); x.restore();
  });
  const pt = peta(kanvas(N * W, 2 * H, lukis)); pt.wrapS = pt.wrapT = T.ClampToEdgeWrapping;
  // Kulit: papan kiri dan kanan serta tulang membulat pada +z. x: tebal, y: tinggi, z: dalam (unit 1)
  const uvRata = (g) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.05, 0.2 + u.getY(i) * 0.6); return g; }, papan = [-1, 1].map((e) => uvRata(new T.BoxGeometry(0.085, 1, 0.965).translate(e * 0.4575, 0, -0.0175))), n = 12, v = [], uv = [], id = [];
  const lengkung = (a, R, d) => [Math.sin(a) * R, 0.455 + (Math.cos(a) - Math.cos(1.25)) * d]; for (const [R, d, kira] of [[0.5 / Math.sin(1.25), 0.055, 1], [0.42 / Math.sin(1.25), 0.05, -1]]) { const m = v.length / 3; for (let i = 0; i <= n; i++) { const a = -1.25 + 2.5 * i / n, [X, Z] = lengkung(a, R, d); for (const y of [-0.5, 0.5]) { v.push(X, y, Z - (kira < 0 ? 0.012 : 0)); uv.push(kira > 0 ? 0.11 + 0.89 * i / n : 0.05, y + 0.5); } } for (let i = 0; i < n; i++) { const a = m + i * 2; if (kira > 0) id.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const m = (n + 1) * 2; for (let i = 0; i < n; i++) for (const e of [0, 1]) { const a = i * 2 + e, b = m + i * 2 + e; if (e) id.push(a, a + 2, b, b, a + 2, b + 2); else id.push(a, b, a + 2, b, b + 2, a + 2); } const tl = new T.BufferGeometry(); tl.setAttribute('position', new T.Float32BufferAttribute(v, 3)); tl.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); tl.setIndex(id); tl.computeVertexNormals();
  const kulit = mergeGeometries([...papan, tl].map((g) => { const q = g.toNonIndexed(); q.clearGroups(); return q; })), kertas = new T.BoxGeometry(0.83, 0.965, 0.9).translate(0, 0, -0.018);
  const pk = peta(kanvas(64, 64, (x) => { x.fillStyle = '#ece2cb'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i++) { x.fillStyle = `rgba(96,74,44,${0.05 + r() * 0.26})`; x.fillRect(i, 0, 1, 64); } }));
  const bk = bahan({ map: pt, roughness: 0.62 }), bp = bahan({ map: pk, roughness: 0.95 }); bk.onBeforeCompile = (x) => { x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aC;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vMapUv*vec2(.0625,.5)+aC;'); }; bk.customProgramCacheKey = () => 'buku';
  return setBuku = { kulit, kertas, bk, bp, N };
}
/** Jejaring buku. L: [{ p, s: [tebal, tinggi, dalam], r: [x, y, z], d: nombor reka bentuk }]. */
export function jejaringBuku(L) {
  const S = sediaBuku(), g = new T.Group(), kt = S.kulit.clone(), c = new Float32Array(L.length * 2); L.forEach((b, i) => { const d = b.d % JUDUL.length; c[i * 2] = (d % S.N) / S.N; c[i * 2 + 1] = 0.5 - Math.floor(d / S.N) * 0.5; }); kt.setAttribute('aC', new T.InstancedBufferAttribute(c, 2));
  g.add(banyak(kt, S.bk, L), banyak(S.kertas, S.bp, L)); return g;
}
/** Timbunan buku berbaring; tapak pada y = 0, tulang menghadap +z. */
export function timbunBuku(n, benih, { x = 0, y = 0, z = 0, saiz = 1 } = {}) {
  const r = rawak(benih), L = []; let Y = y; for (let i = 0; i < n; i++) { const tb = (0.024 + r() * 0.018) * saiz, tg = (0.27 - i * 0.012 + r() * 0.015) * saiz, dl = (0.2 - i * 0.006 + r() * 0.012) * saiz; L.push({ p: [x + (r() - 0.5) * 0.012, Y + tb / 2, z + (r() - 0.5) * 0.014], s: [tb, tg, dl], r: [0, (r() - 0.5) * 0.22, PI / 2], d: (r() * 32) | 0 }); Y += tb + 0.0006; } return jejaringBuku(L);
}
/** Susun buku pada satu para rak dari x0 ke x1: siri sejilid, buku bersandar, timbunan berbaring dan ruang kosong. Hasil ditambah ke L. */
export function isiPara(L, r, x0, x1, y, zMuka, tMaks = 0.33) {
  let u = x0; while (u < x1 - 0.03) {
    const k = r(); if (k < 0.07) { u += 0.07 + r() * 0.12; continue; }
    if (k < 0.16 && x1 - u > 0.33) { let Y = y; const n = 3 + (r() * 3 | 0), l = 0.25 + r() * 0.04; for (let i = 0; i < n; i++) { const tb = 0.02 + r() * 0.022, tg = l - i * 0.008; L.push({ p: [u + l / 2 + (r() - 0.5) * 0.01, Y + tb / 2, zMuka - 0.1 - r() * 0.012], s: [tb, tg, 0.185 + r() * 0.01], r: [0, (r() - 0.5) * 0.06, PI / 2], d: (r() * 32) | 0 }); Y += tb + 0.0005; } u += l + 0.022; continue; }
    const siri = r() < 0.3, n = siri ? 3 + (r() * 4 | 0) : 4 + (r() * 8 | 0), d0 = (r() * 32) | 0, t0 = 0.2 + r() * (tMaks - 0.21), b0 = 0.02 + r() * 0.02, q0 = 0.155 + r() * 0.05; let akhir = null;
    for (let i = 0; i < n && u < x1 - 0.03; i++) { const tb = siri ? b0 : 0.014 + r() ** 1.6 * 0.038, tg = siri ? t0 : Math.min(tMaks, 0.19 + r() * 0.13), dl = siri ? q0 : 0.14 + r() * 0.065; if (u + tb > x1) { u = x1; break; } akhir = { p: [u + tb / 2, y + tg / 2, zMuka - dl / 2 - (siri ? 0.004 : r() * 0.022)], s: [tb, tg, dl], r: [0, (r() - 0.5) * 0.02, 0], d: siri ? d0 : (r() * 32) | 0 }; L.push(akhir); u += tb + 0.0012; }
    if (akhir && r() < 0.42 && u < x1 - 0.13) { const tb = 0.018 + r() * 0.016, tg = 0.2 + r() * 0.08, a = 0.16 + r() * 0.12; L.push({ p: [u + Math.sin(a) * tg / 2 + Math.cos(a) * tb / 2, y + Math.cos(a) * tg / 2 + Math.sin(a) * tb / 2, zMuka - 0.095], s: [tb, tg, 0.17], r: [0, 0, a], d: (r() * 32) | 0 }); u += Math.sin(a) * tg + Math.cos(a) * tb + 0.02 + r() * 0.05; }
  }
}

// ---------- Taman di luar tingkap ----------
/** pokok/semak: [[x, z, skala]]; rumputDi: [[x, z, w, d]] petak rumput bilah dekat tingkap. */
/** larang: petak lantai semua bilik; tumbuhan yang jatuh di dalamnya dialihkan ke luar supaya tidak pernah kelihatan di dalam bilik. */
export async function taman(G, { pokok = [], semak = [], rumputDi = [], jejari = 60, y = -0.08, ringan = false, larang = [] }) {
  const luar = (x, z, tepi) => { for (let u = 0; u < 6; u++) { const k = larang.find((q) => x > q.x1 - tepi && x < q.x2 + tepi && z > q.z1 - tepi && z < q.z2 + tepi); if (!k) return [x, z]; const d = [x - k.x1 + tepi, k.x2 + tepi - x, z - k.z1 + tepi, k.z2 + tepi - z], i = d.indexOf(Math.min(...d)); if (i < 2) x = i ? k.x2 + tepi + 0.05 : k.x1 - tepi - 0.05; else z = i > 2 ? k.z2 + tepi + 0.05 : k.z1 - tepi - 0.05; } return null; };
  const tapis = (L, t) => L.flatMap(([x, z, q = 1]) => { const p = luar(x, z, t * q); return p ? [[...p, q]] : []; }); pokok = tapis(pokok, 2.7); semak = tapis(semak, 0.75);
  const [dP, dA, kP, kN, rP] = await Promise.all([tekstur('h-daun.webp'), tekstur('h-daun-a.webp', { warna: false }), tekstur('h-kulit.webp'), tekstur('h-kulit-n.webp', { warna: false }), tekstur('a-rumput-tanah.webp', { ulang: [jejari / 1.8, jejari / 1.8] })]), r = rawak(77), D = (go, ti, o = {}) => { const m = bahanDaun({ peta: dP, alfa: dA, goyang: go, tinggi: ti, piawai: true, naik: 0, tembus: 0.9, ...o }); m.envMapIntensity = 1.7; return m; };
  const t = jejaring(new T.CircleGeometry(jejari, 48).rotateX(-PI / 2), bahan({ map: rP, color: '#b9c48c', roughness: 1 }), 0, y, 0); t.castShadow = false; G.add(t);
  const w = () => new T.Color().setHSL(0.22 + r() * 0.05, 0.42, 0.5), add = (geo, l, m) => { if (!l.length) return; const j = semai({ geo }, l, { mat: m }); G.add(j); };
  const A = [pokokHutan({ benih: 3, t: 7.2, r0: 0.17, y0: 2.4, lebar: 2.6, rumpun: 15, kad: 20, saiz: 1.15, sel: 'rimbun', condong: 0.7 }), pokokHutan({ benih: 9, t: 6.2, r0: 0.15, y0: 2.0, lebar: 2.3, rumpun: 14, kad: 20, saiz: 1.05, sel: 'halus', condong: 0.9, warna: [1.08, 1.04, 0.85] })], mk = bahanKulit(kP, kN, { piawai: true, naik: 0, warna: '#d8cbb8' }), md = D(0.12, 7), L = [[], []]; pokok.forEach(([x, z, s = 1], i) => L[i % 2].push({ p: [x, y, z], ry: r() * 6.28, s: s * (0.9 + r() * 0.25), w: w() })); A.forEach((g, i) => { add(g.batang, L[i], mk); add(g.daun, L[i], md); });
  add(renek({ benih: 1, R: 0.6 }).daun, semak.map(([x, z, s = 1]) => ({ p: [x, y, z], ry: r() * 6, s: s * (0.8 + r() * 0.45), w: w() })), D(0.04, 1.2)); const l = []; for (const [x, z, a, b] of rumputDi) for (let i = 0, n = Math.round(a * b * (ringan ? 9 : 18)); i < n; i++) { const X = x + (r() - 0.5) * a, Z = z + (r() - 0.5) * b; if (larang.some((q) => X > q.x1 - 0.3 && X < q.x2 + 0.3 && Z > q.z1 - 0.3 && Z < q.z2 + 0.3)) continue; l.push({ p: [X, y, Z], ry: r() * 6.28, s: 0.55 + r() * 0.6, w: new T.Color().setHSL(0.2 + r() * 0.07, 0.35, 0.62) }); } const mr = bahanDaun({ goyang: 0.05, tinggi: 0.42, warna: '#5d7836', piawai: true, naik: 0, tembus: 0.6 }); mr.envMapIntensity = 1.2; add(rumput({ benih: 1 }).daun, l, mr);
}
export { masa as masaTaman } from '/virtual-school/baharu/src/alam.js';

// ---------- Fail lengan tuas sebenar: dua kulit keras, tulang, kertas di dalam, poket label, lubang jari berkeluli ----------
const LABEL_FAIL = [['ANALISIS', 'PBD'], ['REKOD', 'MARKAH'], ['SURAT', 'MENYURAT'], ['MINIT', 'MESYUARAT'], ['LAPORAN', 'TAHUNAN'], ['EVIDENS', 'MURID'], ['PEKELILING', 'KPM'], ['JADUAL', 'TUGAS']];
let setFail = null;
function sediaFail() {
  if (setFail) return setFail; const r = rawak(611), W = 128, H = 256;
  const lbl = peta(kanvas(W * 4, H * 2, (x) => LABEL_FAIL.forEach((t, i) => {
    const X = (i % 4) * W, Y = Math.floor(i / 4) * H; x.fillStyle = '#e9e5d9'; x.fillRect(X, Y, W, H); for (let k = 0; k < 700; k++) { x.fillStyle = `rgba(110,92,64,${r() * 0.09})`; x.fillRect(X + r() * W, Y + r() * H, 2, 1); }
    x.fillStyle = ['#8c3b32', '#2f5674', '#4d6b3e', '#9a7428'][i % 4]; x.fillRect(X, Y, W, 24);
    x.save(); x.translate(X + W / 2, Y + 138); x.rotate(PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#20242a'; let z = 34; do { x.font = `700 ${z}px "Segoe UI", Roboto, sans-serif`; z -= 2; } while (x.measureText(t[0] + ' ' + t[1]).width > 190 && z > 12); x.fillText(t[0] + ' ' + t[1], 0, -14); x.font = '500 22px "Segoe UI", Roboto, sans-serif'; x.fillStyle = '#56504a'; x.fillText('SMK BUGAYA II  2026', 0, 28); x.restore();
    const g = x.createLinearGradient(X, 0, X + W, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(0.3, 'rgba(255,255,255,.14)'); g.addColorStop(0.42, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)'); x.fillStyle = g; x.fillRect(X, Y, W, H);      // kilat poket plastik
  })));
  lbl.wrapS = lbl.wrapT = T.ClampToEdgeWrapping;
  const butir = peta(kanvas(128, 128, (x) => { x.fillStyle = '#888'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? '#a8a8a8' : '#6a6a6a'; x.fillRect(r() * 128, r() * 128, 2, 2); } }), false);
  const kertas = peta(kanvas(128, 64, (x) => { x.fillStyle = '#e8e1cf'; x.fillRect(0, 0, 128, 64); for (let i = 0; i < 128; i++) { x.fillStyle = `rgba(92,74,48,${r() * 0.3})`; x.fillRect(i, 0, 1, 64); } }));
  const badan = mergeGeometries([new T.BoxGeometry(0.11, 1, 1).translate(-0.445, 0, 0), new T.BoxGeometry(0.11, 1, 1).translate(0.445, 0, 0), new T.BoxGeometry(0.8, 1, 0.05).translate(0, 0, 0.465)]);
  const isi = new T.BoxGeometry(0.74, 0.925, 0.86).translate(0, -0.012, 0.005);
  const bb = bahan({ roughness: 0.6, bumpMap: butir, bumpScale: 0.6 }), bk = bahan({ map: kertas, roughness: 0.95 }), bl = bahan({ map: lbl, roughness: 0.4 });
  bl.onBeforeCompile = (x) => { x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aF;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vMapUv*vec2(.25,.5)+aF;'); }; bl.customProgramCacheKey = () => 'labelFail';
  return (setFail = { badan, isi, bb, bk, bl, label: new T.PlaneGeometry(0.72, 0.52), cincin: new T.TorusGeometry(0.0135, 0.0036, 10, 24), lubang: new T.CircleGeometry(0.0125, 24), rivet: new T.SphereGeometry(0.0042, 10, 8), logam: bahan({ color: '#cfd3d6', roughness: 0.24, metalness: 1 }), gelap: bahan({ color: '#08090a', roughness: 1 }) });
}
/** Fail pada para. L: [{ p: pusat, r: [x, y, z], s: [tebal, tinggi, dalam], w: warna }]; tulang menghadap +z. */
export function jejaringFail(L, benih = 1) {
  const S = sediaFail(), g = new T.Group(), r = rawak(benih * 53 + 5), n = L.length, o = new T.Object3D(), m = new T.Matrix4(), aF = new Float32Array(n * 2), geoL = S.label.clone();
  const inst = (geo, mat, jum, bayang) => { const q = new T.InstancedMesh(geo, mat, jum); q.castShadow = bayang; q.receiveShadow = true; g.add(q); return q; };
  const B = inst(S.badan, S.bb, n, true), K = inst(S.isi, S.bk, n, false), Lb = inst(geoL, S.bl, n, false), C = inst(S.cincin, S.logam, n, false), H = inst(S.lubang, S.gelap, n, false), V = inst(S.rivet, S.logam, n * 2, false);
  L.forEach((f, i) => {
    o.position.set(...f.p); o.rotation.set(...(f.r || [0, 0, 0])); o.scale.set(1, 1, 1); o.updateMatrix(); const asas = o.matrix.clone(), [a, b, c] = f.s;
    const letak = (q, j, x, y, z, sx = 1, sy = 1, sz = 1) => q.setMatrixAt(j, m.copy(asas).multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(sx, sy, sz))));
    letak(B, i, 0, 0, 0, a, b, c); B.setColorAt(i, new T.Color(f.w)); letak(K, i, 0, 0, 0, a, b, c); letak(Lb, i, 0, b * 0.13, c * 0.4925 + 0.0016, a, b, 1);
    letak(C, i, 0, -b * 0.27, c * 0.4925 + 0.002); letak(H, i, 0, -b * 0.27, c * 0.4925 + 0.0012); for (const e of [0, 1]) letak(V, i * 2 + e, 0, -b * (0.38 + e * 0.055), c * 0.4925);
    const d = (r() * 8) | 0; aF[i * 2] = (d % 4) * 0.25; aF[i * 2 + 1] = 0.5 - Math.floor(d / 4) * 0.5;
  });
  geoL.setAttribute('aF', new T.InstancedBufferAttribute(aF, 2)); for (const q of g.children) { q.instanceMatrix.needsUpdate = true; q.computeBoundingSphere(); }
  return g;
}
