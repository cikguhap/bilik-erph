# Bilik e-RPH 2.0 (grafik baharu)

- 2.0.2: avatar menekan skrin hologram dengan jari telunjuk (`tekanHologram`, `kemasSentuhan`), kamera beralih ke sisi.

- Dilancarkan pada 24 Disember 2026: `index.html` ialah versi baharu; `baharu/index.html` hanya mengubah hala ke sana.
- Versi asal (sandaran, jangan padam): `lama/index.html` dan cabang `3d-asal`.
- Kembali kepada grafik asal: salin `lama/index.html` ke `index.html`, buang baris `<base href="../">` dan `noindex`, kemudian naikkan `VERSI` dalam `sw.js`.
- Naikkan `?v=` dalam `importmap` (`index.html`) setiap kali modul berubah.
- `src/susun.js`: ukuran bilik, pintu, subjek, Ketua Bidang dan kawasan jejak. `src/dunia.js`: semua ruang, bahan dan cahaya. `src/orang.js`: penyesuai avatar. `src/bilik.js`: pergerakan, hologram, perbualan, konsert, Aksi, sesi. `src/ikon.js`: ikon subjek.
- Avatar, tarian, pemilih watak dan rakan diimport daripada `/virtual-school/baharu/src/` (asal laman yang sama). Perubahan di sana turut menjejaskan bilik ini.
- Kualiti automatik berkongsi kunci `virtual-school-tahap` dengan lobi.

## 2.0.3
- Masuk bilik tidak lagi tersangkut: semua bahan, bilik dan ketua disediakan semasa memuat (`sediaBahan`, `panaskan`); `castShadow` lampu kekal.
- Tepi pintu tidak berkelip: bukaan dinding lebih lebar daripada bingkai.
- Guru di meja menaip atau menulis (`kerja` dalam `susun.js`), duduk tegak; NPC tidak meletak tangan ke belakang.
- Semua permukaan tempat duduk 0.42 m.

## 2.1.0

- Tangan mencapai: jari terbuka semula jadi, sebaris dengan lengan (`R.capai`: buka, ikut, sebaris, siku dalam avatar.js).
- Duduk: gaya rawak tanpa gerakan berbual (lelaki 4, perempuan 4; `DUDUK` dan `gayaDuduk` dalam avatar.js). `R.sandaran` = ada penyandar, `R.meja` = duduk bekerja.
- Kamera beralih ke hadapan semasa duduk di sofa.

## 2.0.4
- Berjalan 2.5 m/s tanpa joging; butang **Lari** di skrin (atau Shift) untuk berlari 4.4 m/s.
- Semua NPC berkulit cerah (`CERAH` dalam `susun.js`, `cerahkan` dalam `orang.js`); NPC wanita bertudung kecuali Teacher Martha.
- Petak lantai bercahaya semasa berjalan dibuang.

## 2.2.0 (menyentuh skrin dan fail)

- Menyentuh skrin dengan telunjuk, siku bengkok; avatar melangkah sedikit ke depan; skrin hologram subjek diturunkan 0.2 m.

## 2.3.0 (paparan hologram)

- Panel daripada skrin hologram menggunakan gaya hologram (index.html) dengan garisan imbasan dan pancaran (`gaya.css`); jangan timpa `#fail .kertas` dengan gaya gelap biasa.

## 2.10.0
- Daun pokok pasu dikurung di dalam bilik (`kurungDaun`).
- Buku dan fail lebih realistik (`rupa.js`).
- NPC boleh bersuara: klip MP3 dalam `virtual-school/baharu/suara/` (ElevenLabs, dijana awal; tiada kunci API di laman).
- Avatar berdiri lebih jauh dari skrin hologram dan menghulur tangan; zum skrin dikurangkan.

## 2.11.0
- Pentas konsert Bilik Bahasa menggunakan model Blender `aset/pentas.glb` (pelantar, latar, menara lampu, gelang kekuda, pembesar suara). Jana semula: `python3 alat/bina-pentas.py aset/pentas.glb` (perlukan `pip install bpy`), kemudian mampatkan: `npx gltfpack -i aset/pentas.glb -o aset/pentas.glb -kn -km -cc`.
- Bentuk asas lama kekal dalam `bilik.js` sebagai sandaran jika fail model gagal dimuatkan.
- Pancaran lampu sorot dipudarkan supaya penyanyi lebih jelas.
