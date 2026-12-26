// Dunia 3D baharu Bilik e-RPH: dewan perancangan berfasad kaca dan empat bilik bidang.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tekstur, hdri, bahan, cahaya, kayu, jejaring, kotak, banyak, papan, pantulan, rawak, rata, matahari } from '/virtual-school/baharu/src/alat.js';
import { pokokPasu } from '/virtual-school/baharu/src/pasu.js';
import { unitHolo, skrinHolo, objekHolo, pancaran, projektor, tompok, debu, jam } from './holo.js';
import { parket, tepiDinding, silingHalus, kain as kainTenun, taman, masaTaman, cerahDaun } from './rupa.js';
import { TINGGI as H, LEBAR_PINTU as LP, TINGGI_PINTU as TP, LORONG, SOFA, BIDANG, BILIK, SUBJEK, KETUA, keDunia, kotakDunia } from './susun.js';
import { ikonLukis } from './ikon.js';

const PI = Math.PI, HURUF = '"Segoe UI", Roboto, sans-serif';
const NEON = { bahasa: '#ff9a5c', stem: '#6fb1ff', votek: '#5fe39a', kemanusiaan: '#c99bff' };
const IKON = { 'Bahasa Melayu': 'book', 'Bahasa Inggeris': 'bubble', 'Kesusasteraan Melayu Komunikatif': 'mic', Matematik: 'ruler', Sains: 'flask', Biologi: 'dna', Fizik: 'magnet', Kimia: 'atom', 'Matematik Tambahan': 'graph', RBT: 'wrench', SRT: 'pot', 'Sains Komputer': 'monitor', 'Asas Sains Komputer': 'chip', Perniagaan: 'case', Ekonomi: 'bars', Sejarah: 'scroll', Geografi: 'globe', 'Pendidikan Islam': 'mosque', 'Tasawwur Islam': 'compass', PSV: 'palette', PJPK: 'ball' };
const bulat = (w, h, d, m, x, y, z, r = 0.02) => jejaring(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z);
const silinder = (r1, r2, h, m, x, y, z, n = 28) => jejaring(new T.CylinderGeometry(r1, r2, h, n), m, x, y, z);
const kump = (induk, x, z, ry = 0, y = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; induk.add(g); return g; };
function kanvas(l, t, lukis) {
  const c = document.createElement('canvas'); c.width = l; c.height = t; lukis(c.getContext('2d'), l, t);
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return m;
}
function muat(x, s, maks, saiz, tebal = 700) { do { x.font = `${tebal} ${saiz}px ${HURUF}`; saiz -= 2; } while (x.measureText(s).width > maks && saiz > 12); return saiz + 2; }
function barisan(x, s, maks, saiz) {               // pecahkan nama panjang kepada paling banyak tiga baris
  x.font = `700 ${saiz}px ${HURUF}`; const o = []; let b = '';
  for (const p of s.split(' ')) { const u = b ? b + ' ' + p : p; if (b && x.measureText(u).width > maks) { o.push(b); b = p; } else b = u; } o.push(b); return o;
}

