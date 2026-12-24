// Penyesuai avatar Virtual School untuk bilik: satu objek dengan aksi, tarian, papan nama dan gelembung perbualan.
import * as T from 'three';
import { avatarModular } from '/virtual-school/baharu/src/avatar.js';
import { sahTari } from '/virtual-school/baharu/src/tari.js';

const HURUF = '"Segoe UI", Roboto, sans-serif', KERUSI = new Set(['duduk', 'duduk_sofa', 'duduk_kerusi']), IRAMA = new Set(['nyanyi', 'penonton', 'penonton2']);
let giliran = Promise.resolve(), beratur = 0; export const sedangMuat = () => beratur > 0;              // avatar dimuatkan satu demi satu supaya skrin tidak tersentak

function sprite(l, t, skala, lukis) {
  const c = document.createElement('canvas'); c.width = l; c.height = t; lukis(c.getContext('2d'));
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: m, transparent: true, depthTest: false, toneMapped: false })); s.scale.set(l * skala, t * skala, 1); s.renderOrder = 10; return s;
}
const buangSprite = (s) => { if (!s) return; s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); };
const ukur = document.createElement('canvas').getContext('2d');
function papanNama(nama, peranan) {
  ukur.font = `700 44px ${HURUF}`; const a = ukur.measureText(nama).width; ukur.font = `500 30px ${HURUF}`; const b = peranan ? ukur.measureText(peranan).width : 0, l = Math.ceil(Math.max(a, b)) + 60, t = peranan ? 116 : 72;
  return sprite(l, t, 0.0021, (x) => { x.fillStyle = 'rgba(18,22,27,.78)'; x.beginPath(); x.roundRect(0, 0, l, t, peranan ? 26 : 36); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `700 44px ${HURUF}`; x.fillText(nama, l / 2, peranan ? 42 : 38); if (peranan) { x.fillStyle = '#d5dde5'; x.font = `500 30px ${HURUF}`; x.fillText(peranan, l / 2, 86); } });
}
function gelembung(teks) {
  ukur.font = `600 38px ${HURUF}`; const L = []; for (const p of String(teks).split('\n')) { let b = ''; for (const w of p.split(' ')) { const n = b ? `${b} ${w}` : w; if (b && ukur.measureText(n).width > 540) { L.push(b); b = w; } else b = n; } L.push(b); }
  const l = Math.ceil(Math.min(620, Math.max(...L.map((s) => ukur.measureText(s).width)))) + 56, t = L.length * 48 + 34;
  const s = sprite(l, t + 20, 0.0021, (x) => { x.fillStyle = 'rgba(255,253,249,.97)'; x.beginPath(); x.roundRect(0, 0, l, t, 24); x.fill(); x.beginPath(); x.moveTo(l / 2 - 16, t - 1); x.lineTo(l / 2 + 16, t - 1); x.lineTo(l / 2, t + 19); x.fill(); x.fillStyle = '#1d242b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 38px ${HURUF}`; L.forEach((v, i) => x.fillText(v, l / 2, 17 + 48 * (i + 0.5), 620)); });
  s.center.set(0.5, 0); s.renderOrder = 11; return s;
}

/** Orang dengan antara muka tetap; badan dimuatkan di latar belakang. ringan: butiran rendah untuk penonton. */
export function orang(watak, { ringan = false } = {}) {
  const g = new T.Group(), pegang = [new T.Group(), new T.Group()], Q = { aksi: null, mula: 0, isyarat: null, isyaratHabis: 0, tampak: true, lompatN: 0 };
  let av = null, nama = null, kata = null, kataT = 0, versi = 0, mik = null, ry = 0;
  function pasangTangan(a) {
    ['Left', 'Right'].forEach((s, i) => { const h = a.tulang[s + 'Hand'], p = (n) => a.tulang[s + 'Hand' + n].position, t = p('Middle1').clone().multiplyScalar(0.86), lintang = p('Index1').clone().sub(p('Pinky1')).normalize(), k = p('Middle1').clone().normalize(), tapak = new T.Vector3().crossVectors(lintang, k).normalize(); if (tapak.dot(p('Thumb1')) < 0) tapak.negate();
      pegang[i].position.copy(t).addScaledVector(tapak, 0.032); pegang[i].quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), lintang); h.add(pegang[i]); });
  }
  function tetapkan(w) {
    const v = ++versi; beratur++; giliran = giliran.then(async () => {
      if (v !== versi) return; const a = av && av.k === w.k ? av : Object.assign(await avatarModular(w.k), { k: w.k }); if (v !== versi) { if (a !== av) a.buang(); return; }
      if (ringan) a.ringan(true); if (await a.pakai([w.kepala, w.baju]) === false) return; a.kulit(w.kulit); if (v !== versi) { if (a !== av) a.buang(); return; }
      if (a !== av) { av?.buang(); av = a; a.letak(0, 0, 0); g.add(a.objek); pasangTangan(a); }
      await new Promise((f) => setTimeout(f, 30));
    }).catch((e) => { console.warn('Avatar gagal dimuatkan', e); }).finally(() => { beratur--; }); return giliran;
  }
  function anim(dt, laju, t, bercakap = 0) {
    if (Q.aksi && laju > 0.5) Q.aksi = null;
    if (Q.isyarat && t > Q.isyaratHabis) Q.isyarat = null;
    const duduk = KERUSI.has(Q.aksi), tari = Q.aksi && !duduk ? Q.aksi : Q.isyarat, belok = Math.atan2(Math.sin(g.rotation.y - ry), Math.cos(g.rotation.y - ry)); ry = g.rotation.y;
    if (av) {
      if (duduk) av.R.aksi = 'duduk'; else if (av.R.aksi === 'duduk') av.R.aksi = null;
      av.R.tari = tari && sahTari(tari) && av.R.aksi !== 'lompat' ? tari : null;
      if (IRAMA.has(av.TR.id) && av.R.tari === av.TR.id) av.TR.t = Math.max(0, t - Q.mula) - dt;
      av.kemas(dt, t, { laju: duduk ? 0 : laju, belok: Math.max(-0.6, Math.min(0.6, belok * 6)), bercakap: bercakap || (kata && kataT > 0.6) || Q.aksi === 'nyanyi' ? 1 : 0 });
      if (Q.aksi === 'nyanyi' && !mik) { mik = new T.Group(); const hitam = new T.MeshStandardMaterial({ color: '#1b1e22', roughness: 0.4, metalness: 0.4 }); mik.add(new T.Mesh(new T.CylinderGeometry(0.019, 0.013, 0.2, 16), hitam)); const k = new T.Mesh(new T.SphereGeometry(0.034, 20, 14), new T.MeshStandardMaterial({ color: '#c4cad0', roughness: 0.35, metalness: 0.9 })); k.position.y = 0.12; mik.add(k); pegang[1].add(mik); }
      if (mik) mik.visible = Q.aksi === 'nyanyi';
    }
    const tinggi = Q.aksi === 'tidur' ? 0.62 : Q.aksi === 'duduk_lantai' ? 1.08 : duduk ? 1.44 : 1.88; let y = tinggi + 0.1;
    if (nama) { nama.position.y = y; if (nama.visible) y += nama.scale.y / 2 + 0.03; }
    if (kata) { kata.position.y = y; if ((kataT -= dt) <= 0) { buangSprite(kata); kata = null; } else kata.material.opacity = Math.min(1, kataT / 0.4); }
  }
  tetapkan(watak);
  return {
    /** Capaian tangan ke titik dunia; null untuk berhenti (lihat avatar.js). */
    capai(k) { if (av) av.R.capai = k; },
    g, anim, tetapkan, pegang, avatar: () => av, aksiKini: () => Q.aksi, lompatN: () => Q.lompatN,
    aksi(id, t) { if (id === Q.aksi && !IRAMA.has(id)) return; Q.aksi = id || null; Q.mula = t; Q.isyarat = null; },
    label(n, p) { buangSprite(nama); nama = n ? papanNama(n, p) : null; if (nama) { nama.visible = Q.tampak; g.add(nama); } },
    tunjukLabel(ya) { Q.tampak = ya; if (nama) nama.visible = ya; },
    cakap(s, saat = 4) { buangSprite(kata); kata = gelembung(s); kataT = saat; g.add(kata); },
    lompat() { if (av && !av.R.aksi) { av.R.aksi = 'lompat'; Q.lompatN++; } },
    isyarat(id, saat) { Q.isyarat = id; Q.isyaratHabis = performance.now() / 1e3 + saat; },
    lambai(s = 2.4) { this.isyarat('lambai', s); }, tepuk(s = 2.4) { this.isyarat('tepuk', s); }, tekanJari(s = 0.9) { this.isyarat('tekan', s); },
    ringan(ya) { av?.ringan(ya); }, buang() { versi++; av?.buang(); buangSprite(nama); buangSprite(kata); g.removeFromParent(); },
  };
}
