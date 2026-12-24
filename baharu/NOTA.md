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
