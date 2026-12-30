// Susun atur Bilik e-RPH: ukuran, pintu, halangan dan kawasan jejak sama seperti versi asal supaya semua laluan kekal.
const PI = Math.PI;
/** Warna kulit cerah untuk semua watak NPC. */
export const CERAH = '#f3cfae';
export const TINGGI = 3.4, LEBAR_PINTU = 1.9, TINGGI_PINTU = 2.5, LORONG = 0.45;
export const SOFA = [{ x1: -3.9, x2: -2.1, z1: 1.9, z2: 3.1 }, { x1: 2.1, x2: 3.9, z1: 1.9, z2: 3.1 }];
export const BIDANG = [
  { id: 'bahasa', nama: 'Bahasa', warna: '#c2410c', x: -6, z: 0, ry: PI / 2 }, { id: 'stem', nama: 'STEM', warna: '#1d4ed8', x: -4.2, z: -5, ry: 0 },
  { id: 'votek', nama: 'Votek', warna: '#15803d', x: 4.2, z: -5, ry: 0 }, { id: 'kemanusiaan', nama: 'Kemanusiaan', warna: '#7e22ce', x: 6, z: 0, ry: -PI / 2 }];
export const BILIK = {
  tamu: { id: 'tamu', nama: 'Ruang Tamu', w: 12, d: 10, x: 0, z: 0, ry: 0 }, bahasa: { id: 'bahasa', nama: 'Bilik Bahasa', w: 8, d: 6.5, x: -10.45, z: 1.45, ry: PI },
  stem: { id: 'stem', nama: 'Bilik STEM', w: 9, d: 6.5, x: -5.65, z: -9.95, ry: PI / 2 }, votek: { id: 'votek', nama: 'Bilik Votek', w: 9, d: 6.5, x: 2.75, z: -9.95, ry: PI / 2 },
  kemanusiaan: { id: 'kemanusiaan', nama: 'Bilik Kemanusiaan', w: 10, d: 6.5, x: 11.45, z: -1.45, ry: 0 } };
export const SUBJEK = {
  bahasa: ['Bahasa Melayu', 'Bahasa Inggeris', 'Kesusasteraan Melayu Komunikatif'], stem: ['Matematik', 'Sains', 'Biologi', 'Fizik', 'Kimia', 'Matematik Tambahan'],
  votek: ['RBT', 'SRT', 'Sains Komputer', 'Asas Sains Komputer', 'Perniagaan', 'Ekonomi'], kemanusiaan: ['Sejarah', 'Geografi', 'Pendidikan Islam', 'Tasawwur Islam', 'PSV', 'PJPK'] };
export const KETUA = [
  { id: 'azwan', kerja: 'taip', bilik: 'bahasa', nama: 'Sir Azwan', peranan: 'Ketua Bidang Bahasa', watak: { wajah: 0, k: 'L', jenis: 'lelaki', kepala: 'rambut-tepi', baju: 'l-coklat', kulit: CERAH }, meja: { x: 2.45, z: 2, r: -PI / 2 } },
  { id: 'ruslina', kerja: 'tulis', bilik: 'stem', nama: 'Cikgu Ruslina', peranan: 'Ketua Bidang STEM', watak: { wajah: 1, k: 'P', jenis: 'tudung', kepala: 'tudung-shawl', baju: 'kurung-minimal', kulit: CERAH }, meja: { x: 2.95, z: 2, r: -PI / 2 } },
  { id: 'sapiullah', kerja: 'taip', bilik: 'votek', nama: 'Cikgu Sapiullah', peranan: 'Ketua Bidang Votek', watak: { wajah: 3, k: 'L', jenis: 'lelaki', kepala: 'rambut-pendek', baju: 'l-moden', kasut: 'loafer#3a2a22', kulit: CERAH }, meja: { x: 2.95, z: 2, r: -PI / 2 } },
  { id: 'norain', kerja: 'tulis', bilik: 'kemanusiaan', nama: 'Cikgu Norain', peranan: 'Ketua Bidang Kemanusiaan', watak: { wajah: 4, k: 'P', jenis: 'tudung', kepala: 'tudung-bawal', baju: 'kurung-songket', kasut: 'mary#4a2f2c', kulit: CERAH }, meja: { x: 3.45, z: 2, r: -PI / 2 } }];
