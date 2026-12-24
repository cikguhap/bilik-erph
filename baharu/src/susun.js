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
  { id: 'azwan', kerja: 'taip', bilik: 'bahasa', nama: 'Sir Azwan', peranan: 'Ketua Bidang Bahasa', watak: { k: 'L', jenis: 'lelaki', kepala: 'rambut-tepi', baju: 'l-coklat', kulit: CERAH }, meja: { x: 2.45, z: 2, r: -PI / 2 } },
  { id: 'ruslina', kerja: 'tulis', bilik: 'stem', nama: 'Cikgu Ruslina', peranan: 'Ketua Bidang STEM', watak: { k: 'P', jenis: 'tudung', kepala: 'tudung-shawl', baju: 'kurung-minimal', kulit: CERAH }, meja: { x: 2.95, z: 2, r: -PI / 2 } },
  { id: 'sapiullah', kerja: 'taip', bilik: 'votek', nama: 'Cikgu Sapiullah', peranan: 'Ketua Bidang Votek', watak: { k: 'L', jenis: 'lelaki', kepala: 'rambut-pendek', baju: 'l-moden', kulit: CERAH }, meja: { x: 2.95, z: 2, r: -PI / 2 } },
  { id: 'norain', kerja: 'tulis', bilik: 'kemanusiaan', nama: 'Cikgu Norain', peranan: 'Ketua Bidang Kemanusiaan', watak: { k: 'P', jenis: 'tudung', kepala: 'tudung-bawal', baju: 'kurung-songket', kulit: CERAH }, meja: { x: 3.45, z: 2, r: -PI / 2 } }];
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