// ---------- Permukaan kaca hologram ----------
const kadSubjek = (nama, neon) => kanvas(864, 544, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#22344cf2'); g.addColorStop(1, '#0d1726f5');
  x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 34); x.fillStyle = g; x.fill(); x.save(); x.clip();
  const r = x.createRadialGradient(w * 0.5, h * 0.34, 20, w * 0.5, h * 0.34, w * 0.5); r.addColorStop(0, neon + '8c'); r.addColorStop(1, neon + '00'); x.fillStyle = r; x.fillRect(0, 0, w, h);
  x.fillStyle = neon; x.fillRect(0, h - 16, w, 10); x.restore();
  x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.34)'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 34); x.stroke();
  x.lineWidth = 9; ikonLukis(x, IKON[nama] || 'book', w / 2, h * 0.32, 88, neon);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const b = barisan(x, nama, w * 0.86, 84), z = Math.min(84, ...b.map((s) => muat(x, s, w * 0.86, b.length > 2 ? 64 : 84))); x.font = `700 ${z}px ${HURUF}`;
  b.forEach((s, i) => x.fillText(s, w / 2, h * 0.73 + (i - (b.length - 1) / 2) * z * 1.12));
});
const skrinBidang = (b, neon, nisbah) => kanvas(2048, Math.round(2048 / nisbah), (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1420'); g.addColorStop(1, '#101d2d'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = x.createRadialGradient(w * 0.78, h * 0.4, 30, w * 0.78, h * 0.4, w * 0.5); r.addColorStop(0, neon + '55'); r.addColorStop(1, neon + '00'); x.fillStyle = r; x.fillRect(0, 0, w, h);
  const T_ = { bahasa: 'Bidang Bahasa', stem: 'Bidang STEM', votek: 'Bidang Vokasional dan Teknologi', kemanusiaan: 'Bidang Kemanusiaan' }[b.id], N = { bahasa: 'book', stem: 'atom', votek: 'gear', kemanusiaan: 'globe' }[b.id], L = SUBJEK[b.id];
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = neon; x.fillRect(110, h * 0.2, 12, h * 0.2); x.fillStyle = '#fff'; muat(x, T_, w * 0.56, h * 0.13); x.fillText(T_, 160, h * 0.285);
  x.fillStyle = 'rgba(226,236,247,.78)'; x.font = `400 ${h * 0.06}px ${HURUF}`; x.fillText('SMK Bugaya II, Semporna', 160, h * 0.39);
  x.lineWidth = 9; ikonLukis(x, N, w * 0.82, h * 0.33, h * 0.18, neon);
  const n = L.length, k = (w - 220) / Math.max(n, 4); L.forEach((s, i) => {
    const cx = 110 + (i + 0.5) * k + (n < 4 ? 0 : 0), cy = h * 0.66; x.fillStyle = 'rgba(255,255,255,.055)'; x.beginPath(); x.roundRect(cx - k * 0.45, h * 0.52, k * 0.9, h * 0.37, 22); x.fill();
    x.lineWidth = 6; ikonLukis(x, IKON[s], cx, cy - h * 0.02, h * 0.066, neon); x.textAlign = 'center'; x.fillStyle = '#e9f1fa';
    const q = barisan(x, s, k * 0.8, h * 0.042), z = Math.min(...q.map((v) => muat(x, v, k * 0.8, h * 0.042, 600))); x.font = `600 ${z}px ${HURUF}`; q.forEach((v, j) => x.fillText(v, cx, h * 0.795 + j * z * 1.15));
  });
});
const pintuKaca = (b, neon) => kanvas(512, 1360, (x, w, h) => {          // kaca beku dengan garis halus dan ikon bidang di tengah
  x.fillStyle = '#c7d3da'; x.fillRect(0, 0, w, h); const r = rawak(b.id.length * 31 + 5);
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.10})`; x.fillRect(r() * w, r() * h, 2, 2); }
  for (let i = 0; i < 26; i++) { const y = h * 0.3 + i * h * 0.4 / 26; x.fillStyle = `rgba(255,255,255,${0.42 * Math.sin(PI * i / 25)})`; x.fillRect(0, y, w, 9); }
  const gb = x.createLinearGradient(0, h, 0, h * 0.5); gb.addColorStop(0, neon + '66'); gb.addColorStop(1, neon + '00'); x.fillStyle = gb; x.fillRect(0, 0, w, h); x.fillStyle = neon; x.globalAlpha = 0.85; x.fillRect(0, h * 0.72, w, 5); x.fillRect(0, h * 0.285, w, 5);
});
const kilat = () => kanvas(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); for (const [p, a] of [[0, 0], [0.45, 0], [0.5, 0.35], [0.55, 0], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const bayangLembut = () => kanvas(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(0.6, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });

/** Cantum jejaring statik yang berkongsi bahan supaya setiap bilik dilukis dengan panggilan yang jauh lebih sedikit. */
function cantum(akar, kecuali) {
  akar.updateWorldMatrix(true, true); const balik = akar.matrixWorld.clone().invert(), K = new Map();
  (function jalan(o) { if (kecuali.has(o)) return; if (o.isMesh && !o.isInstancedMesh && !o.isReflector && o.visible && !Array.isArray(o.material) && !o.children.length) { const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join(); if (!K.has(k)) K.set(k, []); K.get(k).push(o); } o.children.forEach(jalan); })(akar);
  for (const L of K.values()) {
    if (L.length < 2) continue; const geo = L.map((o) => { let q = o.geometry.clone(); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n) && !(n === 'color' && o.material.vertexColors)) q.deleteAttribute(n); if (q.index) q = q.toNonIndexed(); q.clearGroups(); return q.applyMatrix4(balik.clone().multiply(o.matrixWorld)); }), m = mergeGeometries(geo); if (!m) continue;
    const j = new T.Mesh(m, L[0].material); Object.assign(j, { castShadow: L[0].castShadow, receiveShadow: L[0].receiveShadow, renderOrder: L[0].renderOrder }); L.forEach((o) => { o.removeFromParent(); o.geometry.dispose(); }); akar.add(j);
  }
}

export async function bina(s) {
  const env = await hdri('lobby'), luar = await hdri('park');
  s.environment = env; s.environmentIntensity = 0.36; s.background = luar; s.backgroundIntensity = 1.15; s.backgroundBlurriness = 0.05;
  const [oakBilah, oakPanel, oakLantai, cengal, cengalLantai, ter, terCerah, kon, konN, ukir, bumi] = await Promise.all([
    kayu('oak', [0.12, 1.4], { roughness: 0.6 }), kayu('oak', [1, 1], { roughness: 0.55 }), parket('oak', { lebar: 8, dalam: 8, warna: '#f1dcc0', kasar: 0.4 }), kayu('cengal', [1, 1], { roughness: 0.5 }), parket('cengal', { corak: 'papan', lebar: 10, dalam: 6.5, warna: '#ffe9d6', kasar: 0.36, benih: 9 }),
    tekstur('teraso.webp', { ulang: [8, 6.7] }), tekstur('teraso.webp', { ulang: [5.6, 4.1] }), tekstur('konkrit.webp', { ulang: [3, 2.2] }), tekstur('konkrit-n.webp', { ulang: [3, 2.2], warna: false }), tekstur('ukiran.webp', { ulang: [1, 1] }), tekstur('bumi.webp')]);
  const M = {
    cat: bahan({ color: '#ece8e1', roughness: 0.94 }), siling: bahan({ color: '#f4f2ee', roughness: 1, emissive: '#fff8ee', emissiveIntensity: 0.14 }), gelap: bahan({ color: '#23272c', roughness: 0.42, metalness: 0.65 }), keluli: bahan({ color: '#b9bec3', roughness: 0.28, metalness: 0.9 }),
    loyang: bahan({ color: '#b98f4e', roughness: 0.3, metalness: 0.9 }), putih: bahan({ color: '#f3f2ef', roughness: 0.4 }), arang: bahan({ color: '#2d3238', roughness: 0.8 }), kaca: bahan({ color: '#dbe9ee', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.14, depthWrite: false }),
    panel: cahaya('#fff3e0', 1.9), cove: cahaya('#ffdcae', 2.1), skirting: bahan({ color: '#3a3f45', roughness: 0.5, metalness: 0.4 }), bayang: new T.MeshBasicMaterial({ map: bayangLembut(), transparent: true, depthWrite: false }),
  };
  const sapuan = kilat(); sapuan.wrapT = T.RepeatWrapping; 
  const G = {}, lantai = {}, dinding = {}, semuaDinding = [], pintu = [], hologram = [], ketua = {}, sofa = [], halang = {}, gerak = [], bergerakSendiri = [], hologramLain = [];
  for (const b of Object.values(BILIK)) { G[b.id] = kump(s, b.x, b.z, b.ry); dinding[b.id] = []; halang[b.id] = b.id === 'tamu' ? [...SOFA] : []; }
  const bayang = (g, x, z, w, d, ry = 0) => { const j = rata(jejaring(new T.PlaneGeometry(w, d), M.bayang, x, 0.007, z, false)); j.rotation.z = ry; j.renderOrder = 1; g.add(j); };

  // ---------- Dinding, siling dan lantai ----------
  const potong = (a, b, buka) => { const o = []; let m = a; for (const c of [...buka].sort((p, q) => p - q)) { o.push([m, c - LP / 2 - 0.035]); m = c + LP / 2 + 0.035; } o.push([m, b]); return o.filter(([p, q]) => q - p > 0.01); };
  function tembok(id, arah, a, b, tetap, buka, m, dalam) {        // arah 'x' atau 'z'; dalam: sisi yang menghadap bilik (untuk skirting)
    const g = G[id], tambah = (p, q, h, y) => { const j = arah === 'x' ? kotak(q - p, h, 0.2, m, (p + q) / 2, y, tetap) : kotak(0.2, h, q - p, m, tetap, y, (p + q) / 2); g.add(j); dinding[id].push(j); semuaDinding.push(j); };
    for (const [p, q] of potong(a, b, buka)) {
      tambah(p, q, H, H / 2); const e = tetap + dalam * 0.108;
      tepiDinding(g, arah, p, q, tetap + dalam * 0.1, dalam, H, { simbah: m !== M.arang });
      g.add(arah === 'x' ? kotak(q - p, 0.09, 0.016, M.skirting, (p + q) / 2, 0.045, e, false) : kotak(0.016, 0.09, q - p, M.skirting, e, 0.045, (p + q) / 2, false));
    }
    for (const c of buka) tambah(c - LP / 2 - 0.035, c + LP / 2 + 0.035, H - TP - 0.04, (H + TP + 0.04) / 2);          // bukaan lebih lebar daripada bingkai supaya permukaan tidak bertindih (kelipan)
  }
  function lantaiBilik(b, m) { const j = rata(jejaring(new T.PlaneGeometry(b.w, b.d), m)); G[b.id].add(j); lantai[b.id] = j; }
  function silingBilik(b, lampuX, lampuZ, pjg = 1.5) {
    const g = G[b.id], j = jejaring(new T.PlaneGeometry(b.w, b.d), M.siling, 0, H, 0, false); j.rotation.x = PI / 2; g.add(j); const atap = kotak(b.w + 0.4, 0.12, b.d + 0.4, M.arang, 0, H + 0.08, 0); atap.receiveShadow = false; g.add(atap);
    const l = []; for (const x of lampuX) for (const z of lampuZ) l.push({ p: [x, H - 0.012, z] });
    g.add(banyak(new T.BoxGeometry(pjg, 0.02, 0.09), M.panel, l, false), banyak(new T.BoxGeometry(pjg + 0.05, 0.03, 0.14), M.gelap, l.map((q) => ({ p: [q.p[0], H - 0.006, q.p[2]] })), false));
    silingHalus(g, 0, 0, b.w, b.d, H, { gelap: M.keluli });
    // Alur cahaya keliling siling
    for (const e of [-1, 1]) g.add(kotak(b.w - 0.3, 0.012, 0.03, M.cove, 0, H - 0.1, e * (b.d / 2 - 0.1), false), kotak(0.03, 0.012, b.d - 0.3, M.cove, e * (b.w / 2 - 0.1), H - 0.1, 0, false), kotak(b.w, 0.1, 0.09, M.cat, 0, H - 0.055, e * (b.d / 2 - 0.05), false), kotak(0.09, 0.1, b.d, M.cat, e * (b.w / 2 - 0.05), H - 0.055, 0, false));
  }

  // ---------- Pintu gelangsar kaca ----------
  function pintuGelangsar(g, d, { keluar = false } = {}) {
    const q = kump(g, d.x, d.z, d.ry), w = keluar ? '#7fe0a8' : NEON[d.id];
    q.add(kotak(0.11, TP + 0.08, 0.34, M.gelap, -LP / 2 - 0.055, TP / 2 + 0.04, 0.06), kotak(0.11, TP + 0.08, 0.34, M.gelap, LP / 2 + 0.055, TP / 2 + 0.04, 0.06), kotak(LP + 0.22, 0.13, 0.34, M.gelap, 0, TP + 0.065, 0.06));
    q.add(kotak(0.018, TP, 0.02, cahaya(w, 1.7), -LP / 2 - 0.055, TP / 2, 0.235, false), kotak(0.018, TP, 0.02, cahaya(w, 1.7), LP / 2 + 0.055, TP / 2, 0.235, false), kotak(LP, 0.016, 0.3, M.keluli, 0, 0.008, 0.06, false));
    const kacaBeku = bahan({ map: pintuKaca(d, w), roughness: 0.2, metalness: 0.05, transparent: true, opacity: 0.93, emissive: new T.Color(w), emissiveIntensity: 0.05 });
    const daun = [-1, 1].map((c) => {
      const u = kump(q, c * LP / 4, -0.1), l = LP / 2 - 0.01; u.add(kotak(l - 0.05, TP - 0.06, 0.022, kacaBeku, 0, TP / 2, 0));
      u.add(kotak(l, 0.05, 0.045, M.gelap, 0, TP - 0.03, 0), kotak(l, 0.07, 0.045, M.gelap, 0, 0.045, 0), kotak(0.035, TP - 0.04, 0.045, M.gelap, -l / 2 + 0.017, TP / 2, 0), kotak(0.035, TP - 0.04, 0.045, M.gelap, l / 2 - 0.017, TP / 2, 0));
      for (const e of [-1, 1]) u.add(silinder(0.013, 0.013, 0.7, M.keluli, -c * (l / 2 - 0.1), 1.12, e * 0.045, 12)); return u;
    });
    const k = KETUA.find((e) => e.bilik === d.id), lat = kump(q, 0, 0.13, 0, 2.93);
    lat.add(bulat(keluar ? 1.6 : 2.05, 0.46, 0.05, M.gelap, 0, 0, 0, 0.02), kotak(keluar ? 1.6 : 2.05, 0.014, 0.012, cahaya(w, 2), 0, -0.236, 0.02, false));
    const tl = papan(keluar ? [['Keluar', 150, 0.36], ['Ke Ruang Tamu', 76, 0.76, 500]] : [['Bilik ' + d.nama, 140, 0.36], ['Ketua Bidang: ' + k.nama, 76, 0.76, 500]], keluar ? 1.5 : 1.95, 0.4); tl.position.z = 0.028; lat.add(tl);
    return { ...d, daun, buka: 0, LP };
  }

  // ---------- Perabot ----------
  function rakBuku(g, x, z, ry, l, b, kayuRak = oakPanel, t = 2.2) {
    const q = kump(g, x, z, ry), dalam = 0.34, r = rawak(b * 97), rak = [0.08, 0.5, 0.92, 1.34, 1.76].filter((y) => y < t - 0.3), buku = [], w = ['#2f3e52', '#7a2e2a', '#c9b48c', '#3f5a48', '#8a6a3a', '#d8d2c4', '#4b4a5e', '#a4532f', '#28323a', '#6d7f86'];
    q.add(kotak(0.03, t, dalam, kayuRak, -l / 2, t / 2, 0), kotak(0.03, t, dalam, kayuRak, l / 2, t / 2, 0), kotak(l, 0.03, dalam, kayuRak, 0, t, 0), kotak(l, 0.08, dalam, M.gelap, 0, 0.04, 0), kotak(l, t, 0.012, kayuRak, 0, t / 2, -dalam / 2 + 0.006));
    for (const y of rak) {
      q.add(kotak(l - 0.03, 0.026, dalam - 0.02, kayuRak, 0, y, 0), kotak(l - 0.05, 0.008, 0.012, M.cove, 0, y + 0.395, dalam / 2 - 0.05, false));
      for (let u = -l / 2 + 0.05; u < l / 2 - 0.07;) { if (r() < 0.1) { u += 0.1 + r() * 0.16; continue; } const tb = 0.022 + r() * 0.03, tg = 0.2 + r() * 0.12, dl = 0.17 + r() * 0.07, cd = r() < 0.07 ? 0.14 : 0; buku.push({ p: [u + tb / 2, y + 0.013 + tg / 2, dalam / 2 - 0.05 - dl / 2], r: [0, 0, cd], s: [tb, tg, dl], w: w[(r() * w.length) | 0] }); u += tb + 0.002 + cd * 0.2; }
    }
    q.add(banyak(new T.BoxGeometry(1, 1, 1), bahan({ roughness: 0.78 }), buku)); bayang(g, x, z, l + 0.5, 0.9, ry); return q;
  }
  function kerusiPejabat(g, x, z, ry, kain) {
    const q = kump(g, x, z, ry); q.add(bulat(0.48, 0.07, 0.46, kain, 0, 0.383, 0.02, 0.035)); const s_ = bulat(0.46, 0.56, 0.055, kain, 0, 0.75, -0.225, 0.027); s_.rotation.x = -0.09; q.add(s_, silinder(0.025, 0.025, 0.3, M.keluli, 0, 0.21, 0, 14), kotak(0.05, 0.3, 0.03, M.gelap, 0, 0.49, -0.235));
    for (let i = 0; i < 5; i++) { const a = i * PI * 0.4, k = kotak(0.29, 0.024, 0.04, M.gelap, Math.sin(a + PI / 2) * 0.14, 0.085, Math.cos(a + PI / 2) * 0.14); k.rotation.y = a; q.add(k, jejaring(new T.SphereGeometry(0.03, 12, 8), M.gelap, Math.sin(a + PI / 2) * 0.28, 0.03, Math.cos(a + PI / 2) * 0.28)); }
    for (const e of [-1, 1]) q.add(bulat(0.045, 0.03, 0.26, M.gelap, e * 0.275, 0.6, 0.02, 0.014), kotak(0.025, 0.24, 0.03, M.gelap, e * 0.275, 0.48, -0.05)); bayang(g, x, z, 0.95, 0.95);
  }
  function mejaKetua(id, d, kain) {
    const b = BILIK[id], g = G[id], { x, z, r } = d.meja, P = (a, c) => ({ x: x + a * Math.cos(r) + c * Math.sin(r), z: z - a * Math.sin(r) + c * Math.cos(r) }), q = kump(g, x, z, r), neon = NEON[id];
    q.add(bulat(1.5, 0.045, 0.74, id === 'kemanusiaan' ? cengal : oakPanel, 0, 0.74, 0, 0.016), kotak(0.05, 0.72, 0.62, M.gelap, -0.68, 0.36, 0), kotak(0.05, 0.72, 0.62, M.gelap, 0.68, 0.36, 0), kotak(1.31, 0.46, 0.022, M.gelap, 0, 0.45, 0.27), kotak(1.31, 0.012, 0.012, cahaya(neon, 1.8), 0, 0.7, 0.285, false));
    // Komputer riba menghadap ketua bidang, cawan, kertas dan plat nama
    const tulis = d.kerja === 'tulis', kr = kump(q, tulis ? 0.36 : 0, tulis ? -0.02 : -0.17, PI + (tulis ? -0.35 : 0), 0.7635); kr.add(bulat(0.34, 0.014, 0.23, M.keluli, 0, 0.007, 0, 0.006)); const lk = kump(kr, 0, -0.115, 0, 0.014); lk.rotation.x = -0.32; lk.add(bulat(0.34, 0.22, 0.009, M.keluli, 0, 0.11, 0, 0.004)); const sk = jejaring(new T.PlaneGeometry(0.32, 0.2), cahaya('#cfe4f5', 0.9), 0, 0.11, 0.006, false); lk.add(sk);
    q.add(silinder(0.036, 0.03, 0.09, M.putih, 0.52, 0.808, 0.05), bulat(0.21, 0.01, 0.297, bahan({ color: neon, roughness: 0.7 }), -0.42, 0.768, -0.03, 0.002), bulat(0.21, 0.006, 0.297, M.putih, tulis ? -0.02 : -0.42, tulis ? 0.767 : 0.777, tulis ? -0.19 : -0.03, 0.002));
    const pl = kump(q, 0, 0.27, 0, 0.763), pn = bulat(0.42, 0.1, 0.03, M.gelap, 0, 0.055, 0, 0.008), tn = papan([[d.nama, 150, 0.36], [d.peranan, 84, 0.76, 500]], 0.4, 0.095); tn.position.set(0, 0.055, 0.0165); pl.add(pn, tn); pl.rotation.x = -0.12;
    const kc = P(0, d.kerja === 'tulis' ? -0.62 : -0.72); kerusiPejabat(g, kc.x, kc.z, r, kain); bayang(g, x, z, 2, 1.25, r);
    const s4 = [P(-0.8, -1.1), P(0.8, -1.1), P(-0.8, 0.4), P(0.8, 0.4)]; halang[id].push({ x1: Math.min(...s4.map((v) => v.x)), x2: Math.max(...s4.map((v) => v.x)), z1: Math.min(...s4.map((v) => v.z)), z2: Math.max(...s4.map((v) => v.z)) });
    const D = (v) => keDunia(b, v.x, v.z); ketua[d.id] = { duduk: D(P(0, tulis ? -0.6 : -0.7)), meja: { jenis: d.kerja, y: tulis ? 0.771 : 0.778, ...D(P(tulis ? -0.02 : 0, tulis ? -0.19 : -0.22)) }, berdiri: D(P(0, -0.5)), depan: D(P(0, 1.05)), yaw: b.ry + r, yawDepan: b.ry + r + PI };
  }
  function pasu(g, x, z, k = 1, b = 7, w = '#d8d2c6') { const p = cerahDaun(pokokPasu(b, k, w)); p.position.set(x, 0, z); g.add(p); bayang(g, x, z, 1.1 * k, 1.1 * k); }
  function bingkaiGambar(g, x, y, z, ry, l, t, peta) { const q = kump(g, x, z, ry, y); q.add(bulat(l + 0.08, t + 0.08, 0.035, M.gelap, 0, 0, 0.018, 0.008), jejaring(new T.PlaneGeometry(l, t), bahan({ map: peta, roughness: 0.75 }), 0, 0, 0.037, false)); return q; }
  function radas(g, x, y, z, r, t, w) {      // silinder kaca berisi cecair
    g.add(jejaring(new T.LatheGeometry([[0, 0], [r, 0], [r, t], [r * 1.07, t], [r * 1.02, t * 0.985], [r * 0.94, t * 0.97], [r * 0.94, 0.008], [0, 0.008]].map((p) => new T.Vector2(...p)), 28), bahan({ color: '#e8f4f8', roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false }), x, y, z, false), silinder(r * 0.92, r * 0.92, t * 0.55, bahan({ color: w, roughness: 0.12, transparent: true, opacity: 0.82 }), x, y + t * 0.29, z)); }

  /** Hologram besar dari projektor siling; berada di atas kepala supaya laluan kekal bebas. */
  function hologramSiling(g, x, z, objek, neon) {
    const q = kump(g, x, z, 0, 2.36), o = objekHolo(objek, neon, 0.72, { benih: 4, kuat: 1.7 }), pr = pancaran(neon, 0.95, H - 0.1 - 2.36, -0.42, { d: 0.95, mula: 0.09, benih: 4, kuat: 1.8 }), db = debu(neon, 1, 1.1, 1, 60, 5), c = [0.5, 0.58].map((R, i) => { const j = new T.Mesh(new T.TorusGeometry(R, 0.0035, 5, 80, PI * (i ? 1.2 : 1.7)).rotateX(PI / 2), new T.MeshBasicMaterial({ color: new T.Color(neon).multiplyScalar(1.3), transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false })); j.position.y = -0.34; q.add(j); return j; });
    q.add(o, pr, db); hologramLain.push(q); const pj = projektor(neon, M.gelap, 0.16); pj.position.set(x, H - 0.012, z); pj.rotation.x = PI; g.add(pj); const tp = tompok(neon, 2.2, 2.2, 0.16); tp.position.set(x, 0.022, z); g.add(tp); gerak.push((e) => { if (!g.visible) return; o.rotation.y = e * 0.4; o.position.y = Math.sin(e * 0.9) * 0.02; c[0].rotation.y = e * 0.5; c[1].rotation.y = -e * 0.35; });
  }

  // ---------- Dewan ----------
  const luarG = new T.Group(); let fasad = null;
  { const b = BILIK.tamu, g = G.tamu;
    lantaiBilik(b, bahan({ map: ter, roughness: 0.36 }));
    tembok('tamu', 'x', -6.2, 6.2, -5.1, [-4.2, 4.2], M.cat, 1);
    // Dinding sisi dengan pintu bidang; bahagian yang menghadap taman menjadi kaca
    for (const e of [-1, 1]) {
      const kacaZ = e < 0 ? [-4.6, -1.6] : [2.2, 4.8], penuh = e < 0 ? [[-1.6, 5]] : [[-5, 2.2]];
      for (const [p, q] of penuh) tembok('tamu', 'z', p, q, e * 6.1, [0], M.cat, -e);
      const [k0, k1] = kacaZ; if (e < 0) tembok('tamu', 'z', -5, -4.6, -6.1, [], M.cat, 1); else tembok('tamu', 'z', 4.8, 5, 6.1, [], M.cat, -1);
      const kc = kotak(0.03, H - 0.3, k1 - k0, M.kaca, e * 6.1, H / 2, (k0 + k1) / 2, false); g.add(kc); dinding.tamu.push(kc); semuaDinding.push(kc); g.add(kotak(0.2, 0.15, k1 - k0, M.gelap, e * 6.1, 0.075, (k0 + k1) / 2), kotak(0.2, 0.15, k1 - k0, M.gelap, e * 6.1, H - 0.075, (k0 + k1) / 2));
      const n = 3; for (let i = 0; i <= n; i++) g.add(kotak(0.12, H, 0.06, M.gelap, e * 6.1, H / 2, k0 + (k1 - k0) * i / n));
    }
    silingBilik(b, [-3.4, 0, 3.4], [-2.4, 1.2], 1.9);
    // Fasad kaca hadapan dengan bukaan keluar di tengah
    for (const e of [-1, 1]) { const kc = kotak(4.9, H - 0.3, 0.03, M.kaca, e * 3.55, H / 2, 5.05, false); g.add(kc, kotak(4.9, 0.14, 0.16, M.gelap, e * 3.55, 0.07, 5.05)); for (const x of [1.05, 2.3, 3.55, 4.8, 6.05]) g.add(kotak(0.07, H, 0.14, M.gelap, e * x, H / 2, 5.05)); }
    g.add(kotak(12.3, 0.3, 0.2, M.gelap, 0, H - 0.15, 5.05), kotak(2.0, 0.014, 0.03, cahaya('#7fe0a8', 1.5), 0, 2.63, 4.94, false), kotak(2.1, 0.08, 0.14, M.gelap, 0, 2.68, 5.05));
    fasad = kotak(12.4, H, 0.05, M.kaca, 0, H / 2, 4.98, false); fasad.visible = false; fasad.updateMatrixWorld(); g.add(fasad);        // penghalang kamera sahaja
    const kel = papan([['Keluar', 150, 0.36], ['Ke Virtual School', 78, 0.77, 500]], 1.5, 0.38); kel.position.set(0, 2.92, 4.9); kel.rotation.y = PI; g.add(kel, kotak(1.7, 0.44, 0.03, M.gelap, 0, 2.92, 4.925));
    // Dinding utara: bilah oak dengan nama bilik bercahaya di belakang
    const bl = []; for (let x = -2.95; x <= 2.96; x += 0.105) bl.push({ p: [x, H / 2, -4.955] }); g.add(kotak(6.1, H, 0.03, M.arang, 0, H / 2, -4.99), banyak(new T.BoxGeometry(0.05, H, 0.06), oakBilah, bl));
    const nm = kump(g, 0, -4.86, 0, 2.28); nm.add(bulat(3.5, 0.98, 0.05, M.gelap, 0, 0, 0, 0.02)); const tn = papan([['Bilik e-RPH', 190, 0.37], ['SMK Bugaya II, Semporna', 84, 0.78, 500]], 3.3, 0.92); tn.position.z = 0.03; nm.add(tn, kotak(3.56, 1.04, 0.012, M.cove, 0, 0, -0.03, false));
    // Almari pameran rendah
    const al = kump(g, 0, -4.68); al.add(bulat(2.5, 0.05, 0.42, oakPanel, 0, 0.8, 0, 0.012), kotak(2.44, 0.6, 0.38, M.putih, 0, 0.47, 0), kotak(2.36, 0.14, 0.32, M.gelap, 0, 0.09, 0)); for (const x of [-0.61, 0, 0.61]) al.add(kotak(0.006, 0.58, 0.004, M.gelap, x, 0.47, 0.192, false));
    al.add(silinder(0.07, 0.045, 0.16, M.loyang, 0.02, 0.905, 0), silinder(0.018, 0.018, 0.08, M.loyang, 0.02, 1.02, 0), jejaring(new T.LatheGeometry([[0, 0], [0.05, 0.01], [0.1, 0.1], [0.115, 0.18], [0.105, 0.18], [0.09, 0.1], [0, 0.03]].map((p) => new T.Vector2(...p)), 32), M.loyang, 0.02, 1.05, 0)); const r = rawak(4);
    for (let i = 0; i < 5; i++) { const k = bulat(0.3 - i * 0.012, 0.035, 0.21, bahan({ color: ['#31465c', '#8a3b2a', '#d9d0bd', '#41594a', '#6a5a7a'][i], roughness: 0.7 }), 0.8, 0.843 + i * 0.036, 0, 0.004); k.rotation.y = (r() - 0.5) * 0.3; al.add(k); }
    al.add(jejaring(new T.LatheGeometry([[0, 0], [0.07, 0], [0.1, 0.08], [0.09, 0.2], [0.045, 0.28], [0.055, 0.33], [0.045, 0.33], [0.035, 0.28], [0, 0.03]].map((p) => new T.Vector2(...p)), 36), bahan({ color: '#3b5563', roughness: 0.25 }), -0.85, 0.825, 0)); bayang(g, 0, -4.6, 3.2, 1);
    // Permaidani dan sofa
    const kr = kanvas(1024, 700, (x, w, h) => { x.fillStyle = '#6d7a7c'; x.fillRect(0, 0, w, h); const q = rawak(3); for (let i = 0; i < 42000; i++) { x.fillStyle = `rgba(${q() < 0.5 ? '255,255,255' : '20,28,32'},${q() * 0.09})`; x.fillRect(q() * w, q() * h, 3, 1.5); } x.strokeStyle = '#d6cdbb'; x.lineWidth = 9; x.strokeRect(34, 34, w - 68, h - 68); x.lineWidth = 3; x.strokeRect(54, 54, w - 108, h - 108); });
    g.add(bulat(5.2, 0.016, 3.5, bahan({ map: kr, roughness: 1 }), 0, 0.008, -0.6, 0.006));
    const kain = kainTenun('#44606a'), kain2 = kainTenun('#c98a4b');
    for (const l of SOFA) {
      const x = (l.x1 + l.x2) / 2, q = kump(g, x, 2.5, PI); q.add(bulat(1.72, 0.18, 0.82, kain, 0, 0.23, 0, 0.05), bulat(1.72, 0.5, 0.2, kain, 0, 0.55, -0.33, 0.08)); for (const e of [-1, 1]) q.add(bulat(0.17, 0.42, 0.84, kain, e * 0.82, 0.36, 0, 0.07), bulat(0.7, 0.15, 0.62, kain, e * 0.36, 0.343, 0.08, 0.05), kotak(0.03, 0.14, 0.7, M.gelap, e * 0.72, 0.07, 0)); const bn = bulat(0.38, 0.36, 0.13, kain2, 0.52, 0.62, -0.15, 0.06); bn.rotation.set(-0.2, 0, 0.12); q.add(bn); bayang(g, x, 2.5, 2.5, 1.6);
      for (const p of [-0.38, 0.38]) sofa.push({ x: x + p, z: 2.42, yaw: PI, keluar: { x: x + p, z: 1.45 } });
    }
    for (const e of [-1, 1]) { const q = kump(g, e * 4.45, 2.5); q.add(silinder(0.25, 0.25, 0.028, oakPanel, 0, 0.54, 0, 40), silinder(0.018, 0.018, 0.52, M.gelap, 0, 0.27, 0), silinder(0.17, 0.17, 0.014, M.gelap, 0, 0.007, 0, 36), silinder(0.05, 0.06, 0.02, M.loyang, 0, 0.565, 0), silinder(0.008, 0.008, 0.26, M.loyang, 0, 0.69, 0, 10), jejaring(new T.CylinderGeometry(0.095, 0.15, 0.19, 36, 1, true), new T.MeshStandardMaterial({ color: '#f5e7cf', emissive: '#ffca86', emissiveIntensity: 1.1, side: T.DoubleSide, roughness: 1 }), 0, 0.9, 0, false)); bayang(g, e * 4.45, 2.5, 0.9, 0.9); halang.tamu.push({ x1: e * 4.45 - 0.28, x2: e * 4.45 + 0.28, z1: 2.22, z2: 2.78 }); }
    pasu(g, -5.45, -4.45, 1.05, 11); pasu(g, 5.45, -4.45, 1.05, 23); pasu(g, -5.4, 4.4, 1.15, 5, '#3d4348'); pasu(g, 5.4, 4.4, 1.15, 17, '#3d4348');
    // Taman di luar kaca
    luarG.add(rata(jejaring(new T.PlaneGeometry(14, 9), bahan({ map: terCerah, color: '#d6d2ca', roughness: 0.8 }), 0, -0.03, 9.6))); const sm = [], n = 26; for (let i = 0; i < 12; i++) sm.push([-8.3 - (i % 2) * 0.5, -5 + i * 0.36, 0.95], [8.6 + (i % 2) * 0.5, 1.9 + i * 0.36, 0.95]); for (const e of [-1, 1]) for (let i = 0; i < 9; i++) sm.push([e * (7.8 + (i % 2) * 0.3), 5.8 + i * 0.95, 1.1]); for (let i = 0; i < 20; i++) sm.push([-11 + i * 1.15, 15.6 + (i % 3) * 0.4, 1.35]);
    await taman(luarG, { pokok: [[-10.8, -3.4, 0.8], [-10.4, 1.2, 0.9], [11.6, 4.8, 0.85], [-9.8, 9.5], [9.9, 10.5], [-5.2, 17.6, 1.15], [1.2, 19.5, 1.2], [6.4, 17.8, 1.1], [-12, 14.5, 1.1], [13.2, 15.2, 1.15], [-1.8, 24, 1.3], [8, 25, 1.35], [-9, 23, 1.3]], semak: sm, rumputDi: [[-7.4, -3.1, 1.6, 3.6], [7.4, 3.5, 1.8, 3.2], [-8.6, 9.6, 2.4, 8], [8.6, 9.6, 2.4, 8]], ringan: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) }); s.add(luarG);
    hologramSiling(g, 0, -0.6, 'book', '#8fd0ff');
    for (const d of BIDANG) pintu.push({ ...pintuGelangsar(g, d), di: 'tamu', ke: d.id });
  }

  // ---------- Lorong pintu ----------
  for (const d of BIDANG) { const q = kump(s, d.x - Math.sin(d.ry) * LORONG / 2, d.z - Math.cos(d.ry) * LORONG / 2, d.ry); for (const e of [-1, 1]) q.add(kotak(0.03, TP, LORONG + 0.1, M.gelap, e * (LP / 2 - 0.005), TP / 2, 0)); q.add(kotak(LP, 0.03, LORONG + 0.1, M.gelap, 0, TP - 0.012, 0), kotak(LP, 0.012, LORONG + 0.1, M.gelap, 0, 0.002, 0)); }

  // ---------- Hiasan khusus setiap bidang ----------
  const haloPeta = kanvas(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.5, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const meja = (g, x, z, muka, l = 2.6, d = 0.74, t = 0.9) => { const q = kump(g, x, z, -PI / 2); q.add(bulat(l + 0.06, 0.045, d + 0.05, muka, 0, t, 0, 0.012)); bayang(g, x, z, l + 0.6, d + 0.6, -PI / 2); halang[g.userData.id].push({ x1: x - 0.4, x2: x + 0.4, z1: -1.6, z2: 1 }); return q; };
  for (const id in G) G[id].userData.id = id;
  const hias = {
    bahasa(g, w2, d2) {
      for (const e of [-1, 1]) rakBuku(g, e * 3.22, -d2 + 0.18, 0, 1.36, 31 + e);
      // Panel akustik felt dan petikan pantun ringkas bidang
      const f = ['#b9714d', '#d9b48a', '#8f4f36', '#e6d6bd'], r = rawak(6), k = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) k.push({ p: [w2 - 0.03, 0.95 + j * 0.44, -2.55 + i * 0.44], w: f[(r() * 4) | 0], s: [1, 1, 1] }); g.add(banyak(new RoundedBoxGeometry(0.05, 0.42, 0.42, 2, 0.015), bahan({ roughness: 1 }), k));
      const q = kump(g, w2 - 0.55, -1.45, -PI / 2); q.add(bulat(1.5, 0.12, 0.56, bahan({ color: '#d7bf9d', roughness: 0.96 }), 0, 0.4, 0, 0.05), kotak(1.4, 0.3, 0.46, oakPanel, 0, 0.17, 0)); bayang(g, w2 - 0.55, -1.45, 2, 1, -PI / 2); halang.bahasa.push({ x1: w2 - 0.88, x2: w2, z1: -2.25, z2: -0.65 });
      pasu(g, -w2 + 0.45, 2.85, 0.85, 3);
    },
    stem(g, w2, d2) {
      const q = meja(g, 4.1, -0.3, bahan({ color: '#20262c', roughness: 0.28 })); q.add(kotak(2.56, 0.8, 0.66, M.putih, 0, 0.46, 0), kotak(2.5, 0.08, 0.56, M.gelap, 0, 0.04, 0)); for (const x of [-0.85, 0, 0.85]) q.add(kotak(0.22, 0.012, 0.02, M.keluli, x, 0.76, 0.34, false), kotak(0.005, 0.74, 0.004, M.gelap, x + 0.425, 0.47, 0.332, false));
      radas(q, -1, 0.925, 0.05, 0.055, 0.2, '#2f9e78'); radas(q, -0.84, 0.925, -0.12, 0.04, 0.27, '#3a78c9'); radas(q, -0.66, 0.925, 0.08, 0.07, 0.14, '#c9584c'); radas(q, 1.02, 0.925, 0, 0.05, 0.22, '#d9a63a');
      const mk = kump(q, 0.35, 0.02, 0.4, 0.925); mk.add(bulat(0.17, 0.03, 0.22, M.gelap, 0, 0.015, 0, 0.01), bulat(0.045, 0.26, 0.05, M.putih, 0, 0.15, -0.075, 0.015), bulat(0.13, 0.014, 0.12, M.gelap, 0, 0.12, 0.02, 0.004)); const tb = silinder(0.022, 0.026, 0.2, M.putih, 0, 0.29, -0.005, 20); tb.rotation.x = -0.5; mk.add(tb, silinder(0.012, 0.016, 0.07, M.keluli, 0, 0.17, 0.02, 16));
      // Model molekul besar pada kaki
      const ml = kump(q, -0.2, 0, 0, 0.925); ml.add(silinder(0.06, 0.07, 0.02, M.gelap, 0, 0.01, 0), silinder(0.006, 0.006, 0.22, M.keluli, 0, 0.12, 0, 8)); const at = [[0, 0.29, 0, 0.055, '#2a2f36'], [0.11, 0.35, 0.03, 0.036, '#e9ecef'], [-0.1, 0.36, 0.04, 0.036, '#e9ecef'], [0.02, 0.24, 0.12, 0.036, '#e9ecef'], [-0.02, 0.33, -0.12, 0.045, '#c4473c']]; for (const [x, y, z, r, w] of at) ml.add(jejaring(new T.SphereGeometry(r, 24, 16), bahan({ color: w, roughness: 0.25 }), x, y, z)); for (const [x, y, z] of at.slice(1)) { const b = silinder(0.009, 0.009, Math.hypot(x, y - 0.29, z), M.keluli, x / 2, (y + 0.29) / 2, z / 2, 8); b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y - 0.29, z).normalize()); ml.add(b); }
      bingkaiGambar(g, w2 - 0.005, 2.05, -0.3, -PI / 2, 2.1, 1.22, kanvas(1240, 720, (x, w, h) => { x.fillStyle = '#f6f7f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#23344a'; x.font = `700 46px ${HURUF}`; x.textAlign = 'left'; x.fillText('Jadual berkala unsur', 50, 72); const S = 62, c = ['#c9736a', '#d8a45e', '#7fa88f', '#6f93b8', '#9a86b4', '#b7a27a']; const sim = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '); let n = 0; for (let r = 0; r < 7; r++) for (let k = 0; k < 18; k++) { if (r === 0 ? k > 0 && k < 17 : r < 3 && k > 1 && k < 12) continue; const X = 62 + k * S, Y = 120 + r * S * 1.26; x.fillStyle = c[k < 1 ? 0 : k < 2 ? 1 : k < 12 ? 3 : k < 16 ? 2 : k < 17 ? 5 : 4]; x.fillRect(X, Y, S - 5, S * 1.26 - 5); x.fillStyle = '#fff'; x.font = `700 25px ${HURUF}`; x.textAlign = 'center'; x.fillText(sim[n++] || '', X + S / 2 - 2, Y + 50); } }));
      rakBuku(g, -3.5, -d2 + 0.18, 0, 1.4, 41, M.putih); pasu(g, -w2 + 0.45, 2.85, 0.85, 8);
    },
    votek(g, w2, d2) {
      const q = meja(g, 4.1, -0.3, oakPanel, 2.6, 0.75, 0.88); for (const x of [-1.2, 1.2]) for (const z of [-0.3, 0.3]) q.add(kotak(0.06, 0.86, 0.06, M.gelap, x, 0.43, z)); q.add(kotak(2.44, 0.03, 0.62, oakPanel, 0, 0.24, 0)); for (let i = 0; i < 4; i++) q.add(kotak(1, 0.035, 0.12, oakPanel, 0.3 + i * 0.03, 0.275 + i * 0.037, 0.04 - i * 0.02));
      const kt = kump(q, -0.75, 0, 0.12, 0.905); kt.add(bulat(0.52, 0.2, 0.25, bahan({ color: '#a33a2e', roughness: 0.4, metalness: 0.4 }), 0, 0.1, 0, 0.012), kotak(0.28, 0.02, 0.025, M.gelap, 0, 0.255, 0), kotak(0.02, 0.06, 0.025, M.gelap, -0.13, 0.225, 0), kotak(0.02, 0.06, 0.025, M.gelap, 0.13, 0.225, 0));
      const pc = kump(q, 0.75, -0.02, 0, 0.905); pc.add(bulat(0.38, 0.03, 0.38, M.gelap, 0, 0.015, 0, 0.008), kotak(0.025, 0.44, 0.025, M.gelap, -0.17, 0.24, -0.12), kotak(0.025, 0.44, 0.025, M.gelap, 0.17, 0.24, -0.12), kotak(0.36, 0.03, 0.03, M.gelap, 0, 0.45, -0.12), bulat(0.3, 0.012, 0.3, M.keluli, 0, 0.05, 0, 0.004), bulat(0.08, 0.07, 0.07, bahan({ color: '#d8762f', roughness: 0.4 }), 0.02, 0.36, -0.08, 0.012), silinder(0.045, 0.06, 0.1, bahan({ color: '#5fb487', roughness: 0.55 }), 0, 0.105, 0.02, 6));
      // Papan alat: siluet alat keluli pada papan oak
      const pp = kump(g, w2 - 0.02, -0.3, -PI / 2, 1.78); pp.add(bulat(2.3, 1.1, 0.03, oakPanel, 0, 0, 0, 0.008)); for (let i = 0; i < 6; i++) { const u = kump(pp, -0.95 + i * 0.22, 0.035, 0, 0.1), t = 0.34 + i * 0.045; u.add(bulat(0.024, t, 0.012, M.keluli, 0, -0.05, 0, 0.005)); const c = jejaring(new T.TorusGeometry(0.034, 0.012, 8, 22, 4.4), M.keluli, 0, t / 2 - 0.02, 0); c.rotation.z = 0.95 - PI / 2 + 0.95; u.add(c); } for (let i = 0; i < 4; i++) { const u = kump(pp, 0.5 + i * 0.17, 0.035, 0, 0.12); u.add(silinder(0.018, 0.016, 0.13, bahan({ color: ['#c0392b', '#d9a441', '#2f6f9e', '#33373b'][i], roughness: 0.45 }), 0, 0.09, 0, 14), silinder(0.005, 0.005, 0.2, M.keluli, 0, -0.07, 0, 8)); } const pm = kump(pp, 0.75, 0.04, 0, -0.33); pm.add(bulat(0.5, 0.03, 0.02, oakBilah, 0, 0, 0, 0.008), bulat(0.07, 0.15, 0.04, M.gelap, 0.25, 0, 0, 0.012));
      // Stesen komputer
      const st = kump(g, -3.6, -2.75); st.add(bulat(1.3, 0.04, 0.62, M.putih, 0, 0.74, 0, 0.012)); for (const e of [-1, 1]) st.add(kotak(0.05, 0.72, 0.5, M.gelap, e * 0.58, 0.36, 0)); st.add(bulat(0.62, 0.37, 0.025, M.gelap, 0, 1.08, -0.1, 0.008), kotak(0.05, 0.2, 0.03, M.gelap, 0, 0.84, -0.12), bulat(0.22, 0.012, 0.16, M.gelap, 0, 0.766, -0.1, 0.004), bulat(0.42, 0.016, 0.14, M.putih, 0, 0.768, 0.14, 0.006));
      st.add(jejaring(new T.PlaneGeometry(0.59, 0.34), new T.MeshBasicMaterial({ map: kanvas(590, 340, (x, w, h) => { x.fillStyle = '#121a22'; x.fillRect(0, 0, w, h); const r = rawak(12), c = ['#79b8e8', '#a5d6a0', '#e0a87a', '#dfe6ec']; for (let y = 26; y < h - 14; y += 21) { let X = 24 + ((r() * 3) | 0) * 24; for (let i = 0; i < 3; i++) { const l = 34 + r() * 100; x.fillStyle = c[(r() * 4) | 0]; x.fillRect(X, y, l, 8); X += l + 12; if (r() < 0.4) break; } } }) }), 0, 1.08, -0.086, false)); bayang(g, -3.6, -2.7, 1.8, 1.1); kerusiPejabat(g, -3.6, -1.98, PI, bahan({ color: '#2f6a4c', roughness: 0.95 })); halang.votek.push({ x1: -4.3, x2: -2.9, z1: -3.25, z2: -1.7 });
      pasu(g, -w2 + 0.45, 2.85, 0.85, 13);
    },
    kemanusiaan(g, w2, d2) {
      rakBuku(g, w2 - 0.18, -0.7, -PI / 2, 1.9, 51, cengal);
      bingkaiGambar(g, w2 - 0.005, 1.75, 1.15, -PI / 2, 1.3, 0.92, ukir);
      const q = kump(g, 4.1, -2.5); q.add(silinder(0.2, 0.24, 0.04, cengal, 0, 0.02, 0, 40), silinder(0.028, 0.04, 0.66, cengal, 0, 0.36, 0)); const gl = jejaring(new T.SphereGeometry(0.29, 48, 32), bahan({ map: bumi, roughness: 0.45, emissive: '#ffffff', emissiveMap: bumi, emissiveIntensity: 0.55 }), 0, 1.03, 0); gl.rotation.z = 0.41; q.add(gl); const lk = jejaring(new T.TorusGeometry(0.325, 0.011, 10, 60, PI * 1.05), M.loyang, 0, 1.03, 0); lk.rotation.z = -PI / 2 + 0.38; q.add(lk); bayang(g, 4.1, -2.5, 0.95, 0.95); halang.kemanusiaan.push({ x1: 3.8, x2: 4.4, z1: -2.8, z2: -2.2 });
      bergerakSendiri.push(gl); gerak.push((t) => { gl.rotation.y = t * 0.12; });
      // Almari pameran warisan berkaca
      const a = kump(g, -4.3, -d2 + 0.26); a.add(kotak(0.95, 0.42, 0.46, cengal, 0, 0.21, 0), kotak(0.95, 0.06, 0.46, cengal, 0, 1.92, 0), kotak(0.95, 1.5, 0.02, cengal, 0, 1.16, -0.22), kotak(0.82, 0.012, 0.03, M.cove, 0, 1.88, 0.12, false)); for (const e of [-1, 1]) a.add(kotak(0.04, 1.5, 0.04, cengal, e * 0.455, 1.16, 0.21), kotak(0.012, 1.46, 0.4, M.kaca, e * 0.46, 1.16, 0, false)); a.add(kotak(0.88, 1.46, 0.01, M.kaca, 0, 1.16, 0.222, false), kotak(0.88, 0.014, 0.36, M.kaca, 0, 1.18, 0, false));
      const bk = (x, y, w, p, m) => a.add(jejaring(new T.LatheGeometry(p.map((v) => new T.Vector2(...v)), 40), m || bahan({ color: w, roughness: 0.42 }), x, y, 0)); bk(-0.2, 0.42, '#9b5a35', [[0, 0], [0.08, 0], [0.14, 0.12], [0.13, 0.24], [0.07, 0.34], [0.09, 0.4], [0.075, 0.4], [0.055, 0.34], [0, 0.05]]); bk(0.22, 0.42, '#49657a', [[0, 0], [0.07, 0], [0.1, 0.16], [0.06, 0.32], [0.07, 0.36], [0.055, 0.36], [0, 0.05]]); bk(-0.2, 1.19, '', [[0, 0], [0.1, 0], [0.09, 0.03], [0.05, 0.06], [0.11, 0.14], [0.17, 0.17], [0.16, 0.185], [0, 0.1]], M.loyang); bk(0.2, 1.19, '', [[0, 0], [0.06, 0], [0.05, 0.05], [0.09, 0.12], [0.075, 0.2], [0.03, 0.25], [0.012, 0.32], [0, 0.32]], M.loyang); bayang(g, -4.3, -d2 + 0.35, 1.5, 1); halang.kemanusiaan.push({ x1: -4.8, x2: -3.8, z1: -3.25, z2: -2.75 });
      const pr = kanvas(1024, 640, (x, w, h) => { x.fillStyle = '#5b4152'; x.fillRect(0, 0, w, h); const r = rawak(5); for (let i = 0; i < 32000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,235,210' : '20,8,18'},${r() * 0.09})`; x.fillRect(r() * w, r() * h, 3, 1.5); } x.strokeStyle = '#c7a978'; x.lineWidth = 10; x.strokeRect(36, 36, w - 72, h - 72); x.lineWidth = 3; x.strokeRect(58, 58, w - 116, h - 116); }); g.add(bulat(4, 0.014, 2.5, bahan({ map: pr, roughness: 1 }), -0.4, 0.007, 0, 0.005));
      pasu(g, -w2 + 0.45, 2.85, 0.85, 19);
    },
  };

  // ---------- Bilik bidang ----------
  const RUPA = {
    bahasa: { lantai: oakLantai, aksen: '#8f5a45', kain: '#8d4a30' }, stem: { lantai: bahan({ map: terCerah, color: '#dfe5ea', roughness: 0.32 }), aksen: '#33597f', kain: '#2f5b8c' },
    votek: { lantai: bahan({ map: kon, normalMap: konN, color: '#c9ccc9', roughness: 0.62 }), aksen: '#4a6d58', kain: '#2f6a4c' }, kemanusiaan: { lantai: cengalLantai, aksen: '#6a5476', kain: '#5e4470' } };
  for (const d of BIDANG) {
    const b = BILIK[d.id], g = G[d.id], rp = RUPA[d.id], neon = NEON[d.id], aksen = bahan({ color: rp.aksen, roughness: 0.92 }), w2 = b.w / 2, d2 = b.d / 2, zp = d2 - 1.8;
    lantaiBilik(b, rp.lantai); tembok(d.id, 'x', -w2 - 0.2, w2 + 0.2, -d2 - 0.1, [], M.cat, 1); tembok(d.id, 'x', -w2 - 0.2, w2 + 0.2, d2 + 0.1, [], M.arang, -1); tembok(d.id, 'z', -d2, d2, -w2 - 0.1, [zp], M.cat, 1); tembok(d.id, 'z', -d2, d2, w2 + 0.1, [], aksen, -1);
    silingBilik(b, [-b.w / 4, b.w / 4], [-1.5, 0.6], 1.7);
    // Dinding media hologram: panel gelap berjalur, setiap subjek pada kaca terapung
    const L = SUBJEK[d.id], n = L.length <= 2 ? L.length : L.length <= 6 ? 3 : 4, lb = Math.min(n, L.length) * 1.5 + 0.35, zs = -d2 + 0.35, jl = []; for (let x = -lb / 2 + 0.04; x < lb / 2; x += 0.08) jl.push({ p: [x, 1.45, -d2 + 0.045] });
    g.add(kotak(lb, 2.9, 0.03, M.gelap, 0, 1.45, -d2 + 0.016), banyak(new T.BoxGeometry(0.045, 2.88, 0.03), M.arang, jl), kotak(lb + 0.1, 0.09, 0.36, M.gelap, 0, 0.045, -d2 + 0.19), kotak(lb, 0.012, 0.02, cahaya(neon, 2.2), 0, 0.096, -d2 + 0.32, false)); for (const e of [-1, 1]) g.add(kotak(0.02, 2.9, 0.02, cahaya(neon, 1.9), e * (lb / 2 + 0.02), 1.45, -d2 + 0.04, false));
    if (L.length > n) g.add(kotak(lb, 0.05, 0.3, M.gelap, 0, 2.925, zs - 0.05));
    L.forEach((l, i) => {
      const br = Math.floor(i / n), p = Math.min(n, L.length - br * n), y = L.length <= n ? 1.55 : 1.95 - br * 1.02, m = kump(g, (i % n - (p - 1) / 2) * 1.5, zs, 0, y);
      const atasan = br === 0 && L.length > n, U = unitHolo(m, { nama: l, objek: IKON[l] || 'book', neon, l: 1.36, t: 0.856, y, benih: i + b.id.length, atas: atasan, atasY: 2.84, label: `${b.nama}` }), panel = U.panel; gerak.push((e) => { if (g.visible) U.kemas(e, h); });
      const pj = projektor(neon, M.gelap, 0.11); pj.position.set(m.position.x, atasan ? 2.9 : 0.09, zs - 0.03); if (atasan) pj.rotation.x = PI; g.add(pj); if (!atasan) { const tp = tompok(neon, 1.7, 1.5, 0.3); tp.position.set(m.position.x, 0.012, zs + 0.45); g.add(tp); }
      const halo = jejaring(new T.PlaneGeometry(1.9, 1.35), new T.MeshBasicMaterial({ map: haloPeta, color: neon, transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false }), 0, 0, -0.27, false), kena = jejaring(new T.PlaneGeometry(1.48, 1), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0.02, false);
      halo.renderOrder = 2; m.add(halo, kena); const u = keDunia(b, m.position.x, zs), h = { kump: m, panel, halo, kena, subjek: l, di: d.id, asasY: y, asasZ: zs, i, terang: 0, tekan: 0, zk: 0, lx: m.position.x, wx: u.x, wz: u.z }; kena.userData.h = h; hologram.push(h);
    });
    const tj = papan([[b.nama, 170, 0.5]], 2.2, 0.32, { warna: '#2b3036' }); tj.position.set(0, L.length > n ? 3.13 : 3.1, -d2 + (L.length > n ? 0.36 : 0.012)); g.add(tj);
    // Skrin besar bidang di belakang ketua
    const ls = b.w - 1.6, ts = 2.1; const sb = skrinBidang(d, neon, ls / ts), sk = skrinHolo(ls, ts, neon, sb, { benih: b.id.length }); sk.position.set(0, 1.72, d2 - 0.16); sk.rotation.y = PI; hologramLain.push(sk); g.add(sk, kotak(ls + 0.08, ts + 0.08, 0.035, M.gelap, 0, 1.72, d2 - 0.022), kotak(ls, 0.012, 0.02, cahaya(neon, 1.9), 0, 0.62, d2 - 0.05, false));
    mejaKetua(d.id, KETUA.find((k) => k.bilik === d.id), bahan({ color: rp.kain, roughness: 0.95 }));
    const S = { id: 'tamu', nama: 'Ruang Tamu', x: -w2, z: zp, ry: PI / 2 }, u = keDunia(b, S.x, S.z); pintu.push({ ...pintuGelangsar(g, S, { keluar: true }), di: d.id, ke: 'tamu', x: u.x, z: u.z, ry: S.ry + b.ry });
    hias[d.id](g, w2, d2);
  }
  for (const b of Object.values(BILIK)) b.halang = halang[b.id].map((h) => kotakDunia(b, h));

  // ---------- Cahaya ----------
  const surya = matahari(s, '#ffe6c2', 3.4, 5.5, 9.5, 15, 9); surya.target.position.set(0, 0, -0.5); surya.shadow.camera.far = 40;
  const langit = new T.HemisphereLight('#fff7ec', '#a99a86', 0.72); s.add(langit);
  const atas = [0, 1, 2, 3].map(() => { const l = new T.PointLight('#fff0dc', 9, 9, 1.7); s.add(l); return l; });
  const sorot = new T.SpotLight('#fff0d8', 34, 9, 0.95, 0.7, 1.6); sorot.castShadow = true; sorot.shadow.mapSize.set(1024, 1024); sorot.shadow.bias = -0.0006; sorot.shadow.normalBias = 0.03; sorot.shadow.radius = 6; s.add(sorot, sorot.target);
  const holoL = new T.PointLight('#fff', 0, 5, 1.8); s.add(holoL);
  const p = pantulan(new T.PlaneGeometry(12, 10), { kuat: 0.36, kabur: 0.014 }); s.add(p);
  let kini = 'tamu'; gerak.push((e) => { jam.value = e % 3600; masaTaman.value = e % 3600; });
  function tunjuk(id) {
    kini = id; const b = BILIK[id], tamu = id === 'tamu';
    [[-b.w / 4, -1.4], [b.w / 4, -1.4], [-b.w / 4, 1.5], [b.w / 4, 1.5]].forEach(([x, z], i) => { const u = keDunia(b, x, z); atas[i].position.set(u.x, H - 1.15, u.z); atas[i].intensity = tamu ? 3 : 3.4; });
    const c = keDunia(b, 0.4, 0.3), t = keDunia(b, 0, 0.2); sorot.position.set(c.x, H - 0.05, c.z); sorot.target.position.set(t.x, 0, t.z); sorot.intensity = tamu ? 0 : 17; surya.intensity = tamu ? 3.4 : 0; sorot.shadow.autoUpdate = !tamu; surya.shadow.autoUpdate = tamu; sorot.shadow.needsUpdate = surya.shadow.needsUpdate = true;          // castShadow kekal: menukarnya memaksa semua bahan disusun semula
    p.position.x = b.x; p.position.z = b.z; p.rotation.z = b.ry; p.scale.set(b.w / 12, b.d / 10, 1); p.material.uniforms.kuat.value = tamu ? 0.36 : id === 'votek' ? 0.2 : 0.3;
    const h = keDunia(b, 0, -b.d / 2 + 1.1); holoL.position.set(h.x, 1.7, h.z); holoL.color.set(NEON[id] || '#fff'); holoL.intensity = tamu ? 0 : 5;
    kelihatan();
  }
  /** Malapkan bilik semasa konsert: 0 = terang biasa, 1 = hampir gelap. */
  function redup(k) { const f = 1 - 0.95 * k, tamu = kini === 'tamu'; atas.forEach((l) => { l.intensity = (tamu ? 3 : 3.4) * f; }); sorot.intensity = tamu ? 0 : 17 * f; surya.intensity = tamu ? 3.4 * f : 0; holoL.intensity = tamu ? 0 : 5 * f; langit.intensity = 0.72 * (1 - 0.55 * k); s.environmentIntensity = 0.36 * (1 - 0.45 * k); }
  /** Hanya bilik semasa dan bilik yang pintunya terbuka dilukis. */
  function kelihatan() {
    if (window.__lp) { p.visible = false; return; }         // semasa konsert, pentas menguruskan apa yang kelihatan
    for (const id in G) G[id].visible = id === kini || pintu.some((q) => q.buka > 0.01 && ((q.di === kini && q.ke === id) || (q.ke === kini && q.di === id)));
    luarG.visible = kini === 'tamu'; p.visible = tunjuk.pantul !== false;
  }
  s.updateMatrixWorld(true); const asing = new Set([...semuaDinding, ...Object.values(lantai), fasad, p, ...pintu.flatMap((q) => q.daun), ...hologram.map((h) => h.kump), ...hologramLain, ...bergerakSendiri]);
  for (const id in G) cantum(G[id], asing); cantum(luarG, asing); s.updateMatrixWorld(true); tunjuk('tamu');
  return { adegan: s, lantai, pintu, hologram, fasad, dinding: semuaDinding, tunjuk, kelihatan, sapuan, sofa, redup, guru: ketua, kumpulan: G, pantulan: p, matahari: surya, sorot, atas, gerak, bloom: [0.2, 0.5, 1], dedahan: 0.86, cat: 0.16 };
}