/** Titik setempat bilik -> titik dunia. */
export function keDunia(b, x, z) { const c = Math.cos(b.ry), s = Math.sin(b.ry); return { x: b.x + x * c + z * s, z: b.z - x * s + z * c }; }
export function kotakDunia(b, t) { const p = keDunia(b, t.x1, t.z1), q = keDunia(b, t.x2, t.z2); return { x1: Math.min(p.x, q.x), x2: Math.max(p.x, q.x), z1: Math.min(p.z, q.z), z2: Math.max(p.z, q.z) }; }
/** Petunjuk kawasan: lantai setiap bilik, lorong pintu dan halangan (halang diisi oleh dunia.js). */
const lorong = [];
for (const b of Object.values(BILIK)) { b.halang = []; b.lantaiD = kotakDunia(b, { x1: -b.w / 2, x2: b.w / 2, z1: -b.d / 2, z2: b.d / 2 }); }
for (const d of BIDANG) {
  const s = Math.sin(d.ry), c = Math.cos(d.ry), b = BILIK[d.id], T = [];
  b.luar = { x: d.x + s * 1.2, z: d.z + c * 1.2 }; b.dalam = { x: d.x - s * (LORONG + 1.2), z: d.z - c * (LORONG + 1.2) };
  for (const o of [-LORONG - 0.7, 0.7]) for (const l of [-0.55, 0.55]) T.push([d.x + s * o + c * l, d.z + c * o - s * l]);
  lorong.push({ x1: Math.min(...T.map((p) => p[0])), x2: Math.max(...T.map((p) => p[0])), z1: Math.min(...T.map((p) => p[1])), z2: Math.max(...T.map((p) => p[1])) });
}
const dalam = (k, x, z, tepi = 0) => x >= k.x1 + tepi && x <= k.x2 - tepi && z >= k.z1 + tepi && z <= k.z2 - tepi;
export function bilikDi(x, z) {
  const L = window.__lp; if (L && Math.hypot(x - L.x, z - L.z) < L.rj + 0.6) return 'bahasa';      // pentas konsert Bilik Bahasa
  for (const b of Object.values(BILIK)) if (b.id !== 'tamu' && dalam(b.lantaiD, x, z)) return b.id; return 'tamu';
}
export function boleh(x, z) {
  const L = window.__lp; if (L && Math.hypot(x - L.x, z - L.z) < L.rj) return Math.hypot(x - L.x, z - L.z) > L.rp;
  return (Object.values(BILIK).some((b) => dalam(b.lantaiD, x, z, 0.4)) || lorong.some((k) => dalam(k, x, z))) && !Object.values(BILIK).some((b) => b.halang.some((h) => x > h.x1 - 0.25 && x < h.x2 + 0.25 && z > h.z1 - 0.25 && z < h.z2 + 0.25));
}
// ---------- Pencari laluan: grid halus supaya avatar mengelilingi perabot dan melalui pintu tanpa tersangkut ----------
const S = 0.14, GX = Math.min(...Object.values(BILIK).map((b) => b.lantaiD.x1)), GZ = Math.min(...Object.values(BILIK).map((b) => b.lantaiD.z1)), NX = Math.ceil((Math.max(...Object.values(BILIK).map((b) => b.lantaiD.x2)) - GX) / S) + 1, NZ = Math.ceil((Math.max(...Object.values(BILIK).map((b) => b.lantaiD.z2)) - GZ) / S) + 1; let peta = null;
/** Jarak lega kecil dari tiang dan perabot supaya avatar tidak tersangkut semasa membelok. */
const lega = (x, z) => boleh(x, z) && boleh(x + 0.09, z) && boleh(x - 0.09, z) && boleh(x, z + 0.09) && boleh(x, z - 0.09);
const bina = () => { peta = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) peta[j * NX + i] = lega(GX + i * S, GZ + j * S) ? 1 : 0; };
export function lurus(a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1); for (let i = 1; i <= n; i++) if (!lega(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; }
function petak(p) { const i0 = Math.round((p.x - GX) / S), j0 = Math.round((p.z - GZ) / S); for (let r = 0; r < 12; r++) { let baik = -1, d = 1e9; for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) if (i >= 0 && j >= 0 && i < NX && j < NZ && peta[j * NX + i]) { const q = Math.hypot(GX + i * S - p.x, GZ + j * S - p.z); if (q < d) { d = q; baik = j * NX + i; } } if (baik >= 0) return baik; } return -1; }
/** Titik laluan dari a ke b (termasuk b); b yang terhalang diganti dengan titik bebas terdekat. */
export function laluanKe(a, b) {
  const lp = window.__lp; if (lp && [a, b].some((q) => Math.hypot(q.x - lp.x, q.z - lp.z) < lp.rj)) return [{ x: b.x, z: b.z }];      // semasa konsert, lantai berubah
  if (!peta) bina(); if (lurus(a, b)) return [{ x: b.x, z: b.z }]; const m = petak(a); let t = petak(b); if (m < 0 || t < 0) return [{ x: b.x, z: b.z }];
  const jauh = new Float32Array(NX * NZ).fill(1e9), dari = new Int32Array(NX * NZ).fill(-1), baldi = [[m]]; jauh[m] = 0;      // Dijkstra berbaldi (kos 5 lurus, 7 serong)
  cari: for (let k = 0; k < baldi.length; k++) for (const c of baldi[k] || []) { if (jauh[c] !== k) continue; if (c === t) break cari; const i = c % NX, j = (c / NX) | 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const u = i + x, v = j + y, n = v * NX + u; if ((!x && !y) || u < 0 || v < 0 || u >= NX || v >= NZ || !peta[n] || (x && y && (!peta[j * NX + u] || !peta[v * NX + i]))) continue; const d = k + (x && y ? 7 : 5); if (d < jauh[n]) { jauh[n] = d; dari[n] = c; (baldi[d] ??= []).push(n); } } }
  if (jauh[t] > 1e8) { let d = 1e9; for (let c = 0; c < jauh.length; c++) if (jauh[c] < 1e8) { const q = Math.hypot(GX + (c % NX) * S - b.x, GZ + ((c / NX) | 0) * S - b.z); if (q < d) { d = q; t = c; } } b = { x: GX + (t % NX) * S, z: GZ + ((t / NX) | 0) * S }; }      // sasaran terkurung: titik terdekat yang boleh dicapai
  const L = []; for (let c = t; c >= 0; c = dari[c]) L.unshift({ x: GX + (c % NX) * S, z: GZ + ((c / NX) | 0) * S }); if (boleh(b.x, b.z)) L.push({ x: b.x, z: b.z });
  const o = []; let kini = a, i = 0; while (i < L.length) { let j = L.length - 1; while (j > i && !lurus(kini, L[j])) j--; o.push(L[j]); kini = L[j]; i = j + 1; } return o;
}
