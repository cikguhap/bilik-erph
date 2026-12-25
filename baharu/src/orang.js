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
/** Cermin mata bingkai nipis, dipasang pada tulang kepala mengikut kedudukan mata sebenar. */
function pasangSpek(a) {
  const m = a.objek.children.find((j) => j.isSkinnedMesh), i = m.skeleton.bones.findIndex((b) => b.name === 'Head'), mata = a.objek.children.find((j) => j.name === 'eyes'); mata.geometry.computeBoundingBox(); const K = mata.geometry.boundingBox, y = (K.min.y + K.max.y) / 2 - 0.001, z = K.max.z + 0.013, x = K.max.x - 0.0135, g = new T.Group();
  const hitam = new T.MeshStandardMaterial({ color: '#17191c', roughness: 0.3, metalness: 0.35 }), kaca = new T.MeshPhysicalMaterial({ color: '#dfeaf0', roughness: 0.05, transparent: true, opacity: 0.12, clearcoat: 1, depthWrite: false }), l = 0.0225, t = 0.0165, r = 0.008;
  const bentuk = (l, t, r) => { const s = new T.Shape(); s.moveTo(-l + r, -t); s.lineTo(l - r, -t); s.quadraticCurveTo(l, -t, l, -t + r); s.lineTo(l, t - r); s.quadraticCurveTo(l, t, l - r, t); s.lineTo(-l + r, t); s.quadraticCurveTo(-l, t, -l, t - r); s.lineTo(-l, -t + r); s.quadraticCurveTo(-l, -t, -l + r, -t); return s; }, luar = bentuk(l + 0.0022, t + 0.0022, r + 0.002); luar.holes.push(bentuk(l, t, r));
  const batang = (p, q, j) => { const d = q.clone().sub(p), b = new T.Mesh(new T.CylinderGeometry(j, j, d.length(), 8), hitam); b.position.copy(p).addScaledVector(d, 0.5); b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(b); }, V = (...p) => new T.Vector3(...p);
  for (const e of [-1, 1]) { const f = new T.Mesh(new T.ExtrudeGeometry(luar, { depth: 0.0024, bevelEnabled: false, curveSegments: 6 }), hitam), k = new T.Mesh(new T.ShapeGeometry(bentuk(l, t, r), 6), kaca); f.position.set(e * x, y, z); k.position.set(e * x, y, z + 0.001); f.rotation.y = k.rotation.y = e * 0.09; g.add(f, k); const s = x + l + 0.001; batang(V(e * s, y + 0.008, z), V(e * 0.0785, y + 0.008, z - 0.03), 0.0014); batang(V(e * 0.0785, y + 0.008, z - 0.03), V(e * 0.0815, y + 0.004, 0.036), 0.0014); batang(V(e * 0.0815, y + 0.004, 0.036), V(e * 0.081, y - 0.022, 0.02), 0.0014); }
  batang(V(-x + l, y + 0.004, z + 0.001), V(x - l, y + 0.004, z + 0.001), 0.0015); g.applyMatrix4(m.skeleton.boneInverses[i]); a.tulang.Head.add(g);
}
const buangSprite = (s) => { if (!s) return; s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); };
const ukur = document.createElement('canvas').getContext('2d');
export function papanNama(nama, peranan) {
  ukur.font = `700 44px ${HURUF}`; const a = ukur.measureText(nama).width; ukur.font = `500 30px ${HURUF}`; const b = peranan ? ukur.measureText(peranan).width : 0, l = Math.ceil(Math.max(a, b)) + 60, t = peranan ? 116 : 72;
  return sprite(l, t, 0.0021, (x) => { x.fillStyle = 'rgba(18,22,27,.78)'; x.beginPath(); x.roundRect(0, 0, l, t, peranan ? 26 : 36); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `700 44px ${HURUF}`; x.fillText(nama, l / 2, peranan ? 42 : 38); if (peranan) { x.fillStyle = '#d5dde5'; x.font = `500 30px ${HURUF}`; x.fillText(peranan, l / 2, 86); } });
}
export function gelembung(teks) {
  ukur.font = `600 38px ${HURUF}`; const L = []; for (const p of String(teks).split('\n')) { let b = ''; for (const w of p.split(' ')) { const n = b ? `${b} ${w}` : w; if (b && ukur.measureText(n).width > 540) { L.push(b); b = w; } else b = n; } L.push(b); }
  const l = Math.ceil(Math.min(620, Math.max(...L.map((s) => ukur.measureText(s).width)))) + 56, t = L.length * 48 + 34;
  const s = sprite(l, t + 20, 0.0021, (x) => { x.fillStyle = 'rgba(255,253,249,.97)'; x.beginPath(); x.roundRect(0, 0, l, t, 24); x.fill(); x.beginPath(); x.moveTo(l / 2 - 16, t - 1); x.lineTo(l / 2 + 16, t - 1); x.lineTo(l / 2, t + 19); x.fill(); x.fillStyle = '#1d242b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 38px ${HURUF}`; L.forEach((v, i) => x.fillText(v, l / 2, 17 + 48 * (i + 0.5), 620)); });
  s.center.set(0.5, 0); s.renderOrder = 11; return s;
}

/** Tekstur kulit lelaki lebih perang daripada perempuan: watak NPC lelaki dicerahkan supaya setara. */
const cerahkan = (a, w) => { if (w.k !== 'L') return; a.objek.traverse((o) => { if (o.name === 'body') { const c = o.material.color; c.r *= 1.3; c.g *= 1.62; c.b *= 1.9; } }); };
/** Orang dengan antara muka tetap; badan dimuatkan di latar belakang. ringan: butiran rendah untuk penonton. */
export function orang(watak, { ringan = false } = {}) {
  const g = new T.Group(), pegang = [new T.Group(), new T.Group()], Q = { aksi: null, mula: 0, isyarat: null, isyaratHabis: 0, tampak: true, lompatN: 0 };
  let av = null, nama = null, kata = null, kataT = 0, versi = 0, mik = null, ry = 0, kerja = null, kw = 0, pen = null; const benih = Math.random() * 20;
  function pasangTangan(a) {
    ['Left', 'Right'].forEach((s, i) => { const h = a.tulang[s + 'Hand'], p = (n) => a.tulang[s + 'Hand' + n].position, t = p('Middle1').clone().multiplyScalar(0.86), lintang = p('Index1').clone().sub(p('Pinky1')).normalize(), k = p('Middle1').clone().normalize(), tapak = new T.Vector3().crossVectors(lintang, k).normalize(); if (tapak.dot(p('Thumb1')) < 0) tapak.negate();
      pegang[i].position.copy(t).addScaledVector(tapak, 0.032); pegang[i].quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), lintang); h.add(pegang[i]); });
  }
  function tetapkan(w) {
    const v = ++versi; beratur++; giliran = giliran.then(async () => {
      if (v !== versi) return; const a = av && av.k === w.k ? av : Object.assign(await avatarModular(w.k), { k: w.k }); if (v !== versi) { if (a !== av) a.buang(); return; }
      if (ringan) a.ringan(true); if (await a.pakai([w.kepala, w.baju]) === false) return; a.kulit(w.kulit); if (w.npc || w.cerah) cerahkan(a, w); if (w.npc) a.R.larang = 'belakang'; if (v !== versi) { if (a !== av) a.buang(); return; }
      if (a !== av) { av?.buang(); av = a; a.letak(0, 0, 0); g.add(a.objek); pasangTangan(a); if (w.spek) pasangSpek(a); }
      await new Promise((f) => setTimeout(f, 30));
    }).catch((e) => { console.warn('Avatar gagal dimuatkan', e); }).finally(() => { beratur--; }); return giliran;
  }
  function anim(dt, laju, t, bercakap = 0) {
    if (Q.aksi && laju > 0.5) Q.aksi = null;
    if (Q.isyarat && t > Q.isyaratHabis) Q.isyarat = null;
    const duduk = KERUSI.has(Q.aksi), tari = Q.aksi && !duduk ? Q.aksi : Q.isyarat, belok = Math.atan2(Math.sin(g.rotation.y - ry), Math.cos(g.rotation.y - ry)); ry = g.rotation.y;
    if (av) {
      av.R.meja = !!kerja || Q.aksi === 'duduk_kerusi'; av.R.sandaran = Q.aksi === 'duduk_sofa'; if (duduk) av.R.aksi = 'duduk'; else if (av.R.aksi === 'duduk') av.R.aksi = null;
      av.R.tari = tari && sahTari(tari) && av.R.aksi !== 'lompat' ? tari : null;
      if (IRAMA.has(av.TR.id) && av.R.tari === av.TR.id) av.TR.t = Math.max(0, t - Q.mula) - dt;
      kemasKerja(dt, t, duduk);
      av.kemas(dt, t, { laju: duduk ? 0 : laju, belok: Math.max(-0.6, Math.min(0.6, belok * 6)), bercakap: bercakap || (kata && kataT > 0.6) || Q.aksi === 'nyanyi' ? 1 : 0 });
      if (Q.aksi === 'nyanyi' && !mik) { mik = new T.Group(); const hitam = new T.MeshStandardMaterial({ color: '#1b1e22', roughness: 0.4, metalness: 0.4 }); mik.add(new T.Mesh(new T.CylinderGeometry(0.019, 0.013, 0.2, 16), hitam)); const k = new T.Mesh(new T.SphereGeometry(0.034, 20, 14), new T.MeshStandardMaterial({ color: '#c4cad0', roughness: 0.35, metalness: 0.9 })); k.position.y = 0.12; mik.add(k); pegang[1].add(mik); }
      if (mik) mik.visible = Q.aksi === 'nyanyi';
    }
    const tinggi = Q.aksi === 'tidur' ? 0.62 : Q.aksi === 'duduk_lantai' ? 1.08 : duduk ? 1.44 : 1.88; let y = tinggi + 0.1;
    if (nama) { nama.position.y = y; if (nama.visible) y += nama.scale.y / 2 + 0.03; }
    if (kata) { kata.position.y = y; if ((kataT -= dt) <= 0) { buangSprite(kata); kata = null; } else kata.material.opacity = Math.min(1, kataT / 0.4); }
  }
  /** Kerja di meja semasa duduk: menaip pada komputer riba atau menulis di atas kertas. kerja = { jenis: 'taip'|'tulis', x, y, z }. */
  function kemasKerja(dt, t, duduk) {
    if (!kerja || !av) return; kw = Math.max(0, Math.min(1, kw + dt * (duduk ? 1.1 : -2.6))); if (pen) pen.visible = kw > 0.6; if (!kw) { if (av.R.capai) av.R.capai = null; return; }
    const F = new T.Vector3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), X = new T.Vector3(-F.z, 0, F.x), K = new T.Vector3(kerja.x, kerja.y, kerja.z), u = t + benih, w = kw * kw * (3 - 2 * kw), di = (x, y, z) => K.clone().addScaledVector(X, x).addScaledVector(F, z).setY(K.y + y), arah = (x, y, z) => new T.Vector3(0, y, 0).addScaledVector(X, x).addScaledVector(F, z);
    if (kerja.jenis === 'taip') {
      const giat = T.MathUtils.smoothstep(Math.sin(u * 0.55) + 0.55 * Math.sin(u * 1.27), -0.75, -0.25), ketuk = (f) => giat * Math.max(0, Math.sin(u * 10.5 + f)) ** 2, tg = (e, f) => ({ w: 1, p: di(e * (0.088 + 0.012 * giat * Math.sin(u * 1.9 + f)), 0.062 - 0.012 * ketuk(f), -0.125 + 0.012 * Math.sin(u * 1.3 + f)), f: arah(-e * 0.18, -0.24 - 0.1 * ketuk(f), 1), t: arah(0, -1, -0.2), j: 0.24 + 0.14 * ketuk(f + 1.4) });
      av.R.capai = { w, tegak: 0.03, tunduk: 0.75, pandang: giat > 0.4 ? di(0, 0.13, 0.12) : di(0.1, 0.35, 0.6), Right: tg(1, 0), Left: tg(-1, 2.6) };
    } else {
      const b = (u / 3.1) % 1, s = b < 0.86 ? b / 0.86 : 1 - (b - 0.86) / 0.14, brs = (Math.floor(u / 3.1) % 6) * 0.017, tulis = b < 0.86 ? 1 : 0, gx = 0.0045 * Math.sin(u * 17) * tulis, gz = 0.006 * Math.sin(u * 13 + 1) * tulis;
      if (!pen) { pen = new T.Group(); const c = new T.Mesh(new T.CylinderGeometry(0.0042, 0.0042, 0.125, 10), new T.MeshStandardMaterial({ color: '#1d3557', roughness: 0.35 })), n = new T.Mesh(new T.ConeGeometry(0.0042, 0.016, 10), new T.MeshStandardMaterial({ color: '#c9a063', roughness: 0.3, metalness: 0.8 })); n.position.y = -0.07; n.rotation.x = Math.PI; pen.add(c, n); g.add(pen); }
      const hujung = di(-0.065 + 0.12 * s + gx, 0.004 + (tulis ? 0 : 0.014), 0.055 - brs + gz); av.R.capai = { w, tegak: 0.1, tunduk: 0.72, pandang: di(0, 0, 0.02), Right: { w: 1, p: hujung.clone().add(arah(0.055, 0.052, -0.105)), f: arah(-0.42, -0.42, 0.8), t: arah(-0.72, -0.62, -0.1), j: 0.5 }, Left: { w: 1, p: di(-0.155, 0.04, -0.075), f: arah(0.42, -0.14, 0.9), t: arah(0, -1, 0), j: 0.12 } };
      const batangPen = arah(0.3, 0.86, -0.42).normalize(); pen.position.copy(g.worldToLocal(hujung.clone().addScaledVector(batangPen, 0.078))); pen.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), batangPen.applyAxisAngle(new T.Vector3(0, 1, 0), -g.rotation.y));
    }
  }
  const sedia = tetapkan(watak);
  return {
    sedia,
    /** Capaian tangan ke titik dunia; null untuk berhenti (lihat avatar.js). */
    kerja(k) { kerja = k; },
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
