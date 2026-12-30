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
  const g = new T.Group(), pegang = [new T.Group(), new T.Group()], Q = { aksi: null, mula: 0, isyarat: null, isyaratHabis: 0, tampak: true, lompatN: 0, pandang: 0 };
  let av = null, nama = null, kata = null, kataT = 0, versi = 0, mik = null, ry = 0, kerja = null, kw = 0, pen = null, bual = null, kb = 0, bentang = null, kp = 0, nota = null; const benih = Math.random() * 20;
  function pasangTangan(a) {
    ['Left', 'Right'].forEach((s, i) => { const h = a.tulang[s + 'Hand'], p = (n) => a.tulang[s + 'Hand' + n].position, t = p('Middle1').clone().multiplyScalar(0.86), lintang = p('Index1').clone().sub(p('Pinky1')).normalize(), k = p('Middle1').clone().normalize(), tapak = new T.Vector3().crossVectors(lintang, k).normalize(); if (tapak.dot(p('Thumb1')) < 0) tapak.negate();
      pegang[i].position.copy(t).addScaledVector(tapak, 0.032); pegang[i].quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), lintang); h.add(pegang[i]); });
  }
  function tetapkan(w) {
    const v = ++versi; beratur++; giliran = giliran.then(async () => {
      if (v !== versi) return; const a = av && av.k === w.k ? av : Object.assign(await avatarModular(w.k), { k: w.k }); if (v !== versi) { if (a !== av) a.buang(); return; }
      if (ringan) a.ringan(true); if (await a.pakai([w.kepala, w.baju], w.kasut, w.wajah) === false) return; a.kulit(w.kulit); if (w.npc || w.cerah) cerahkan(a, w); if (w.npc) { a.R.larang = 'belakang'; a.R.sopan = 1; } if (v !== versi) { if (a !== av) a.buang(); return; }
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
      kemasKerja(dt, t, duduk); kemasBentang(dt, t, duduk);
      av.kemas(dt, t, { laju: duduk ? 0 : laju, belok: Math.max(-0.6, Math.min(0.6, belok * 6)), pandang: Q.pandang, bercakap: bercakap || bual?.cakap || bentang?.cakap || (kata && kataT > 0.6) || Q.aksi === 'nyanyi' ? 1 : 0 });
      if (Q.aksi === 'nyanyi' && !mik) { mik = new T.Group(); const hitam = new T.MeshStandardMaterial({ color: '#1b1e22', roughness: 0.4, metalness: 0.4 }); mik.add(new T.Mesh(new T.CylinderGeometry(0.019, 0.013, 0.2, 16), hitam)); const k = new T.Mesh(new T.SphereGeometry(0.034, 20, 14), new T.MeshStandardMaterial({ color: '#c4cad0', roughness: 0.35, metalness: 0.9 })); k.position.y = 0.12; mik.add(k); pegang[1].add(mik); }
      if (mik) mik.visible = Q.aksi === 'nyanyi';
    }
    const tinggi = Q.aksi === 'tidur' ? 0.62 : Q.aksi === 'duduk_lantai' ? 1.08 : duduk ? 1.44 : 1.88; let y = tinggi + 0.1;
    if (nama) { nama.position.y = y; if (nama.visible) y += nama.scale.y / 2 + 0.03; }
    if (kata) { kata.position.y = y; if ((kataT -= dt) <= 0) { buangSprite(kata); kata = null; } else kata.material.opacity = Math.min(1, kataT / 0.4); }
  }
  // ---------- Berpaling: badan (bersama kerusi), dada dan kepala berkongsi pusingan ----------
  const HD = { badan: 0, dada: 0, yaw: 0, tunduk: 0, mula: false }, lembut = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k)), had = (x, m) => Math.max(-m, Math.min(m, x));
  /** Sudut dikira dari titik T_ dan dilembutkan sebagai sudut, jadi pandangan sentiasa beralih melalui hadapan dan leher tidak pernah terpulas ke belakang. */
  function hadap(dt, T_, { badan = 0, dada = 0.42, turun = 0.62, naik = 0.26 } = {}) {
    const asas = kerja?.yaw ?? g.rotation.y, dx = T_.x - g.position.x, dz = T_.z - g.position.z, th = had(Math.atan2(Math.sin(Math.atan2(dx, dz) - asas), Math.cos(Math.atan2(dx, dz) - asas)), 1.7), b = had(th * 0.45, badan), d = had((th - b) * 0.45, dada), y = had(th - b, Math.abs(d) + 0.6), mata = KERUSI.has(Q.aksi) ? 1.2 : 1.6, p = Math.atan2(mata - T_.y, Math.max(0.35, Math.hypot(dx, dz)));
    // Pegas redaman genting: pusingan bermula dan berhenti perlahan, laju terhad; badan mula sedikit lewat daripada kepala
    const alun = (n, mahu, masa, maks) => { if (!HD.mula) { HD[n] = mahu; HD['v' + n] = 0; return; } const w = 2 / masa, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), c = had(HD[n] - mahu, maks * masa), tj = HD[n] - c, q = ((HD['v' + n] || 0) + w * c) * dt; HD['v' + n] = ((HD['v' + n] || 0) - w * q) * e; HD[n] = tj + (c + q) * e; };
    alun('badan', b, 0.85, 0.8); alun('dada', d, 0.65, 0.8); alun('yaw', y, 0.5, 1.5); alun('tunduk', p > 0 ? Math.min(turun, p * 0.72) : -Math.min(naik, -p * 0.9), 0.5, 1.2); HD.mula = true; if (kerja?.yaw != null) g.rotation.y = kerja.yaw + HD.badan;
    return { yaw: HD.yaw, dada: HD.dada, tunduk: HD.tunduk };
  }
  /** Kerja di meja semasa duduk: menaip pada komputer riba atau menulis di atas kertas. kerja = { jenis: 'taip'|'tulis', x, y, z, yaw? }. yaw: arah asal tempat duduk; diberi jika badan boleh berpusing bersama kerusi. */
  function kemasKerja(dt, t, duduk) {
    kb = Math.max(0, Math.min(1, kb + dt * (bual ? 1.1 : -0.9))); if (!kerja || !av) return; kw = Math.max(0, Math.min(1, kw + dt * (duduk ? (kp ? 0 : 1.1) : -2.6)));
    const yw = kerja.yaw ?? (duduk || !kerja.arah ? (kerja.arah = g.rotation.y) : kerja.arah), F = new T.Vector3(Math.sin(yw), 0, Math.cos(yw)), X = new T.Vector3(-F.z, 0, F.x), K = new T.Vector3(kerja.x, kerja.y, kerja.z), u = t + benih, w = kw * kw * (3 - 2 * kw), di = (x, y, z) => K.clone().addScaledVector(X, x).addScaledVector(F, z).setY(K.y + y), arah = (x, y, z) => new T.Vector3(0, y, 0).addScaledVector(X, x).addScaledVector(F, z);
    if (!kw && av.R.capai && !kp) av.R.capai = null;
    if (kerja.jenis === 'taip') { if (!kw) return;
      const giat = T.MathUtils.smoothstep(Math.sin(u * 0.55) + 0.55 * Math.sin(u * 1.27), -0.75, -0.25), ketuk = (f) => giat * Math.max(0, Math.sin(u * 10.5 + f)) ** 2, tg = (e, f) => ({ w: 1, p: di(e * (0.088 + 0.012 * giat * Math.sin(u * 1.9 + f)), 0.062 - 0.012 * ketuk(f), -0.125 + 0.012 * Math.sin(u * 1.3 + f)), f: arah(-e * 0.18, -0.24 - 0.1 * ketuk(f), 1), t: arah(0, -1, -0.2), j: 0.24 + 0.14 * ketuk(f + 1.4) });
      av.R.capai = { w, tegak: 0.03, tunduk: 0.75, pandang: giat > 0.4 ? di(0, 0.13, 0.12) : di(0.1, 0.35, 0.6), Right: tg(1, 0), Left: tg(-1, 2.6) }; return;
    }
    if (!pen) { pen = new T.Group(); const kayu = new T.MeshStandardMaterial({ color: '#1d3557', roughness: 0.4 }), a = (r1, r2, h, y, m, n = 6) => { const c = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), m); c.position.y = y; pen.add(c); }; a(0.0037, 0.0037, 0.128, 0.081, kayu); a(0.0037, 0.0011, 0.014, 0.01, new T.MeshStandardMaterial({ color: '#d9b083', roughness: 0.8 }), 10); a(0.0011, 0.0003, 0.004, 0.002, new T.MeshStandardMaterial({ color: '#22262b', roughness: 0.5 }), 8); a(0.0038, 0.0038, 0.008, 0.148, new T.MeshStandardMaterial({ color: '#c4cad0', roughness: 0.3, metalness: 0.9 }), 12); a(0.0036, 0.0036, 0.009, 0.156, new T.MeshStandardMaterial({ color: '#c9605c', roughness: 0.9 }), 12); g.add(pen); }
    // Menulis: tangan bergerak bersama mata pensel; huruf kecil naik turun, kemudian beralih ke baris seterusnya
    const b = (u / 3.4) % 1, s = b < 0.86 ? b / 0.86 : 1 - (b - 0.86) / 0.14, brs = (Math.floor(u / 3.4) % 6) * 0.015, kbL = kb * kb * (3 - 2 * kb), giat = (b < 0.86 ? 1 : 0) * (1 - kbL), P_ = av.pensel, tulisF = arah(-P_.f.x, P_.f.y, P_.f.z), tulisT = arah(-P_.t.x, P_.t.y, P_.t.z);
    const mata = di(-0.065 + 0.12 * s + 0.0028 * Math.sin(u * 16) * giat, 0.0035 + (giat || kbL ? 0 : 0.01), 0.045 - brs + 0.0045 * Math.sin(u * 12.3 + 1) * giat).lerp(di(0.05, 0.0035, -0.085), kbL);
    const kanan = { w: 1, p: mata.clone().sub(P_.letak(tulisF, tulisT).tip), f: tulisF, t: tulisT, j: 0.4, pensel: 1, siku: 0.75 }, kiri = { w: 1, p: di(-0.19, 0.034, -0.05).lerp(di(-0.14, 0.036, -0.13), kbL), f: arah(0.5, -0.1, 0.86), t: arah(0, -1, 0), j: 0.14 }; let C = null;
    if (kw) { if (kbL && bual?.tumpu) berbincang(dt, u, kbL, di, arah, kanan, kiri); else ck = lembut(ck, 0, 3, dt); const jauh = bual?.tumpu; C = av.R.capai = { w, tegak: 0.1 - 0.07 * kbL, hala: jauh ? hadap(dt, jauh, { badan: kerja.yaw != null ? 0.6 : 0 }) : hadap(dt, di(0, 0, 0.02), { badan: 0, turun: 0.68 }), Right: kanan, Left: kiri }; if (jauh) C.hala.tunduk += (1 - ck) * 0.07 * Math.max(0, Math.sin(u * 0.7)) ** 6 * Math.sin(u * 5); }
    // Pensel melekat pada tangan; apabila watak bangun, pensel terletak di atas kertas
    const L = P_.letak(kanan.f, kanan.t), baring = 1 - T.MathUtils.smoothstep(kw, 0.55, 0.95), sebenar = C && kw > 0.98 ? av.tulang.RightHand.getWorldPosition(new T.Vector3()).sub(kanan.p).clampLength(0, 0.4) : new T.Vector3(); if (sebenar.length() < 0.012) sebenar.set(0, 0, 0);      // pensel sentiasa bersama tangan walaupun sasaran di luar capaian
    const hj = kanan.p.clone().add(sebenar).add(L.tip).lerp(di(0.05, 0.0045, -0.03), baring), ar = L.atas.lerp(arah(0.45, 0, 0.89), baring).normalize(); pen.visible = true; pen.position.copy(g.worldToLocal(hj)); pen.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), ar.applyAxisAngle(new T.Vector3(0, 1, 0), -g.rotation.y));
  }
  const nyata = (o) => (o ? T.MathUtils.smoothstep(Math.sin(o * 0.83) + 0.6 * Math.sin(o * 2.07), -0.9, 0.1) : 0); let ck = 0;
  /** Berbincang semasa duduk: tangan penutur (masih memegang pensel) bergerak kecil; pendengar merehatkan kedua-dua tangan di atas meja. */
  function berbincang(dt, u, k, di, arah, kanan, kiri) {
    ck = lembut(ck, bual?.cakap ? 1 : 0, 3, dt); const n = ck * nyata(u) * k, a = Math.sin(u * 2.3), b = Math.sin(u * 1.7 + 1), m = n * T.MathUtils.smoothstep(Math.sin(u * 0.61), 0.1, 0.7);
    kanan.p.lerp(di(0.16, 0.16 + 0.03 * a, -0.1 + 0.03 * b), n); kanan.f.lerp(arah(-0.35, 0.3 + 0.1 * a, 0.85), n).normalize(); kanan.t.lerp(arah(-0.8, -0.25, -0.1), n).normalize();
    kiri.p.lerp(di(-0.18, 0.15 + 0.03 * b, -0.1), m); kiri.f.lerp(arah(0.15, 0.4, 0.88), m).normalize(); kiri.t.lerp(arah(0.7, 0.2, 0), m).normalize();
  }
  /** Membentang sambil berdiri: tangan kiri memegang helaian nota, tangan kanan memberi isyarat kecil, mata bergilir antara nota dan hadirin. */
  function kemasBentang(dt, t, duduk) {
    kp = Math.max(0, Math.min(1, kp + dt * (bentang && !duduk && !kw ? 1.2 : -2.2))); if (nota) nota.visible = kp > 0.02; if (!kp || !av) return;
    const w = kp * kp * (3 - 2 * kp), u = t + benih, F = new T.Vector3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), X = new T.Vector3(-F.z, 0, F.x), di = (x, y, z) => g.position.clone().addScaledVector(X, x).addScaledVector(F, z).setY(y), arah = (x, y, z) => new T.Vector3(0, y, 0).addScaledVector(X, x).addScaledVector(F, z);
    if (!nota) { const c = document.createElement('canvas'); c.width = 210; c.height = 297; const x = c.getContext('2d'); x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, 210, 297); x.fillStyle = '#1d3557'; x.fillRect(22, 24, 120, 12); x.fillStyle = 'rgba(40,48,60,.55)'; for (let i = 0; i < 14; i++) x.fillRect(22, 56 + i * 16, 120 + (i * 37) % 48, 5); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; nota = new T.Group(); const j = new T.Mesh(new T.PlaneGeometry(0.2, 0.283), new T.MeshStandardMaterial({ map: m, roughness: 0.9 })), k = new T.Mesh(j.geometry, new T.MeshStandardMaterial({ color: '#f6f4ec', roughness: 0.9 })); k.rotation.y = Math.PI; nota.add(j, k); g.add(nota); }
    ck = lembut(ck, bentang?.cakap ? 1 : 0, 3, dt);
    const lihatNota = Math.sin(u * 0.95) > 0.62, n = ck * nyata(u), a = Math.sin(u * 2.1), goyang = 0.006 * Math.sin(u * 1.2), pn = di(-0.09, 1.17 + goyang, 0.36);
    av.R.capai = { w, hala: hadap(dt, lihatNota || !bentang?.tumpu ? pn : bentang.tumpu, { badan: 0.3, dada: 0.32, turun: 0.5 }), Left: { w: 1, p: di(-0.17, 1.085 + goyang, 0.255), f: arah(0.45, 0.3, 0.84), t: arah(0.35, 0.86, -0.36), j: 0.42, siku: 0.35 }, Right: { w: 1, p: di(0.2 + 0.03 * n, 1.0 + n * (0.12 + 0.045 * a), 0.24 + 0.08 * n), f: arah(-0.35 + 0.5 * n, 0.12 + 0.35 * n, 0.88), t: arah(-0.55, -0.45 + 1.1 * n, -0.1), j: 0.24, siku: 0.4 } };
    nota.position.copy(g.worldToLocal(pn.clone())); nota.rotation.set(-0.72, Math.PI, 0, 'YXZ'); nota.scale.setScalar(Math.max(0.01, Math.min(1, kp * 3)));
  }
  const sedia = tetapkan(watak);
  return {
    sedia,
    /** Capaian tangan ke titik dunia; null untuk berhenti (lihat avatar.js). */
    kerja(k) { kerja = k; },
    /** Berbincang di meja: { tumpu: Vector3, cakap } atau null untuk kembali menulis. */
    bual(b) { bual = b; },
    /** Membentang sambil berdiri: { tumpu, cakap } atau null. */
    bentang(b) { bentang = b; },
    /** Pusingan badan semasa daripada arah asal tempat duduk; kerusi mengikut sudut ini. */
    pusingan: () => HD.badan,
    capai(k) { if (av) av.R.capai = k; },
    /** Sudut kepala menoleh (radian) ke arah pengguna, relatif kepada badan. */
    pandang(a) { Q.pandang = a || 0; },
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
