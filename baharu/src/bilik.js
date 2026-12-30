// Bilik e-RPH (grafik baharu): pergerakan, hologram subjek, Ketua Bidang, konsert Sir Azwan, Aksi, rakan guru dan sesi.
// Logik asal dikekalkan; dunia (dunia.js), avatar (orang.js) dan pelukis ialah versi realistik Virtual School.
import { Quaternion, Scene, Group, Mesh, Color, Vector2, Vector3, Raycaster, MathUtils, PerspectiveCamera, WebGLRenderer, WebGLRenderTarget, HalfFloatType, PCFSoftShadowMap, ACESFilmicToneMapping, SRGBColorSpace, CanvasTexture, AdditiveBlending, DoubleSide, PointLight, SpotLight, MeshBasicMaterial, MeshStandardMaterial, BoxGeometry, PlaneGeometry, CircleGeometry, RingGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { LAJU_JALAN, LAJU_LARI, KEPALA, PAKAIAN } from '/virtual-school/baharu/src/avatar.js';
import { TARI, LUCU, sahTari } from '/virtual-school/baharu/src/tari.js';
import { wataktersimpan, kongsiWatak, pemilihWatak } from '/virtual-school/baharu/src/watak.js';
import { ucap, henti as hentiSuara, gelembungBersuara } from '/virtual-school/baharu/src/suara.js';
import { sapa, ialahMurid } from '/virtual-school/baharu/src/sapaan.js';
import { buatRakan } from '/virtual-school/baharu/src/rakan.js';
import { CERAH, TINGGI, BIDANG, BILIK, SUBJEK, KETUA, keDunia, bilikDi, boleh, laluanKe } from './susun.js';
import { HURUF, bahan, kotak, silinder, kump, satah, tambah, bahanBiasa, kanvas, cahayaBulat } from './alat3d.js';
import { orang, sedangMuat } from './orang.js';
import { bina } from './dunia.js';

const AUTO_ERPH = 'https://cikguhap.github.io/auto-erph/', MULA = { x: 0, z: 7.4 }, TELEFON = matchMedia('(pointer: coarse)').matches;
// Kilauan melampau (Infinity/NaN) pada satu piksel akan menggelapkan seluruh skrin melalui bloom; hadkan sebelum itu.
const HAD_CAHAYA = { uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 u;void main(){vec4 c=texture2D(tDiffuse,u);if(isnan(c.r)||isnan(c.g)||isnan(c.b)||isinf(c.r)||isinf(c.g)||isinf(c.b))c=vec4(vec3(0.),1.);gl_FragColor=vec4(clamp(c.rgb,0.,30.),1.);}' };
const TARIAN = new Set([...TARI.map((x) => x[0]), ...Object.keys(LUCU)]);
const bacaJson = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const profil = bacaJson('sekolah-maya-profil') || {}, KUNCI_WATAK = `virtual-school-watak:${profil.id || 'tetamu'}`, ingatTahap = bacaJson('virtual-school-tahap');
let watak = wataktersimpan(KUNCI_WATAK, profil.peranan).pilihan, tahap = ingatTahap && Date.now() - ingatTahap.m < 7 * 864e5 ? Math.max(0, Math.min(3, ingatTahap.t | 0)) : TELEFON ? 2 : 3;
let komposer = null, isi = null, rakan = null, sebelumPilih = null, mulaX = 0; const kiraan = { n: 0, jum: 0, rehat: 3, laju: 0, naik: 0 }, TAHAP_ASAL = TELEFON ? 2 : 3;
const pemilih = pemilihWatak({ cuba: (p) => pemain.tetapkan(p), simpan(p) { watak = { ...p }; try { localStorage.setItem(KUNCI_WATAK, JSON.stringify(p)); } catch { /* storan disekat */ } kongsiWatak(p); }, tutup: () => tamatWatak() });

function rawakTanpaUlang(i) {
  let t = -1;
  return () => {
    let e = Math.floor(Math.random() * i.length);
    return i.length > 1 && e === t && (e = (e + 1 + Math.floor(Math.random() * (i.length - 1))) % i.length), t = e, i[e];
  };
}
function cariSubjek(i) {
  let t = null, e = 0;
  for (let [n, s] of Object.entries(SINONIM)) for (let r of s) r.length > e && i.includes(" " + r + " ") && (t = n, e = r.length);
  return t;
}
function jawabKetua(i, t, e) {
  let n = DIALOG[i], s = KETUA.find((c) => c.id === i), r = normal(t), a = n.hias || ((c) => c), o = (c) => c.test(r), l = cariSubjek(r);
  if (l) {
    let c = Object.keys(SUBJEK).find((h) => SUBJEK[h].includes(l));
    if (c === s.bilik) return { teks: a(n.subjek(l)), butang: [{ label: "Buka hologram " + l, subjek: l, bilik: c }] };
    let u = KETUA.find((h) => h.bilik === c);
    return { teks: a(n.lainBilik(l, NAMA_BILIK[c], u.nama)), butang: [{ label: "Pergi ke hologram " + l, subjek: l, bilik: c }] };
  }
  return o(n.kataKhas) ? n.khas.pilih ? { teks: n.khas.pilih, butang: [], lagu: 1 } : { teks: n.khas.ambil(), butang: [] } : o(/ auto| rph | rancang| bina| templat/) ? { teks: a(n.auto), butang: [{ label: "Buka Auto eRPH", pautan: "auto" }] } : o(/ folder| simpan| drive| fail /) ? { teks: a(e.folder ? n.folder : n.folderTiada), butang: e.folder ? [{ label: "Folder eRPH saya", pautan: "folder" }] : [] } : o(/ log keluar| keluar| logout/) ? { teks: a(n.keluar), butang: [] } : o(/ hologram| cara| bagaimana| macam mana| guna| tolong| bantu/) ? { teks: a(n.bantuan), butang: [] } : o(/ terima kasih| tq | thank/) ? { teks: n.terima, butang: [] } : o(/ apa khabar| sihat| hai | hi | hello| helo| assalamualaikum| salam /) ? { teks: n.khabar, butang: [] } : o(/ siapa| nama | subjek /) ? { teks: a(n.siapa), butang: [] } : o(/ sembang| borak| cerita| tahu/) ? { teks: n.sembang(), butang: [] } : { teks: n.tiada, butang: [] };
}
let NAMA_BILIK, LIRIK, SEMANGAT, SEMANGAT_STEM, CERITA, NASIHAT, DIALOG, SINONIM, normal;
  NAMA_BILIK = { bahasa: "Bilik Bahasa", stem: "Bilik STEM", votek: "Bilik Votek", kemanusiaan: "Bilik Kemanusiaan" }, LIRIK = [`\u{1F3B5} Sebelum fajar menyapa jendela,
rancangan pengajaran harian kususun perlahan,
setiap langkah kutulis dengan doa,
agar setiap murid pulang dengan harapan.

Di kelas yang sunyi aku berdiri,
rancangan pengajaran harian setia menemani,
bila murid tersenyum, lelahku reda sendiri,
kasihku untuk mereka kekal abadi. \u{1F3B5}`, `\u{1F3B5} Kapal kecil di Semporna,
belayar tenang membelah ombak;
Rancangan Pengajaran Harian ringkas tapi bermakna,
kelas ceria, murid pun galak.

Pulau Mabul airnya jernih,
ikan berenang di celah karang;
mengajar ikhlas, hati pun bersih,
anak bangsa makin cemerlang. \u{1F3B5}`, `\u{1F3B5} Buka folder, simpan dulu,
Rancangan Pengajaran Harian jangan dibiar tertangguh;
esok pagi tak perlu terburu,
hati lapang, semangat pun teguh.

Secawan kopi di waktu senja,
fail tersusun, kerja selesai;
rancangan rapi memudahkan kerja,
pulang ke rumah, hati pun santai. \u{1F3B5}`, `\u{1F3B5} Kata nama, kata kerja,
tatabahasa kita susun;
Rancangan Pengajaran Harian siap tanpa berlengah,
cikgu senyum sepanjang tahun.

Ayat aktif, ayat pasif,
imbuhan tepat kita gunakan;
murid berani, minda kreatif,
bahasa ibunda kita muliakan. \u{1F3B5}`, `\u{1F3B5} Good morning, class, let's start today,
with plans in hand we lead the way;
learn a little, laugh a lot,
that's the lesson Sir has got!

Read the story, write it clear,
every voice is welcome here;
step by step and day by day,
we grow together all the way! \u{1F3B5}`], SEMANGAT = ["Teruskan, cikgu. Anda sedang membuat perubahan!", "Satu langkah kecil hari ini ialah kemajuan besar esok.", "Anda sudah buat yang terbaik. Saya bangga dengan anda!", "Ingat, setiap pakar dahulunya seorang pemula.", "Usaha anda hari ini akan dikenang oleh murid anda.", "Jangan berhenti sekarang, anda hampir sampai!"], SEMANGAT_STEM = ["Setiap RPH yang anda siapkan ialah peta untuk minda murid. Teruskan, cikgu!", "Formula kejayaan mudah sahaja: sedikit usaha setiap hari, ditambah sabar, didarab dengan doa.", "Hari yang penat pun tetap bermakna. Murid belajar daripada kesungguhan anda.", "Eksperimen yang gagal pun memberi data. Begitu juga dalam mengajar: setiap cubaan ialah pelajaran.", "Anda tidak perlu sempurna untuk bermula, tetapi anda perlu bermula untuk menjadi hebat!"], CERITA = ["Semalam saya ajar murid buat kek. Keknya tak naik, tapi semangat murid naik tinggi! Itu pun kira berjaya, kan? \u{1F604}", "Pernah sekali saya cari pemutar skru satu jam. Rupa-rupanya ada di poket baju saya sendiri. Hahaha! \u{1F604}", 'Murid saya tanya, "Cikgu, kenapa cikgu selalu senyum?" Saya jawab, "Sebab senyum tak perlu caj bateri!" \u{1F601}', "Masa kelas jahitan, seorang murid jahit kain pada seluarnya sendiri. Kami ketawa sampai lupa waktu rehat! \u{1F606}", 'Saya cuba kod program pertama dulu, keluar "Hello World" pun saya rasa macam menang piala! \u{1F604}'], NASIHAT = ["Tarik nafas perlahan-lahan. Siapkan satu RPH dahulu, kemudian rehat sebentar. Kerja yang sedikit tetapi konsisten itu lebih baik.", "Jika hari terasa sibuk, tulis tiga perkara yang paling penting sahaja. Yang lain boleh menunggu.", "Minum air dan pandang ke luar tingkap seketika. Fikiran yang rehat lebih mudah mencari idea.", "Tidak mengapa jika RPH belum sempurna. Yang penting, ia membantu murid anda belajar hari ini.", "Sejarah mengajar kita bahawa perubahan besar berlaku sedikit demi sedikit. Begitu juga kerja kita."], DIALOG = { azwan: { sapaan: (i) => `Selamat datang ke Bilik Bahasa, ${i}! Saya Sir Azwan. Mahu bina RPH hari ini, atau mahu dengar saya menyanyi dulu?`, gelembung: rawakTanpaUlang(["\u{1F3B5} Selamat datang ke Bilik Bahasa!", "\u{1F3B5} La la la\u2026 Masuk, masuk!", "Hello! Ready to plan? \u{1F3B5}"]), tepuk: rawakTanpaUlang(["Wah, ikut irama! \u{1F3B5}", "Rentak yang cantik! \u{1F3B5}", "Bravo! Encore! \u{1F44F}"]), khas: { label: "Nyanyikan sesuatu", pilih: "Mahu saya nyanyi lagu yang mana? Pilih satu, setiap lagu ada jenis iramanya sendiri. \u{1F3B5}", main: (j) => {
    Nyanyi(j);
    return "\u{1F3A4} **" + (window.Bunyi ? Bunyi.gaya[j] : "Lagu " + (j + 1)) + "**" + (window.Bunyi && Bunyi.jenis ? " (" + Bunyi.jenis[j] + ")" : "") + "\n" + LIRIK[j];
  }, ambil: (() => {
    let f = rawakTanpaUlang(LIRIK);
    return () => {
      let k = f(), j = LIRIK.indexOf(k);
      Nyanyi(j);
      return "\u{1F3A4} **" + (window.Bunyi ? Bunyi.gaya[j] : "Lagu " + (j + 1)) + "**\n" + k;
    };
  })() }, sembang: rawakTanpaUlang(["Tahukah anda? Bahasa Melayu ialah salah satu bahasa yang paling ramai penuturnya di Asia Tenggara. Bangga, kan?", "Saya selalu mula kelas dengan satu pantun. Murid yang mengantuk pun terus segar!", "Kalau buntu idea aktiviti, cuba main peranan. Murid suka berlakon, dan bahasa mereka jadi lebih hidup.", "Reading a little every day keeps the vocabulary growing. Saya baca satu cerpen setiap malam.", "Rahsia suara merdu? Minum air suam dan\u2026 banyakkan berlatih di bilik air! \u{1F3B5}"]), pilihSubjek: "Bilik Bahasa ada tiga subjek. Pilih satu, dan saya iringi dengan irama! \u{1F3B5}", auto: "Tekan **Buka Auto eRPH**. Isi subjek, kelas dan tarikh, kemudian salin RPH anda. Mudah, macam rangkap empat baris! \u{1F3B5}", folder: "Tekan **Folder eRPH saya**. Folder itu hanya untuk anda, jadi simpan RPH di situ ya. \u{1F3B5} Simpan rapi, cari pun senang\u2026 \u{1F3B5}", folderTiada: "Alamak, pautan folder anda belum direkodkan. Sila hubungi pentadbir, nanti kita nyanyi lagu gembira bersama! \u{1F3B5}", subjek: (i) => `${i}? Pilihan yang merdu! Tekan butang di bawah, saya bawa anda ke hologram ${i}. Selepas itu pilih Auto eRPH atau folder anda. \u{1F3B5}`, bantuan: "Caranya senang sahaja: tekan hologram subjek di dinding bertentangan dengan meja saya, kemudian pilih **Buka Auto eRPH** untuk membina RPH, atau **Buka folder e-RPH saya** untuk menyimpannya. \u{1F3B5} Tekan, pilih, siap! \u{1F3B5}", keluar: "Untuk keluar, tekan **Log keluar** di penjuru kanan atas. Jumpa lagi, semoga hari anda berirama! \u{1F3B5}", khabar: "Khabar baik, alhamdulillah! Suara pun sihat hari ini. \u{1F3B5} Anda pula bagaimana?", terima: "Sama-sama! \u{1F3B5} Terima kasih kerana sudi singgah di Bilik Bahasa.", siapa: "Saya Sir Azwan, ketua bidang Bahasa. Kerja saya membantu RPH Bahasa Melayu, Bahasa Inggeris dan Kesusasteraan Melayu Komunikatif, dan kadang-kadang menyanyi sedikit. \u{1F3B5}", tiada: "Hmm, saya kurang faham. Cuba taip kata kunci seperti **auto**, **folder**, **Bahasa Melayu** atau **nyanyi**. \u{1F3B5}", lainBilik: (i, t, e) => `${i} ada di ${t}, bersama ${e}. Tekan butang di bawah, saya hantar anda ke sana dengan sebuah lagu! \u{1F3B5}`, kataKhas: /nyanyi|lagu|menyanyi|song|sing/ }, ruslina: { sapaan: (i) => `Salam sejahtera dan selamat datang ke Bilik STEM, ${i}. Saya Cikgu Ruslina. Enam subjek terpapar pada hologram di dinding bertentangan dengan meja saya. Apa yang boleh saya bantu?`, gelembung: rawakTanpaUlang(["Selamat datang! Anda boleh! \u{1F4AA}", "Hari yang baik untuk belajar!", "Selamat datang ke Bilik STEM!"]), tepuk: rawakTanpaUlang(["Bagus! Bersenam pun penting! \u{1F4AA}", "Hebat! Tenaga positif!", "Teruskan, anda bertenaga hari ini!"]), khas: { label: "Kata semangat", ambil: rawakTanpaUlang(SEMANGAT_STEM) }, sembang: rawakTanpaUlang(["Tahukah anda? Otak kita menggunakan kira-kira 20% tenaga badan. Jadi makan sarapan sebelum mengajar, ya.", 'Saya suka mulakan kelas Sains dengan satu soalan "Mengapa?". Rasa ingin tahu ialah enjin pembelajaran.', "Dalam Matematik, kesilapan ialah guru yang baik. Saya minta murid terangkan di mana mereka tersilap.", "Fizik ada di mana-mana: semasa kita berjalan, menolak pintu, malah semasa minum kopi.", "Saya simpan satu jurnal kecil: apa yang berjaya dalam kelas hari ini. Sangat membantu semasa menulis RPH."]), pilihSubjek: "Pilih subjek anda. Setiap satu ialah peluang untuk mencetuskan minat murid.", auto: "Auto eRPH menyusun objektif dan aktiviti mengikut format sekolah. Tekan **Buka Auto eRPH**, isi butiran, kemudian semak sebelum menyimpan.", folder: "Tekan **Folder eRPH saya** untuk membuka folder peribadi anda di Google Drive. Simpan setiap RPH di situ supaya mudah dicari.", folderTiada: "Pautan folder anda belum direkodkan. Sila hubungi pentadbir. Sementara itu, anda masih boleh membina RPH dengan Auto eRPH.", subjek: (i) => `Baik, ${i}. Tekan butang di bawah, saya bawa anda ke hologramnya. Selepas itu pilih Auto eRPH untuk membina RPH, atau folder untuk menyimpannya.`, bantuan: "Langkahnya: (1) tekan hologram subjek, (2) pilih **Buka Auto eRPH** untuk membina RPH, (3) simpan dalam **folder e-RPH** anda.", keluar: "Tekan **Log keluar** di penjuru kanan atas apabila selesai. Terima kasih atas usaha anda hari ini.", khabar: "Alhamdulillah, sihat dan bersemangat! Terima kasih bertanya.", terima: "Sama-sama. Saya gembira dapat membantu.", siapa: "Saya Cikgu Ruslina, ketua bidang STEM. Saya membantu RPH Matematik, Sains, Biologi, Fizik, Kimia dan Matematik Tambahan.", tiada: "Saya belum jumpa jawapan untuk itu. Cuba taip kata kunci seperti **auto**, **folder**, **Fizik** atau **semangat**.", lainBilik: (i, t, e) => `${i} ada di ${t}, bersama ${e}. Tekan butang di bawah untuk ke sana.`, kataKhas: /semangat|motivasi|inspirasi|penat|letih/, hias: (() => {
    let i = rawakTanpaUlang(SEMANGAT);
    return (t) => t + " " + i();
  })() }, sapiullah: { sapaan: (i) => `Haa, selamat datang, ${i}! \u{1F604} Saya Cikgu Sapiullah. Bilik Votek ni bilik orang rajin bertukang, termasuklah bertukang RPH!`, gelembung: rawakTanpaUlang(["Haa, masuk, masuk! \u{1F604}", "Selamat datang ke Bilik Votek! \u{1F604}", "Wah, ada tetamu! \u{1F601}"]), tepuk: rawakTanpaUlang(["Hahaha, power! \u{1F604}", "Wah, macam juara! \u{1F601}", "Ajar saya juga nanti! \u{1F606}"]), khas: { label: "Cerita ceria", ambil: rawakTanpaUlang(CERITA) }, sembang: rawakTanpaUlang(["Saya suka bilik ini. Bau kayu, bunyi gerudi, dan murid yang ceria. Lengkap! \u{1F604}", "Tip daripada saya: sediakan semua bahan sebelum kelas amali. Kurang drama, lebih senyum! \u{1F604}", "Dalam Perniagaan, saya ajar murid jual kuih di kantin. Untung sikit, tapi gembira banyak! \u{1F601}", "Sains Komputer pun macam bertukang juga, cuma alatnya papan kekunci. \u{1F604}", 'Kalau projek murid tak jadi, saya kata, "Tak apa, kita buat versi 2.0!" \u{1F601}']), pilihSubjek: "Pilih subjek anda! Semua ada di dinding hologram di seberang sana. \u{1F604}", auto: "Tekan **Buka Auto eRPH**, isi butiran, siap! Pantas, boleh terus minum kopi! \u{1F604}", folder: "Tekan **Folder eRPH saya**. Folder itu cuma anda yang boleh buka. Simpan elok-elok, macam simpan perkakas dalam kotak! \u{1F604}", folderTiada: "Alamak, pautan folder anda belum direkodkan. Hubungi pentadbir ya, nanti beres! \u{1F604}", subjek: (i) => `${i}! Bagus! \u{1F604} Tekan butang di bawah, saya tunjuk hologramnya. Lepas tu pilih Auto eRPH atau folder anda.`, bantuan: "Senang je! Tekan hologram subjek, kemudian pilih **Buka Auto eRPH** atau **Buka folder e-RPH saya**. Macam pasang skru, pusing sikit dah siap! \u{1F604}", keluar: "Nak balik dah? Tekan **Log keluar** di penjuru kanan atas. Jumpa lagi, jangan lupa senyum! \u{1F604}", khabar: "Sihat walafiat, alhamdulillah! Senyum sentiasa! \u{1F604} Anda macam mana?", terima: "Sama-sama! Datang lagi ya! \u{1F601}", siapa: "Saya Cikgu Sapiullah, ketua bidang Votek. RBT, SRT, Sains Komputer, ASK, Perniagaan dan Ekonomi, semua saya bantu dengan senyuman! \u{1F604}", tiada: "Hehe, yang itu saya kurang pasti. \u{1F605} Cuba taip **auto**, **folder**, **RBT** atau **cerita**.", lainBilik: (i, t, e) => `${i} ada di ${t}, bersama ${e}. Tekan butang di bawah, saya hantar ke sana! \u{1F604}`, kataKhas: /cerita|lawak|kelakar|lucu|gurau/ }, norain: { sapaan: (i) => `Selamat datang, ${i}. Saya Cikgu Norain. Ambil masa anda. Enam subjek terpapar pada hologram di dinding bertentangan dengan meja saya. Pilihlah yang anda perlukan.`, gelembung: rawakTanpaUlang(["Selamat datang. Ambil masa anda.", "Selamat datang ke Bilik Kemanusiaan.", "Salam sejahtera. Perlahan-lahan, ya."]), tepuk: rawakTanpaUlang(["Cantik gerakannya.", "Indah sekali.", "Seronok melihatnya."]), khas: { label: "Tips tenang", ambil: rawakTanpaUlang(NASIHAT) }, sembang: rawakTanpaUlang(["Saya suka waktu pagi di bilik ini. Sunyi, dan peta dunia itu mengingatkan saya betapa luasnya ilmu.", "Dalam Sejarah, saya minta murid bayangkan diri mereka hidup pada zaman itu. Mereka jadi lebih memahami.", "Untuk PSV, saya biarkan murid memilih warna sendiri. Setiap karya ada cerita.", "Kadang-kadang, diam seketika dalam kelas memberi ruang murid berfikir. Tidak semua perlu segera.", "Saya simpan RPH mengikut minggu dalam folder. Mudah dicari, dan hati pun tenang."]), pilihSubjek: "Pilih subjek yang anda perlukan. Tiada tergesa-gesa.", auto: "Buka **Auto eRPH**, isi butiran satu demi satu, kemudian semak semula. Jika tersilap, betulkan sahaja, tidak mengapa.", folder: "Tekan **Folder eRPH saya** untuk membuka folder anda. Simpan RPH di situ dengan tenang, ia selamat dan hanya untuk anda.", folderTiada: "Pautan folder anda belum direkodkan. Tidak mengapa, sila hubungi pentadbir apabila ada masa.", subjek: (i) => `${i}. Tekan butang di bawah dengan perlahan, saya bawa anda ke hologramnya. Kemudian pilih Auto eRPH atau folder anda. RPH yang tenang lahir daripada fikiran yang tenang.`, bantuan: "Tekan hologram subjek di dinding bertentangan dengan meja saya. Kemudian pilih **Buka Auto eRPH** untuk membina RPH, atau **Buka folder e-RPH saya** untuk menyimpannya. Satu langkah pada satu masa.", keluar: "Apabila selesai, tekan **Log keluar** di penjuru kanan atas. Semoga hari anda tenang.", khabar: "Alhamdulillah, baik. Terima kasih bertanya. Semoga anda juga sihat.", terima: "Sama-sama. Semoga urusan anda dipermudahkan.", siapa: "Saya Cikgu Norain, ketua bidang Kemanusiaan. Saya membantu RPH Sejarah, Geografi, Pendidikan Islam, Tasawwur Islam, PSV dan PJPK.", tiada: "Maaf, saya kurang pasti maksudnya. Cuba taip kata kunci seperti **auto**, **folder**, **Sejarah** atau **tenang**.", lainBilik: (i, t, e) => `${i} ada di ${t}, bersama ${e}. Tekan butang di bawah apabila anda bersedia.`, kataKhas: /tenang|tips|stres|stress|risau|penat|letih/ } }, SINONIM = { "Bahasa Melayu": ["bahasa melayu", "melayu", "bm"], "Bahasa Inggeris": ["bahasa inggeris", "inggeris", "english", "bi"], Matematik: ["matematik", "math", "maths", "mm"], "Matematik Tambahan": ["matematik tambahan", "add math", "add maths", "addmath", "addmaths", "mt"], Sains: ["sains"], Biologi: ["biologi", "bio"], Fizik: ["fizik", "physics"], Kimia: ["kimia", "chemistry"], RBT: ["rbt", "reka bentuk", "reka bentuk dan teknologi"], SRT: ["srt", "sains rumah tangga"], "Sains Komputer": ["sains komputer", "sk"], "Asas Sains Komputer": ["asas sains komputer", "ask"], Perniagaan: ["perniagaan", "bisnes"], Sejarah: ["sejarah"], Geografi: ["geografi", "geo"], Ekonomi: ["ekonomi"], "Pendidikan Islam": ["pendidikan islam", "pi", "agama"], "Tasawwur Islam": ["tasawwur islam", "tasawwur", "ti"], "Kesusasteraan Melayu Komunikatif": ["kesusasteraan melayu komunikatif", "kesusasteraan", "sastera", "kmk"], PSV: ["psv", "pendidikan seni visual", "seni"], PJPK: ["pjpk", "pj", "pendidikan jasmani", "kesihatan"] }, normal = (i) => " " + String(i).toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim() + " ";

function alihPapar(i, t, e, n, s) {
  clearTimeout(pemasa.get(i)), t ? (i.hidden = false, i.getBoundingClientRect(), e && i.classList.add(e), n && i.classList.remove(n)) : (e && i.classList.remove(e), n && i.classList.add(n), pemasa.set(i, setTimeout(() => {
    i.hidden = true;
  }, s)));
}
function paparKad(i) {
  for (let t of KAD) {
    let e = el(t);
    t === i ? alihPapar(e, true, null, "pergi", 0) : e.hidden || alihPapar(e, false, null, "pergi", 400);
  }
}
function bukaPanel(i, t) {
  let e = el(i);
  panelBuka.includes(i) || panelBuka.push(i), e._kembali = document.activeElement, alihPapar(e, true, "nampak", null, 0), (t || e.querySelector("button, a[href]"))?.focus({ preventScroll: true });
}
function tutupPanel(i) {
  let t = el(i), e = panelBuka.indexOf(i);
  if (e < 0) return;
  panelBuka.splice(e, 1), alihPapar(t, false, "nampak", null, 300);
  let n = t._onTutup;
  t._onTutup = null, n && n(), t._kembali && document.body.contains(t._kembali) && t._kembali.focus({ preventScroll: true });
}
function tutupSemua() {
  [...panelBuka].forEach(tutupPanel);
}
let el, pemasa, KAD, panelBuka, adaPanel, panelDibuka, panelAtas;
  el = (i) => document.getElementById(i), pemasa = /* @__PURE__ */ new WeakMap();
  KAD = ["login", "tukar"];
  panelBuka = [];
  adaPanel = () => panelBuka.length > 0, panelDibuka = (i) => panelBuka.includes(i), panelAtas = () => panelBuka[panelBuka.length - 1];
  window.addEventListener("keydown", (i) => {
    i.key === "Escape" && panelBuka.length && tutupPanel(panelAtas());
  });

function taip(i) {
  i = sapa(i, profil.peranan);
  dialog && ucap('erph/' + dialog.guru.id, i, dialog.namaPemain, { utama: true });
  clearInterval(jamTaip), teksPenuh = i;
  let t = el("dlgTeks"), e = i.replace(/\*\*/g, ""), n = 0;
  t.textContent = "", jamTaip = setInterval(() => {
    if (n += 2, n >= e.length) {
      siapTaip();
      return;
    }
    t.textContent = e.slice(0, n);
  }, 16);
}
function siapTaip() {
  clearInterval(jamTaip), el("dlgTeks").innerHTML = tebal(teksPenuh);
}
function butangDialog(i, t, { pautan: e = "", utama: n = false } = {}) {
  let s = document.createElement(e ? "a" : "button");
  return e ? (s.href = e, s.target = "_blank", s.rel = "noopener noreferrer") : s.type = "button", s.className = "dlg-pil" + (n ? " utama" : ""), s.textContent = i, s.addEventListener("click", t), s;
}
function hiasTeks(i) {
  let t = DIALOG[dialog.guru.id];
  return t.hias ? t.hias(i) : i;
}
function jawabDialog(i, t = "") {
  el("dlgAnda").hidden = !t, el("dlgAnda").querySelector("span").textContent = t, taip(i);
}
function pilihanDialog(i = []) {
  let t = dialog, e = DIALOG[t.guru.id], n = i.map((s) => s.pautan === "auto" ? butangDialog(s.label, () => jawabDialog(hiasTeks(e.auto)), { pautan: t.pautan.auto, utama: true }) : s.pautan === "folder" ? butangDialog(s.label, () => jawabDialog(hiasTeks(e.folder)), { pautan: t.pautan.folder, utama: true }) : butangDialog(s.label, () => t.keSubjek(s.subjek, s.bilik), { utama: true }));
  n.push(butangDialog("Buka Auto eRPH", () => jawabDialog(hiasTeks(e.auto)), { pautan: t.pautan.auto }), t.pautan.folder ? butangDialog("Folder eRPH saya", () => jawabDialog(hiasTeks(e.folder)), { pautan: t.pautan.folder }) : butangDialog("Folder eRPH saya", () => jawabDialog(e.folderTiada)), butangDialog("Pilih subjek", () => {
    jawabDialog(e.pilihSubjek), pilihSubjekDialog();
  }), butangDialog(e.khas.label, () => {
    e.khas.pilih ? (jawabDialog(e.khas.pilih), PilihLaguAz()) : jawabDialog(e.khas.ambil());
  }), butangDialog("Sembang", () => jawabDialog(e.sembang()))), el("dlgPilihan").replaceChildren(...n);
}
function PilihLaguAz() {
  let i = dialog, e = DIALOG[i.guru.id], B2 = window.Bunyi || {};
  el("dlgPilihan").replaceChildren(...LIRIK.map((x, j) => butangDialog("\u{1F3A4} " + (B2.gaya ? B2.gaya[j] : "Lagu " + (j + 1)) + (B2.jenis ? " \xB7 " + B2.jenis[j] : ""), () => jawabDialog(e.khas.main(j)), { utama: true })), butangDialog("\u2039 Kembali", () => {
    jawabDialog(e.sapaan(i.namaPemain)), pilihanDialog();
  }));
}
function pilihSubjekDialog() {
  let i = dialog;
  el("dlgPilihan").replaceChildren(...i.subjek.map((t) => butangDialog(t, () => i.keSubjek(t, i.guru.bilik), { utama: true })), butangDialog("\u2039 Kembali", () => {
    jawabDialog(DIALOG[i.guru.id].sapaan(i.namaPemain)), pilihanDialog();
  }));
}
function mulaDialog(i) {
  dialog = i;
  let t = el("dialog");
  t.style.setProperty("--warna", i.warna), el("dlgNama").textContent = i.guru.nama, el("dlgPeranan").textContent = i.guru.peranan, el("dlgAv").textContent = i.guru.nama.replace(/^(sir|cikgu)\s+/i, "").charAt(0), el("dlgInput").value = "", el("dlgInput").placeholder = "Tanya guna kata kunci, cth: auto, folder, " + i.subjek[0], jawabDialog(DIALOG[i.guru.id].sapaan(i.namaPemain)), pilihanDialog(), t._onTutup = () => {
    clearInterval(jamTaip);
    let e = dialog;
    dialog = null, hentiSuara(), e && e.tutup();
  }, bukaPanel("dialog", el("dlgTeks"));
}
function tutupBual() {
  dialog && tutupPanel("dialog");
}
let dialog, jamTaip, teksPenuh, selamatHtml, tebal;
  dialog = null, jamTaip = 0, teksPenuh = "", selamatHtml = (i) => i.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]), tebal = (i) => selamatHtml(i).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  el("dlgTutup").onclick = tutupBual;
  el("dlgTeks").addEventListener("click", siapTaip);
  el("dlgForm").addEventListener("submit", (i) => {
    i.preventDefault();
    let t = el("dlgInput").value.trim();
    if (!t || !dialog) return;
    el("dlgInput").value = "";
    let e = jawabKetua(dialog.guru.id, t, { folder: dialog.pautan.folder });
    jawabDialog(e.teks, t), e.lagu ? PilihLaguAz() : pilihanDialog(e.butang);
  });

function paparUI(i) {
  window.Bunyi && Bunyi.latar(i), !i && window.__nyHapus && window.__nyHapus();
  for (let t of ["atas", "bawah", "petunjuk"]) el(t).hidden = !i;
  el("kawalan").hidden = !i || !pelukis, el("btnWatak").hidden = el("btnAksi").hidden = !pelukis;
}
function tunjukPetunjuk() {
  let i = el("petunjuk"), t = kawasan.id === "tamu" ? 'Jalan ke pintu untuk masuk ke bilik, atau tekan "Pergi ke\u2026".' : "Tekan hologram subjek untuk membukanya, atau tekan guru untuk berbual.";
  i.textContent = t + (sentuh() ? " Kayu bedik untuk berjalan, seret untuk pusing." : " W A S D untuk berjalan, seret untuk pusing, roda tetikus untuk zum."), i.classList.remove("pudar"), clearTimeout(jamPetunjuk), jamPetunjuk = setTimeout(() => i.classList.add("pudar"), 7e3);
}
function bukaSambutan() {
  let i = el("sambut");
  clearTimeout(jamSambut), i.hidden = false, i.getBoundingClientRect(), i.classList.add("nampak");
}
function tutupSambutan() {
  let i = el("sambut");
  clearTimeout(jamSambut), i.classList.remove("nampak"), jamSambut = setTimeout(() => {
    i.hidden = true;
  }, 700);
}
function buangSambutan() {
  clearTimeout(jamSambut), el("sambut").classList.remove("nampak"), el("sambut").hidden = true;
}
function tukarKawasan(i) {
  if (i === kawasan.id) return;
  kawasan = BILIK[i], dunia.tunjuk(i), el("lokasi").textContent = kawasan.nama, mod === "main" && tunjukPetunjuk();
  let t = ketuaBilik(i);
  t && t.w && mod === "main" && bual !== t && jam() - t.sapa > 25 && (t.sapa = jam(), t.w.cakap(gelembungBersuara('erph/' + t.d.id, sapa(DIALOG[t.d.id].gelembung(), profil.peranan)), 4), t.w.lambai(1.8));
}
function henti(i = false) {
  let t = laluan.selesai;
  laluan.titik = [], laluan.selesai = null, penanda.visible = false, t && t(i);
}
function cariLaluan(x, z) { return laluanKe(pemain.g.position, { x, z }); }
function jalanKe(i, { hadap: t = null, auto: e = true } = {}) {
  henti(false), bangun(), laluan.titik = i.map((r) => ({ x: r.x, z: r.z, bebas: !!r.bebas })), laluan.hadap = t, laluan.auto = e, laluan.sekat = laluan.ulang = 0;
  let n = 0, s = pemain.g.position;
  for (let r of laluan.titik) n += Math.hypot(r.x - s.x, r.z - s.z), s = r;
  return laluan.laju = LAJU_JALAN, arah.hadap = null, new Promise((r) => {
    laluan.selesai = r;
  });
}
function keBilik(i) {
  if (i === "tamu") return jalanKe(cariLaluan(0, 0.8), { hadap: Math.PI });
  let t = BILIK[i], e = keDunia(t, 0, 0.9);
  return jalanKe(cariLaluan(e.x, e.z), { hadap: Math.PI + t.ry });
}
function keHologram(i, t) {
  if (!pelukis) {
    bilaSubjek(t, maklumatBilik(i));
    return;
  }
  let e = dunia.hologram.find((a) => a.di === i && a.subjek === t);
  if (!e) return;
  let n = BILIK[i], s = -n.d / 2 + 0.35 + JARAK_SENTUH, r = keDunia(n, e.lx, s);
  boleh(r.x, r.z) || (r = keDunia(n, 0, s)), jalanKe(cariLaluan(r.x, r.z), { hadap: Math.PI + n.ry }).then((a) => {
    a && mod === "main" && tekanHologram(e);
  });
}
function saiz() {
  const l = window.innerWidth, t = window.innerHeight, n = Math.min(devicePixelRatio, [0.75, 1, 1.25, 1.5][tahap]);
  pelukis.setPixelRatio(n); pelukis.setSize(l, t, false); if (tahap > 1) { komposer.setPixelRatio(n); komposer.setSize(l, t); }
  kamera.aspect = l / t; kamera.fov = l < t ? 66 : 52; kamera.updateProjectionMatrix();
}
function Holo(m, u) {
  if (!m.bahan) {
    m.bahan = [];
    m.w.g.traverse((o) => {
      if (o.isMesh) for (let b of [].concat(o.material)) m.bahan.some((x) => x.b === b) || m.bahan.push({ b, t: b.transparent, o: b.opacity, e: b.emissive ? b.emissive.clone() : null, ei: b.emissiveIntensity, d: b.depthWrite });
    });
    for (let x of m.bahan) x.b.transparent = true, x.b.depthWrite = false, x.b.needsUpdate = true;
  }
  let kelip = Math.random() < 0.22 ? 0.25 : 1;
  for (let x of m.bahan) x.b.opacity = x.o * (1 - u) * kelip, x.b.emissive && (x.b.emissive.set("#22d3ee"), x.b.emissiveIntensity = 0.4 + u * 2.2);
  m.w.g.position.y = u * 0.18, m.w.g.scale.set(1 - u * 0.25, 1 + u * 0.35, 1 - u * 0.25);
}
function Pulih(m) {
  if (m.bahan) {
    for (let x of m.bahan) x.b.transparent = x.t, x.b.opacity = x.o, x.b.depthWrite = x.d, x.e && (x.b.emissive.copy(x.e), x.b.emissiveIntensity = x.ei), x.b.needsUpdate = true;
    m.bahan = null;
  }
  m.hilang = 0, m.w.g.position.y = 0, m.w.g.scale.set(1, 1, 1);
}
function Nyanyi(k) {
  let a = ketua.find((c) => c.d.id === "azwan");
  if (!a || !a.w || k < 0 || !window.Bunyi) return;
  window.__nyHapus && window.__nyHapus(), tutupBual(), PentasMula(a, k), Penonton();
  let P = window.__pt, L = LIRIK[k].replace(/\u{1F3B5}/gu, "").trim().split("\n").map((x) => x.trim()), T = { t0: performance.now() + 1e9, b0: jam(), bpm: 120, on: 1, akhir: 0, mula: 0 }, selesai = 0, tm = [], H = () => tamat(true), HP = () => akhir(true), gerak = (z) => {
    T.b0 = z, T.mula = 1, T.akhir || a.jalan || a.w.aksi("nyanyi", z), P && P.pen && P.pen.forEach((m, j) => m.tiba && m.w.aksi(j % 2 ? "penonton2" : "penonton", z + j % 3 * 0.02));
    let ak = pemain.aksiKini();
    (ak === "penonton" || ak === "penonton2") && pemain.aksi(ak, z);
  };
  a.ny = 1, a.keadaan = "berdiri", a.w.aksi(null, jam());
  function akhir(cepat) {
    tm.forEach(clearTimeout), selesai = 1, h.henti(), T.on = 0, a.ny = 0, bual !== a && (a.keadaan = "duduk"), PanelLagu(null), a.w && a.w.aksiKini() === "nyanyi" && a.w.aksi(null, jam()), P && P.pen && P.pen.forEach((m) => {
      Pulih(m), m.aktif = false, m.w.g.visible = false;
    });
    let ak = pemain.aksiKini();
    (ak === "penonton" || ak === "penonton2") && pemain.aksi(null, jam()), PentasTamat(a, cepat), window.__nyHenti === H && (window.__nyHenti = null), window.__nyHapus === HP && (window.__nyHapus = null);
  }
  function tamat(p) {
    if (selesai) return akhir(false);
    selesai = 1, T.akhir = 1, p && h.henti(), PanelLagu(null), a.w && a.w.aksiKini() === "nyanyi" && a.w.aksi(null, jam());
    let tunggu = 0;
    if (!p) {
      a.w.cakap("Terima kasih semua! \u{1F3A4}\u{1F44F}", 3.5), a.w.lambai(2.8), window.Bunyi && Bunyi.sorak && Bunyi.sorak(), P && P.pen && P.pen.forEach((m) => {
        m.w.aksi(null, jam()), m.w.tepuk(2.8);
      });
      let ak = pemain.aksiKini();
      kawasan.id === "bahasa" && (!ak || ak === "penonton" || ak === "penonton2") && (pemain.aksi(null, jam()), pemain.tepuk(2.8)), tunggu = 2800;
    } else {
      let ak = pemain.aksiKini();
      (ak === "penonton" || ak === "penonton2") && pemain.aksi(null, jam());
    }
    tm.push(setTimeout(() => {
      window.Bunyi && Bunyi.hilang && Bunyi.hilang(), P && P.pen && P.pen.forEach((m) => {
        m.aktif && (m.hilang = performance.now());
      });
    }, tunggu)), tm.push(setTimeout(() => akhir(false), tunggu + 1500));
  }
  window.__pentasT = T, window.__nyHenti = H, window.__nyHapus = HP;
  let h = Bunyi.nyanyi(k, L.filter(Boolean), { tunda: 5e3, mula: (p, bpm, f) => {
    T.t0 = p + f * 1e3, T.bpm = window.__bpmNy = bpm, gerak(p / 1e3 + f);
  }, baris: (j, x, d) => {
    a.w && a.w.aksiKini() === "nyanyi" && a.w.cakap("\u{1F3B5} " + x + " \u{1F3B5}", d);
  }, tamat: () => tamat(false) });
  T.bpm = window.__bpmNy = h.bpm, a.w.cakap("\u{1F3B5} " + Bunyi.gaya[k] + " \u{1F3B5}", 4), PanelLagu(k, L);
}
function Mudah(x) {
  return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
}
function BinaPentas() {
  let r = BILIK.bahasa, Q = { r, cz: -1 }, g = new Group();
  g.userData.pentas = 1, g.visible = false, dunia.adegan.add(g), Q.g = g;
  let C = keDunia(r, 0, Q.cz);
  Q.x = C.x, Q.z = C.z;
  let lt = kanvas(256, 256, (c, w, h) => {
    c.fillStyle = "#04070f", c.fillRect(0, 0, w, h), c.strokeStyle = "rgba(34,211,238,.35)", c.lineWidth = 2, c.strokeRect(1, 1, w - 2, h - 2), c.fillStyle = "rgba(251,146,60,.5)", c.fillRect(0, 0, 6, 6);
  }, [18, 18]), lan = new Mesh(new CircleGeometry(19, 64), new MeshBasicMaterial({ map: lt, color: "#9fb3c8" }));
  lan.rotation.x = -Math.PI / 2, lan.position.set(C.x, -6e-3, C.z), g.add(lan);
  let W = kump(g, r.x, r.z, r.ry);
  Q.dinding = [];
  let bahanDinding = new MeshStandardMaterial({ color: "#8f5a45", roughness: 0.9 }), led = new MeshBasicMaterial({ color: "#fb923c", toneMapped: false }), H = TINGGI;
  for (let [px, pz, ry2, len, arah] of [[0, -r.d / 2, 0, r.w, -1], [0, r.d / 2, 0, r.w, 1], [-r.w / 2, 0, Math.PI / 2, r.d, -1], [r.w / 2, 0, Math.PI / 2, r.d, 1]]) {
    let pv = kump(W, px, pz, ry2);
    pv.rotation.order = "YXZ";
    kotak(pv, len, H, 0.07, bahanDinding, 0, H / 2, 0), kotak(pv, len, 0.05, 0.09, led, 0, H - 0.04, 0), kotak(pv, len, 0.05, 0.09, led, 0, 0.06, 0), Q.dinding.push({ pv, arah });
  }
  let ps = kump(g, C.x, C.z, r.ry);
  Q.ps = ps;
  let tapak = new Group();
  ps.add(tapak), Q.tapak = tapak;
  silinder(tapak, 2.6, 2.8, 0.7, bahan("#39424d", { metalness: 0.35, roughness: 0.45 }), 0, 0.35, 0, 56);
  let atas = new Mesh(new CylinderGeometry(2.62, 2.62, 0.04, 56), new MeshStandardMaterial({ color: "#59636e", roughness: 0.35, metalness: 0.2 }));
  atas.position.y = 0.71, tapak.add(atas);
  for (let [rr, tb, cl2, y] of [[2.55, 0.035, "#fb923c", 0.735], [1.7, 0.02, "#22d3ee", 0.735], [0.9, 0.02, "#f472b6", 0.735], [2.72, 0.045, "#22d3ee", 0.06]]) {
    let o = new Mesh(new TorusGeometry(rr, tb, 8, 72), new MeshBasicMaterial({ color: cl2, toneMapped: false }));
    o.rotation.x = Math.PI / 2, o.position.y = y, tapak.add(o);
  }
  let lb = document.createElement("canvas");
  lb.width = 512, lb.height = 256;
  let lx = new CanvasTexture(lb);
  lx.colorSpace = SRGBColorSpace, Q.skrin = { c: lb, x: lb.getContext("2d"), t: lx, akhir: 0 };
  let bd = new Group();
  bd.position.set(0, 0, -3.3), ps.add(bd), Q.bd = bd, kotak(bd, 8.4, 4.1, 0.16, bahan("#0b1220", { metalness: 0.6, roughness: 0.4 }), 0, 2.85, -0.1), satah(bd, 8, 3.7, new MeshBasicMaterial({ map: lx, toneMapped: false }), 0, 2.85, 0);
  Q.lampuMenara = [];
  for (let sx of [-5, 5]) {
    let mn = new Group();
    mn.position.set(sx, 0, -1.6), ps.add(mn), kotak(mn, 0.35, 5.6, 0.35, bahan("#1f2937", { metalness: 0.8, roughness: 0.3 }), 0, 2.8, 0);
    for (let k2 = 0; k2 < 5; k2++) {
      let b = new Mesh(new SphereGeometry(0.13, 14, 10), new MeshBasicMaterial({ color: "#fff", toneMapped: false }));
      b.position.set(0, 1.1 + k2 * 1.05, 0.22), mn.add(b), Q.lampuMenara.push(b);
    }
    Q.lampuMenara.mn = (Q.lampuMenara.mn || []).concat(mn);
  }
  let cin = new Mesh(new TorusGeometry(3.3, 0.08, 8, 72), bahan("#1f2937", { metalness: 0.8, roughness: 0.3 }));
  cin.rotation.x = Math.PI / 2, cin.position.y = 5.6, ps.add(cin), Q.cincin = cin;
  let cl = new Mesh(new TorusGeometry(3.3, 0.03, 8, 72), new MeshBasicMaterial({ color: "#22d3ee", toneMapped: false }));
  cl.rotation.x = Math.PI / 2, cl.position.y = 5.5, ps.add(cl), Q.cincinLed = cl;
  modelPentas(Q, { tapak, bd, cin });
  return Q;
}
/** Model pentas Blender (aset/pentas.glb, dijana oleh alat/bina-pentas.py). Jika gagal dimuatkan, bentuk asas di atas kekal. */
let fail_pentas = null;
const muatPentas = () => fail_pentas || (fail_pentas = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL("../../aset/pentas.glb?v=2.11.0", import.meta.url).href).catch((e) => {
  throw fail_pentas = null, e;
}));
function modelPentas(Q, { tapak, bd, cin }) {
  muatPentas().then((glb) => {
    const M = {};
    glb.scene.traverse((o) => {
      if (!o.isMesh) return;
      const b = o.material, n = b.name;
      M[n] || (M[n] = n.startsWith("led-") ? new MeshBasicMaterial({ name: n, color: b.color, toneMapped: false }) : new MeshStandardMaterial({ name: n, color: b.color, roughness: b.roughness, metalness: Math.min(b.metalness, 0.6), emissive: b.color, emissiveIntensity: n === "logam" ? 0.22 : 0.5 }));
      o.material = M[n];
    });
    const bahagian = (n) => glb.scene.getObjectByName(n).clone(true);
    for (const o of tapak.children) o.visible = false;
    tapak.add(bahagian("tapak"));
    bd.children[0].visible = false, bd.add(bahagian("latar"));
    for (const m of Q.lampuMenara.mn) m.children[0].visible = false, m.add(bahagian("menara"));
    const gelang = bahagian("gelang");
    gelang.position.y = 5.6, gelang.visible = cin.visible, cin.parent.add(gelang), cin.visible = false, Q.cincin = gelang;
  }).catch((e) => console.warn("Model pentas tidak dimuatkan:", e.message));
}
function PentasMula(a, k) {
  let P = window.__pt;
  if (!P) return;
  let lama = window.__lp;
  lama && (lama.pulih ? lama.pulih() : PentasTamat(a, true));
  P.Q || (P.Q = BinaPentas());
  let Q = P.Q, L = { x: Q.x, z: Q.z, rj: 8.6, rp: 2.95, k: 0, S0: performance.now(), fasa: "masuk", Q, k2: k, sorok: [], bg: dunia.adegan.background };
  window.__lp = L;
  for (let o of dunia.adegan.children) o.isLight || o === pemain.g || o === a.w.g || o.userData.pentas || o === P.g || o === cahayaTari || o === penanda || P.pen && P.pen.some((m) => m.w.g === o) || o.visible && (o.visible = false, L.sorok.push(o));
  dunia.adegan.background = new Color("#02040a"), Q.g.visible = true;
  for (let d of Q.dinding) d.pv.rotation.x = 0;
  Q.tapak.position.y = -0.8, Q.bd.scale.set(1, 0.01, 1);
  for (let m of Q.lampuMenara.mn) m.scale.set(1, 0.01, 1);
  Q.cincin.visible = Q.cincinLed.visible = false;
  P.kon.forEach((o, j) => {
    let sd = j / P.kon.length * Math.PI * 2 + 0.4;
    o.ax = Q.x + Math.cos(sd) * 3.3, o.az = Q.z + Math.sin(sd) * 3.3, o.ay = 5.4, o.lamp.position.set(o.ax, 5.3, o.az), o.badan.position.set(o.ax, 5.42, o.az);
  });
  let r = BILIK.bahasa, dp = keDunia(r, 0, Q.cz + 3.6), yw = Math.atan2(Q.x - dp.x, Q.z - dp.z);
  setTimeout(() => {
    window.__lp === L && L.fasa === "masuk" && jalanKe([{ x: dp.x, z: dp.z, bebas: true }], { hadap: yw });
  }, 500), window.Bunyi && Bunyi.pentas && Bunyi.pentas(), a.jalan = { dari: { x: a.w.g.position.x, z: a.w.g.position.z }, ke: { x: Q.x, z: Q.z }, t0: L.S0 + 2300, laju: 1.9, yawAkhir: r.ry, nyanyi: 1 };
}
function PentasTamat(a, cepat) {
  let L = window.__lp;
  if (!L) return;
  let P = window.__pt, Q = L.Q, pulih = () => {
    for (let o of L.sorok) o.visible = true;
    dunia.adegan.background = L.bg, Q.g.visible = false, P.kon.forEach((o) => {
      o.ax = o.ax0, o.az = o.az0, o.ay = TINGGI - 0.2, o.lamp.position.set(o.ax, TINGGI - 0.2, o.az), o.badan.position.set(o.ax, TINGGI - 0.1, o.az);
    }), a.jalan = null, a.pp = null, a.ppYaw = null, a.lj = 0, a.w.g.position.y = 0, window.__lp === L && (window.__lp = null);
    let r = BILIK.bahasa, ep2 = pemain.g.position, co = Math.cos(r.ry), si3 = Math.sin(r.ry), dx = ep2.x - r.x, dz = ep2.z - r.z, lx = Math.max(-r.w / 2 + 0.5, Math.min(r.w / 2 - 0.5, dx * co - dz * si3)), lz = Math.max(-r.d / 2 + 0.5, Math.min(0.2, dx * si3 + dz * co)), w = keDunia(r, lx, lz);
    boleh(w.x, w.z) || (w = keDunia(r, 0, 1.5)), (Math.hypot(w.x - ep2.x, w.z - ep2.z) > 0.01 || !boleh(ep2.x, ep2.z)) && (henti(false), ep2.set(w.x, 0, w.z)), tukarKawasan("bahasa");
  };
  if (cepat) {
    pulih();
    return;
  }
  L.fasa = "keluar", L.S1 = performance.now(), L.pulih = pulih, a.jalan = { dari: { x: a.w.g.position.x, z: a.w.g.position.z }, ke: { x: a.tp.berdiri.x, z: a.tp.berdiri.z }, t0: L.S1 + 200, laju: 1.6, yawAkhir: null }, window.Bunyi && Bunyi.pentas && Bunyi.pentas();
}
function PentasBingkai(i, t, P, A) {
  let L = window.__lp;
  if (!L) return;
  let Q = L.Q, n = performance.now(), a = ketua.find((c) => c.d.id === "azwan"), el, lipat, naik, bd, kam;
  if (L.fasa === "masuk") el = n - L.S0, lipat = Mudah((el - 200) / 1500), naik = Mudah((el - 1300) / 1700), bd = Mudah((el - 1800) / 1500), kam = Mudah((el - 500) / 2e3);
  else {
    el = n - L.S1;
    let tur = Mudah((el - 1500) / 1200);
    naik = 1 - tur, bd = 1 - Mudah((el - 1200) / 1100), lipat = 1 - Mudah((el - 2300) / 1200), kam = 1 - Mudah((el - 2e3) / 1400);
    if (el > 3600) {
      L.pulih();
      return;
    }
  }
  for (let d of Q.dinding) d.pv.rotation.x = d.arah * Math.PI / 2 * lipat;
  Q.tapak.position.y = -0.8 + 0.8 * naik, Q.bd.scale.set(1, Math.max(0.01, bd), 1);
  for (let m of Q.lampuMenara.mn) m.scale.set(1, Math.max(0.01, bd), 1);
  Q.cincin.visible = Q.cincinLed.visible = bd > 0.95, L.k = kam;
  let bt = A && A.mula ? (n - A.t0) / 1e3 * A.bpm / 60 : el / 500, pl = 1 - (bt % 1 + 1) % 1;
  Q.lampuMenara.forEach((b, j) => b.material.color.setHSL((j * 0.13 + Math.floor(bt) * 0.21) % 1, 1, 0.35 + 0.35 * pl * ((j + Math.floor(bt)) % 2)));
  Q.cincinLed.material.color.setHSL(bt * 0.05 % 1, 1, 0.5);
  if (n - Q.skrin.akhir > 110) {
    Q.skrin.akhir = n;
    let x = Q.skrin.x, w = 512, h = 256;
    x.fillStyle = "#050816", x.fillRect(0, 0, w, h);
    let gr = x.createLinearGradient(0, h, 0, 40);
    gr.addColorStop(0, "#fb923c"), gr.addColorStop(0.6, "#f472b6"), gr.addColorStop(1, "#22d3ee"), x.fillStyle = gr;
    for (let b = 0; b < 32; b++) {
      let tg = A && A.mula && !A.akhir ? (0.25 + 0.75 * Math.abs(Math.sin(b * 0.7 + n / 260)) * (0.5 + 0.5 * pl)) * (0.6 + Math.random() * 0.4) : 0.06 + 0.04 * Math.sin(b + n / 400), bh = tg * (h - 90);
      x.fillRect(12 + b * 15.5, h - 14 - bh, 11, bh);
    }
    x.fillStyle = "#fff", x.font = "800 30px " + HURUF, x.textAlign = "center", x.shadowColor = "#22d3ee", x.shadowBlur = 14, x.fillText("\u{1F3A4} " + (window.Bunyi ? Bunyi.gaya[L.k2] : ""), w / 2, 46), x.shadowBlur = 0, Q.skrin.t.needsUpdate = true;
  }
  if (a && a.w) {
    let J = a.jalan;
    if (J && n >= J.t0) {
      let dx = J.ke.x - J.dari.x, dz = J.ke.z - J.dari.z, D = Math.hypot(dx, dz) || 1e-3, u = Math.min(1, (n - J.t0) / 1e3 * J.laju / D);
      a.pp = { x: J.dari.x + dx * u, z: J.dari.z + dz * u }, u < 1 ? (a.lj = J.laju, a.ppYaw = Math.atan2(dx, dz)) : (a.lj = 0, a.ppYaw = J.yawAkhir, J.yawAkhir == null && (a.pp = null), J.nyanyi && A && A.mula && !A.akhir && a.w.aksi("nyanyi", A.b0), a.jalan = null);
    } else J && (a.pp = a.pp || { x: J.dari.x, z: J.dari.z });
    let q = a.w.g.position, dd = Math.hypot(q.x - Q.x, q.z - Q.z), tinggi = Q.tapak.position.y + 0.73;
    q.y = Math.max(0, tinggi * Math.min(1, Math.max(0, (3.05 - dd) / 0.45)));
  }
  if (P.pen) for (let m of P.pen) {
    if (!m.aktif || m.tiba || !m.ke) continue;
    if (n < m.t0) {
      m.w.g.visible = false;
      continue;
    }
    let dx = m.ke.x - m.dari.x, dz = m.ke.z - m.dari.z, D = Math.hypot(dx, dz) || 1e-3, u = Math.min(1, (n - m.t0) / 1e3 * 2.5 / D);
    m.w.g.position.set(m.dari.x + dx * u, 0, m.dari.z + dz * u), m.w.g.rotation.y = Math.atan2(dx, dz), m.jalan = u < 1, u >= 1 && (m.tiba = 1, m.w.g.rotation.y = Math.atan2(Q.x - m.ke.x, Q.z - m.ke.z) + (Math.random() - 0.5) * 0.3, A && A.mula && !A.akhir && m.w.aksi(m.j % 2 ? "penonton2" : "penonton", A.b0 + m.j % 3 * 0.02));
  }
}
function Konsert(i, t, P, A) {
  let k = P.k; P.kira = (P.kira || 0) + 1; if (kawasan.id === "bahasa" && mod === "main") sediaPenonton();
  PentasBingkai(i, t, P, A);
  A && A.on && kawasan.id !== "bahasa" && window.__nyHapus && window.__nyHapus();
  {
    let on = !!(A && A.on && !A.akhir && kawasan.id === "bahasa" && mod === "main"), ak = pemain.aksiKini(), ep2 = pemain.g.position, gr = P.lp ? Math.hypot(ep2.x - P.lp.x, ep2.z - P.lp.z) / Math.max(i, 1e-3) > 0.3 : false, tekan = kekunci.size > 0 || Math.abs(bedik.x) + Math.abs(bedik.z) > 0.05;
    P.lp = { x: ep2.x, z: ep2.z }, P.diam = gr || tekan ? 0 : (P.diam || 0) + i, on && !ak && P.diam > 0.35 && !laluan.titik.length && !tempatDuduk && pemain.aksi("penonton", A.b0);
    let sk = pemain.pegang[1];
    if (sk) {
      (!P.lsP || P.lsP.parent !== sk) && (P.lsP = Stik("#fde047"), sk.add(P.lsP));
      let ak2 = pemain.aksiKini();
      P.lsP.visible = !!(A && A.on) && kawasan.id === "bahasa" && (ak2 === "penonton" || ak2 === "penonton2");
    }
  }
  if (k > 1e-3 || P.lk) {
    P.lk = k > 1e-3;
    let kk = P.lk ? k : 0;
    dunia.redup(kk);
    let a = ketua.find((c) => c.d.id === "azwan");
    if (a && a.w) {
      let q = a.w.g.position, y = a.w.g.rotation.y;
      P.LZ.position.set(q.x + Math.sin(y) * 0.9, 2.5, q.z + Math.cos(y) * 0.9), P.LZ.intensity = kk * 14;
    }
  }
  if (P.pen) {
    let v = k > 0.3, n = performance.now();
    for (let m of P.pen) {
      let lihat = v && m.aktif && !!m.w.avatar() && (!m.t0 || n >= m.t0);
      if (lihat && m.hilang) {
        let u = Math.min(1, (n - m.hilang) / 1200);
        Holo(m, u), u >= 1 && (lihat = false);
      } else if (lihat && m.t0) {
        let u = (n - m.t0) / 600;
        u < 1 ? Holo(m, 1 - u) : m.bahan && Pulih(m);
      }
      m.w.g.visible = lihat; m.tunda = (m.tunda || 0) + i; if (lihat && ((P.kira || 0) + m.j) % (tahap > 1 ? 2 : 3) === 0) m.w.anim(Math.min(m.tunda, 0.12), m.jalan ? 2.4 : 0, t), m.tunda = 0;
    }
  }
}
function Penonton() {
  let P = window.__pt, L = window.__lp;
  if (!P || !L) return;
  let Q = L.Q, r = BILIK.bahasa;
  sediaPenonton();
  P.pen.forEach(Pulih);
  let pm = keDunia(r, 0, Q.cz + 3.6), calon = [];
  for (let rad = 3.7; rad <= (tegak() ? 6.6 : 8.2); rad += 0.75) for (let an = tegak() ? -0.85 : -1.25; an <= (tegak() ? 0.85 : 1.25); an += 0.62 / rad * 1.6) {
    let lx = Math.sin(an) * rad + (Math.random() - 0.5) * 0.3, lz = Q.cz + Math.cos(an) * rad + (Math.random() - 0.5) * 0.3, q = keDunia(r, lx, lz);
    Math.hypot(q.x - pm.x, q.z - pm.z) < 1.3 || tegak() && Math.abs(lx) > 2.3 || Math.abs(lx) < 0.85 && lz > Q.cz + 3 && lz < Q.cz + 7.5 || calon.push(q);
  }
  calon.sort(() => Math.random() - 0.5);
  let pilih = [];
  for (let q of calon) if (pilih.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 0.68) && pilih.push(q), pilih.length >= P.pen.length) break;
  let S = performance.now();
  P.pen.forEach((m, j) => {
    let q = pilih[j];
    if (m.aktif = !!q, m.tiba = 0, m.jalan = 0, m.ke = q || null, !q) return;
    let dx = q.x - Q.x, dz = q.z - Q.z, dd = Math.hypot(dx, dz) || 1;
    m.dari = { x: Q.x + dx / dd * 13, z: Q.z + dz / dd * 13 }, m.t0 = S + 1800 + Math.random() * 1500, m.w.g.position.set(m.dari.x, 0, m.dari.z), m.w.aksi(null, jam());
  });
}
/** Penonton dimuatkan awal sebaik sahaja pemain memasuki Bilik Bahasa, supaya mereka sedia apabila lagu bermula. */
function sediaPenonton() {
  const P = window.__pt; if (!P || P.pen) return; P.pen = []; muatPentas().catch(() => {}); const w = ["#22d3ee", "#f472b6", "#a3e635", "#facc15", "#c084fc", "#fb923c", "#60a5fa", "#f87171"];
  for (let j = 0; j < [8, 10, 12, 14][tahap]; j++) {
    const jenis = ["lelaki", "tudung"][j % 2], n = j / 2 | 0, k = KEPALA[jenis], b = PAKAIAN[jenis], c = w[j % w.length];
    const o = orang({ jenis, k: jenis === "lelaki" ? "L" : "P", kepala: k[n % 4][0], baju: b[(n + 1) % b.length][0], kulit: CERAH, cerah: 1 }, { ringan: true });
    o.pegang[1].add(Stik(c)); o.g.visible = false; dunia.adegan.add(o.g); P.pen.push({ w: o, c, j, aktif: false, hilang: 0 });
  }
}
function PanelLagu(k, L) {
  let e = el("panelLagu");
  if (!e) return;
  if (k == null) {
    e.hidden = true;
    return;
  }
  el("plTajuk").textContent = "\u{1F3A4} " + Bunyi.gaya[k], el("plTeks").textContent = L.join("\n").replace(/\n{3,}/g, "\n\n"), el("plLirik").open = !tegak(), el("plHenti").onclick = () => {
    window.__nyHenti && window.__nyHenti();
  }, e.hidden = false;
}
function BinaKesan() {
  window.__jb = { px: 0, pz: 0, jarak: 0 };
  let a = ketua.find((c) => c.d.id === "azwan");
  if (!a || !a.tp) return;
  let r = BILIK.bahasa, co = Math.cos(r.ry), si2 = Math.sin(r.ry), b = a.tp.berdiri, dx = b.x - r.x, dz = b.z - r.z, lx = dx * co - dz * si2, lz = dx * si2 + dz * co, g = new Group();
  g.visible = false, dunia.adegan.add(g);
  let kg = new ConeGeometry(0.62, 1, 28, 1, true);
  kg.translate(0, -0.5, 0);
  let kt2 = kanvas(4, 128, (c, w, h) => {
    let n = c.createLinearGradient(0, 0, 0, h);
    n.addColorStop(0, "rgba(255,255,255,1)"), n.addColorStop(1, "rgba(255,255,255,.04)"), c.fillStyle = n, c.fillRect(0, 0, w, h);
  }), tb = cahayaBulat(), bg = new PlaneGeometry(1.4, 1.4);
  bg.rotateX(-Math.PI / 2);
  let kon = [[-1.5, -1.1], [1.5, -1.1], [-1.3, 1.2], [1.3, 1.2], [0, -1.8]].map(([ox, oz]) => {
    let X = Math.max(-r.w / 2 + 0.45, Math.min(r.w / 2 - 0.45, lx + ox)), Z = Math.max(-r.d / 2 + 0.45, Math.min(r.d / 2 - 0.45, lz + oz)), w = keDunia(r, X, Z), m = new Mesh(kg, new MeshBasicMaterial({ map: kt2, color: "#fff", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, toneMapped: false })), bb = new Mesh(bg, new MeshBasicMaterial({ map: tb, color: "#fff", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false })), lamp = new Mesh(new CylinderGeometry(0.1, 0.14, 0.14, 14), new MeshBasicMaterial({ color: "#fff", toneMapped: false })), badan = new Mesh(new CylinderGeometry(0.13, 0.13, 0.12, 14), bahan("#111827", { metalness: 0.7, roughness: 0.3 }));
    m.renderOrder = 5, bb.renderOrder = 2, lamp.position.set(w.x, TINGGI - 0.2, w.z), badan.position.set(w.x, TINGGI - 0.1, w.z), g.add(m, bb, lamp, badan);
    return { m, b: bb, lamp, badan, ax: w.x, az: w.z, ay: TINGGI - 0.2, ax0: w.x, az0: w.z };
  });
  window.__pt = { g, kon, k: 0, bawah: new Vector3(0, -1, 0), v: new Vector3() };
  let LZ = new PointLight("#fff3dc", 0, 0, 2);
  dunia.adegan.add(LZ), window.__pt.LZ = LZ;
}
function KesanBingkai(i, t) {
  let J = window.__jb, p = pemain.g.position;
  if (J) {
    let gerak = false;
    if (bergerak() && pemain.g.visible) {
      let d = Math.hypot(p.x - J.px, p.z - J.pz);
      d < 0.6 && (J.jarak += d, gerak = d / Math.max(i, 1e-3) > 0.5);
    }
    J.px = p.x, J.pz = p.z, gerak ? J.jarak > 0.7 && (J.jarak = 0, window.Bunyi && Bunyi.langkah()) : J.jarak = Math.min(J.jarak, 0.5);
  }
  let P = window.__pt;
  if (P) {
    let A = window.__pentasT, on = !!(A && A.on && kawasan.id === "bahasa");
    P.k += ((on ? 1 : 0) - P.k) * Math.min(1, i * 2.5), P.g.visible = P.k > 0.01, Konsert(i, t, P, A);
    if (P.g.visible) {
      let a = ketua.find((c) => c.d.id === "azwan"), q = a.w.g.position, bt = A ? Math.max(0, (performance.now() - A.t0) / 1e3 * A.bpm / 60) : 0, pl = 1 - bt % 1;
      P.kon.forEach((o, j) => {
        let sd = j * 1.9 + t * (0.7 + 0.13 * j), tx = q.x + Math.cos(sd) * 0.55, tz = q.z + Math.sin(sd * 1.3) * 0.5, d = P.v.set(tx - o.ax, q.y + 0.02 - o.ay, tz - o.az), L = d.length();
        d.multiplyScalar(1 / L), o.m.position.set(o.ax, o.ay, o.az), o.m.scale.set(1, L, 1), o.m.quaternion.setFromUnitVectors(P.bawah, d);
        let col = o.m.material.color.setHSL((j * 0.21 + Math.floor(bt) * 0.137) % 1, 1, 0.55);
        o.m.material.opacity = P.k * (0.13 + 0.08 * pl), o.b.material.color.copy(col), o.b.material.opacity = P.k * (0.55 + 0.4 * pl), o.b.position.set(tx, q.y + 0.03, tz), o.lamp.material.color.copy(col);
      });
    }
  }
}
/** Bina pelukis, dunia, pemain dan keempat-empat Ketua Bidang. */
async function sedia3D() {
  pelukis = new WebGLRenderer({ canvas: el("kanvas"), antialias: tahap < 2 || TELEFON, powerPreference: "high-performance" });
  pelukis.shadowMap.enabled = true; pelukis.shadowMap.type = PCFSoftShadowMap; pelukis.toneMapping = ACESFilmicToneMapping;
  kamera = new PerspectiveCamera(55, 1, 0.1, 160); sinar = new Raycaster(); sinarKam = new Raycaster();
  const adegan = new Scene(); dunia = await bina(adegan); pelukis.toneMappingExposure = dunia.dedahan;
  komposer = new EffectComposer(pelukis, new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 }));
  for (const p of [new RenderPass(adegan, kamera), new ShaderPass(HAD_CAHAYA), new UnrealBloomPass(new Vector2(256, 256), ...dunia.bloom), new OutputPass()]) komposer.addPass(p);
  isi = new SpotLight("#fff1dd", 1.5, 14, 0.34, 0.95, 0); adegan.add(isi, isi.target);
  pemain = orang(watak); pemain.g.visible = false; adegan.add(pemain.g);
  penanda = new Mesh(new RingGeometry(0.2, 0.25, 48), new MeshBasicMaterial({ color: "#e8c27a", transparent: true, depthWrite: false })); penanda.rotation.x = -Math.PI / 2; penanda.visible = false; adegan.add(penanda);
  window.addEventListener("resize", saiz); gunaTahap();
  for (const n of ketua) {
    n.tp = dunia.guru[n.d.id]; n.w = orang({ ...n.d.watak, npc: 1 }); n.w.kerja(n.tp.meja); n.w.sedia.then(() => sediaBahan(n.w.g, true)).then(() => { n.bolehHangat = 1; }); n.w.label(n.d.nama, n.d.peranan); n.w.tunjukLabel(false); n.w.g.position.set(n.tp.duduk.x, 0, n.tp.duduk.z); n.yaw = n.tp.yaw; n.w.g.rotation.y = n.yaw; n.w.aksi("duduk_kerusi", 0);
    n.kena = new Mesh(new BoxGeometry(0.8, 1.9, 0.8), new MeshBasicMaterial({ visible: false })); n.kena.position.y = 0.95; n.kena.userData.guru = n; n.w.g.add(n.kena); adegan.add(n.w.g);
  }
  const kon = (n) => new MeshBasicMaterial({ color: "#fff1c1", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, ...n }), t = new Mesh(new ConeGeometry(0.85, 3.3, 32, 1, true), kon({ side: DoubleSide })); t.position.y = 1.65;
  const e = new Mesh(new PlaneGeometry(2.2, 2.2), kon({ map: cahayaBulat() })); e.rotation.x = -Math.PI / 2; e.position.y = 0.02;
  cahayaTari = new Group(); cahayaTari.add(t, e); cahayaTari.userData = { k: 0, kon: t, bulatan: e }; cahayaTari.visible = false; adegan.add(cahayaTari);
  sediaInput(); BinaKesan();
  rakan = buatRakan({ adegan, lokasi: "erph", sembang: "erph", kamera, tahap: () => tahap, had: [-15, 17, -15, 6], bilaMesej: (m) => pemain.cakap(m, 6), papar: (r) => bergerak() && !window.__lp && dunia.kumpulan[bilikDi(r.x, r.z)].visible,
    saya: () => { const a = pemain.aksiKini(), duduk = a === "duduk_sofa"; return { x: pemain.g.position.x, z: pemain.g.position.z, ry: pemain.g.rotation.y, duduk, tari: sentuhan ? "tekan" : !duduk && sahTari(a) ? a : null, lompatN: pemain.lompatN(), nama: watak.nama || namaPanggilan(namaAkaun), watak, mata: false }; } });
}
// ---------- Pemanasan: program, tekstur dan geometri setiap bilik disediakan semasa skrin memuatkan, bukan semasa pintu dibuka ----------
const petaBahan = ["map", "normalMap", "emissiveMap", "roughnessMap", "alphaMap"], rehatSekejap = () => new Promise((f) => setTimeout(f, 0));
async function sediaBahan(objek, sabar) {
  const L = new Set(); objek.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) for (const p of petaBahan) if (m[p]?.image) L.add(m[p]); });
  const lama = pelukis.getRenderTarget(); pelukis.setRenderTarget(tahap > 1 ? komposer.renderTarget1 : null); const siap = pelukis.compileAsync(objek, kamera, dunia.adegan); pelukis.setRenderTarget(lama); await siap.catch(() => {});
  let t = performance.now(); for (const m of L) { pelukis.initTexture(m); if (performance.now() - t > (sabar ? 6 : 40)) { await rehatSekejap(); t = performance.now(); } }
}
async function panaskan() {
  const G = Object.values(dunia.kumpulan), nampak = G.map((g) => g.visible), tapis = []; for (const g of G) g.visible = true; await sediaBahan(dunia.adegan);
  dunia.adegan.traverse((o) => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; tapis.push(o); } }); if (tahap > 1) komposer.render(0); else pelukis.render(dunia.adegan, kamera);
  for (const o of tapis) o.frustumCulled = true; G.forEach((g, i) => { g.visible = nampak[i]; });
}
// ---------- Kualiti automatik (3 tertinggi, 0 paling ringan), dikongsi dengan lobi ----------
function gunaTahap() {
  dunia.tunjuk.pantul = tahap > 2; const m = dunia.matahari.shadow, z = tahap > 1 ? 2048 : 1024; if (m.mapSize.x !== z) { m.mapSize.set(z, z); m.map?.dispose(); m.map = null; }
  pelukis.shadowMap.autoUpdate = tahap > 0; pelukis.shadowMap.needsUpdate = true; dunia.kelihatan(); saiz();
}
function semakKualiti(dt) {
  // Bingkai yang tersangkut semasa memuatkan avatar atau menukar pentas tidak dikira
  if (document.hidden || dt > 0.12 || sedangMuat()) { kiraan.n = kiraan.jum = 0; kiraan.rehat = Math.max(kiraan.rehat, 1); return; }
  if ((kiraan.rehat -= dt) > 0) return; kiraan.n++; kiraan.jum += dt; if (kiraan.n < 90) return;
  const p = kiraan.jum / kiraan.n, tukar = (t) => { tahap = t; try { localStorage.setItem("virtual-school-tahap", JSON.stringify({ t, m: Date.now() })); } catch { /* storan disekat */ } gunaTahap(); kiraan.rehat = 2; kiraan.laju = 0; }; kiraan.n = kiraan.jum = 0;
  if (p > 0.0335 && tahap > 0) tukar(tahap - 1);
  else if (p < 0.019 && tahap < TAHAP_ASAL && kiraan.naik < 3) { if (++kiraan.laju >= 3) { kiraan.naik++; tukar(tahap + 1); } } else kiraan.laju = 0;      // peranti ternyata mampu: naik semula
}
function titikSkrin(i) {
  return new Vector2(i.clientX / window.innerWidth * 2 - 1, 1 - i.clientY / window.innerHeight * 2);
}
function kenaHologram(i) {
  sinar.setFromCamera(titikSkrin(i), kamera);
  let t = sinar.intersectObjects(dunia.hologram.filter((e) => e.di === kawasan.id).map((e) => e.kena), false)[0];
  return t ? t.object.userData.h : null;
}
function kenaKetua(i) {
  sinar.setFromCamera(titikSkrin(i), kamera);
  let t = sinar.intersectObjects(ketua.filter((e) => e.w && e.d.bilik === kawasan.id).map((e) => e.kena), false)[0];
  return t ? t.object.userData.guru : null;
}
function dekatiKetua(i) {
  if (!i) return;
  if (!pelukis || !i.w) {
    mulaBual(i);
    return;
  }
  if (mod !== "main" || bual === i) return;
  tutupBual();
  let t = i.tp, e = pemain.g.position;
  if (Math.hypot(e.x - t.depan.x, e.z - t.depan.z) < 0.4) {
    henti(false), bangun(), arah.hadap = t.yawDepan, mulaBual(i);
    return;
  }
  jalanKe(cariLaluan(t.depan.x, t.depan.z), { hadap: t.yawDepan }).then((n) => {
    n && mod === "main" && mulaBual(i);
  });
}
function mulaBual(i) {
  bual = i, clearTimeout(jamPetunjuk), el("petunjuk").classList.add("pudar"), i.w && ((TARIAN.has(pemain.aksiKini()) || pemain.aksiKini() === "tidur") && pemain.aksi(null, jam()), i.keadaan = "berdiri", i.w.aksi(null, jam())), mulaDialog({ guru: i.d, warna: (BIDANG.find((t) => t.id === i.d.bilik) || {}).warna, subjek: SUBJEK[i.d.bilik], namaPemain: namaPanggilan(watak.nama || namaAkaun), pautan: pautan(), keSubjek: (t, e) => {
    tutupBual(), keHologram(e, t);
  }, tutup: () => {
    bual === i && (bual = null), i.keadaan = "duduk";
  } });
}
function maklum(i) {
  let t = el("petunjuk");
  t.textContent = i, t.classList.remove("pudar"), clearTimeout(jamPetunjuk), clearTimeout(jamMaklum), jamMaklum = setTimeout(() => t.classList.add("pudar"), 2200);
}
function bangun() {
  tempatDuduk && (pemain.g.position.set(tempatDuduk.keluar.x, 0, tempatDuduk.keluar.z), tempatDuduk = null, pemain.aksiKini() === "duduk_sofa" && pemain.aksi(null, jam()));
}
function dudukSofa() {
  let i = pemain.g.position, t = (n) => Math.hypot(n.keluar.x - i.x, n.keluar.z - i.z), e = [...dunia.sofa].sort((n, s) => t(n) - t(s))[0];
  !e || tempatDuduk === e || jalanKe(cariLaluan(e.keluar.x, e.keluar.z), { hadap: e.yaw }).then((n) => {
    !n || mod !== "main" || (tempatDuduk = e, pemain.aksi("duduk_sofa", jam()), kam.depan = e.yaw + Math.PI - 0.55);
  });
}
function aksi(i) {
  if (!pemain || !sudahMasuk || mod !== "main") return;
  let t = jam();
  if (kekunci.clear(), i === "lari") {
    lari = !lari, kemasLari(), maklum(lari ? "Mod lari dihidupkan" : "Mod berjalan");
    return;
  }
  if (i === "lompat") {
    (tempatDuduk || pemain.aksiKini() === "tidur" || pemain.aksiKini() === "duduk_lantai") && (bangun(), pemain.aksi(null, t)), pemain.lompat();
    return;
  }
  if (i === "lambai") {
    kam.depan = arah.yaw + Math.PI - 0.55;
    pemain.lambai(2.4);
    return;
  }
  if (i === "tepuk") {
    kam.depan = arah.yaw + Math.PI - 0.55;
    pemain.tepuk(2.4);
    return;
  }
  if (henti(false), i === "duduk_sofa") {
    dudukSofa();
    return;
  }
  if (bangun(), i === "berdiri") {
    pemain.aksi(null, t);
    return;
  }
  if (i === "random") {
    let e = Object.keys(LUCU).filter((n) => n !== rawakAkhir);
    i = rawakAkhir = e[Math.floor(Math.random() * e.length)], maklum(LUCU[i]);
  }
  pemain.aksi(i, t);
  if (TARIAN.has(i) || i === "duduk_lantai") kam.depan = arah.yaw + Math.PI - 0.55;
}
/** Butang Lari di skrin mengikut keadaan semasa. */
const kemasLari = () => { const b = el("btnLari"); b.setAttribute("aria-pressed", String(lari)); };
function kemasAksi() {
  let i = pemain ? pemain.aksiKini() : null;
  for (let t of el("aksiPanel").querySelectorAll("[data-aksi]")) {
    let e = t.dataset.aksi;
    e === "lari" ? (t.textContent = "Lari: " + (lari ? "On" : "Off"), t.setAttribute("aria-pressed", lari ? "true" : "false")) : t.hasAttribute("aria-pressed") && t.setAttribute("aria-pressed", i === e ? "true" : "false");
  }
}
// Menekan skrin: telunjuk lurus, jari lain dilipat, siku bengkok; hujung telunjuk menuju ke titik sebenar pada panel, badan dan kepala kekal tegak, kamera beralih ke sisi.
/** Jarak pusat badan avatar ke skrin semasa menekan (m): lengan hampir lurus, hujung telunjuk tepat di skrin. */
const JARAK_SENTUH = 0.6;
let sentuhan = null; const mudahT = (k) => k * k * (3 - 2 * k);
function tekanHologram(i) {
  if (sentuhan) return; henti(false); const h = BILIK[i.di].ry + Math.PI; arah.yaw = h; arah.hadap = null; kekunci.clear();
  const e = pemain.g.position, sela = (y) => { sinarKam.set(new Vector3(e.x, 1.35, e.z), new Vector3(-Math.sin(y), 0.1, -Math.cos(y)).normalize()); sinarKam.far = 3; return sinarKam.intersectObjects(dunia.dinding, false)[0]?.distance ?? 3; }, a = h + 0.95, b = h - 0.95;
  sentuhan = { i, t: 0, siap: 0, sisi: sela(b) > sela(a) + 0.2 ? b : a };
}
/** Fasa: siku berlipat lalu lengan dihulur 0.85 s, tekan 0.14 s, tahan 0.2 s, lipat dan turun 0.6 s. */
function kemasSentuhan(dt) {
  const S = sentuhan; if (!S) return; S.t += dt; const t = S.t, i = S.i, k = i.kump, q = k.getWorldQuaternion(new Quaternion()), v = (x, y, z) => new Vector3(x, y, z).applyQuaternion(q), had1 = (u) => Math.min(1, Math.max(0, u)), w = t < 1.2 ? mudahT(had1(t / 0.38)) : 1 - mudahT(had1((t - 1.45) / 0.35)), lurus = t < 1.2 ? mudahT(had1((t - 0.27) / 0.58)) : 1 - mudahT(had1((t - 1.2) / 0.4)), dalam = had1((t - 0.85) / 0.14) * 0.065;
  const p = k.getWorldPosition(new Vector3()); p.y = Math.min(i.asasY + 0.3, Math.max(i.asasY - 0.36, 1.42)); p.add(v(0.13, 0, 0)); S.p ??= p.clone();      // paras bahu, dalam had panel
  // Badan kekal sejauh JARAK_SENTUH dari skrin; hanya lengan dihulur. Skrin yang timbul tidak sampai ke badan.
  S.asal ??= pemain.g.position.clone(); S.langkah ??= Math.max(-0.2, Math.min(0.1, v(0, 0, 1).dot(S.asal.clone().sub(S.p)) - JARAK_SENTUH));
  pemain.g.position.copy(S.asal).add(v(0, 0, -S.langkah * w));
  pemain.capai({ w, condong: 0, Right: { w: 1, lurus, neutral: 1, p: S.p, pj: S.p.clone().add(v(0, 0, 0.066 - dalam)), f: v(0, 0.5, -0.86), t: v(-0.15, -0.62, -0.78), j: 0.15, tunjuk: 1 } });
  if (t > 0.99 && !S.siap) { S.siap = 1; i.tekan = 1; window.Bunyi && Bunyi.tekan(); }
  if (t > 1.3 && S.siap === 1) { S.siap = 2; window.__hz = i; window.__hzT = performance.now(); window.Bunyi && Bunyi.zum(); }
  if (t >= 1.8) { sentuhan = null; pemain.g.position.copy(S.asal); pemain.capai(null); arah.hadap = arah.yaw; if (mod === "main" && sudahMasuk) bilaSubjek(i.subjek, maklumatBilik(i.di)); }
}
function butangPeta(i, t, e, n, s) {
  let r = document.createElement("button");
  r.type = "button", r.className = "peta-btn " + i;
  let a = document.createElement("span");
  if (i === "kawasan") {
    let o = document.createElement("i");
    s && o.style.setProperty("--warna", s), a.append(o);
  }
  if (a.append(t), r.append(a), e) {
    let o = document.createElement("small");
    o.textContent = e, r.append(o);
  }
  return r.onclick = n, r;
}
function bukaPeta() {
  let i = [], t = (e) => () => {
    tutupPanel("peta"), pelukis && mod === "main" && keBilik(e);
  };
  if (pelukis) {
    let e = butangPeta("kawasan", "Ruang Tamu", "Pintu ke semua bilik", t("tamu"));
    kawasan.id === "tamu" && e.setAttribute("aria-current", "true"), i.push(e);
  }
  for (let e of BIDANG) {
    let n = document.createElement("div");
    n.className = "peta-sek";
    let s = butangPeta("kawasan", BILIK[e.id].nama, SUBJEK[e.id].length + " subjek", pelukis ? t(e.id) : null, e.warna);
    pelukis && kawasan.id === e.id && s.setAttribute("aria-current", "true"), pelukis || (s.disabled = true);
    let r = document.createElement("div");
    r.className = "peta-rak", r.append(...SUBJEK[e.id].map((o) => butangPeta("subjek", o, "", () => {
      tutupPanel("peta"), keHologram(e.id, o);
    })));
    let a = ketuaBilik(e.id);
    if (a) {
      let o = butangPeta("subjek guru", "\u{1F4AC} Berbual dengan " + a.d.nama, "", () => {
        tutupPanel("peta"), dekatiKetua(a);
      });
      o.style.setProperty("--warna", e.warna), r.append(o);
    }
    n.append(s, r), i.push(n);
  }
  el("petaIsi").replaceChildren(...i), kekunci.clear(), bukaPanel("peta", el("petaTutup"));
}
function bukaAksi() {
  kemasAksi(), bukaPanel("aksiPanel");
}
function sediaInput() {
  let i = el("kanvas"), t = /* @__PURE__ */ new Map(), e = null, n = 0, s = false, r = (h) => Math.min(1.6, Math.max(0.5, h));
  i.addEventListener("pointerdown", (h) => {
    t.set(h.pointerId, { x: h.clientX, y: h.clientY }), e = t.size === 1 ? { x: h.clientX, y: h.clientY, lx: h.clientX, ly: h.clientY } : null, s = false, n = 0, adaPanel() && document.getElementById("aksiPanel").classList.contains("nampak") && tutupPanel("aksiPanel");
  }), i.addEventListener("pointermove", (h) => {
    if (!t.has(h.pointerId)) {
      h.pointerType === "mouse" && mod === "main" && (i.style.cursor = kenaHologram(h) || kenaKetua(h) ? "pointer" : "");
      return;
    }
    if (t.set(h.pointerId, { x: h.clientX, y: h.clientY }), t.size === 2) {
      let [d, m] = [...t.values()], _ = Math.hypot(d.x - m.x, d.y - m.y);
      n && mod === "main" && (zum = r(zum * n / _)), n = _;
      return;
    }
    if (e && (!s && Math.hypot(h.clientX - e.x, h.clientY - e.y) > 10 && (s = true), s)) {
      let d = h.clientX - e.lx, m = h.clientY - e.ly;
      e.lx = h.clientX, e.ly = h.clientY, mod === "pilih" ? arah.yaw += d * 0.012 : mod === "main" && (kam.yaw -= d * 6e-3, kam.pitch = Math.max(0.02, Math.min(0.85, kam.pitch + m * 4e-3))), kam.seretAkhir = performance.now();
    }
  });
  let a = (h) => {
    if (t.delete(h.pointerId), n = 0, h.type !== "pointerup" || !e || s || mod !== "main") {
      t.size || (e = null);
      return;
    }
    e = null;
    let d = kenaHologram(h);
    if (d) {
      keHologram(d.di, d.subjek);
      return;
    }
    let m = kenaKetua(h);
    if (m) {
      dekatiKetua(m);
      return;
    }
    let _ = sinar.intersectObjects([...Object.values(dunia.lantai), ...dunia.dinding], false)[0];
    if (_ && Object.values(dunia.lantai).includes(_.object) && boleh(_.point.x, _.point.z)) {
      let { x, z: p } = _.point;
      jalanKe(cariLaluan(x, p), { auto: false }), penanda.position.set(x, 0.02, p), penanda.visible = true, penanda.material.opacity = 1;
    }
  };
  i.addEventListener("pointerup", a), i.addEventListener("pointercancel", a), i.addEventListener("wheel", (h) => {
    mod === "main" && (zum = r(zum + Math.sign(h.deltaY) * 0.1));
  }, { passive: true }), el("btnLari").onclick = (ev) => { ev.currentTarget.blur(); aksi("lari"); }, el("zumMasuk").onclick = () => {
    zum = r(zum - 0.15);
  }, el("zumKeluar").onclick = () => {
    zum = r(zum + 0.15);
  }, window.addEventListener("keydown", (h) => {
    if (!sudahMasuk || mod !== "main" || h.target instanceof HTMLElement && h.target.closest("input, textarea") || adaPanel() && !["aksiPanel", "dialog"].includes(panelAtas())) return;
    let d = KEKUNCI_AKSI[h.code];
    if (d) {
      if (h.preventDefault(), h.repeat) return;
      document.activeElement instanceof HTMLButtonElement && document.activeElement.blur(), aksi(d), panelDibuka("aksiPanel") && kemasAksi();
      return;
    }
    h.repeat || kekunci.add(h.code);
  }), window.addEventListener("keyup", (h) => kekunci.delete(h.code)), window.addEventListener("blur", () => kekunci.clear());
  let o = el("bedik"), l = el("bedikTombol"), c = (h) => {
    if (bedik.tahan) {
      l.style.transform = "";
      return;
    }
    let d = o.getBoundingClientRect(), m = d.width / 2, _ = (h.clientX - d.left - m) / m, x = (h.clientY - d.top - m) / m, p = Math.max(1, Math.hypot(_, x));
    bedik.x = _ / p, bedik.z = x / p, l.style.transform = `translate(${bedik.x * 35}px, ${bedik.z * 35}px)`;
  }, u = () => {
    bedik.x = bedik.z = 0, bedik.tahan = false, l.style.transform = "", o.classList.remove("aktif");
  };
  o.addEventListener("pointerdown", (h) => {
    o.setPointerCapture(h.pointerId), o.classList.add("aktif"), mod === "main" && henti(false), c(h);
  }), o.addEventListener("pointermove", (h) => {
    o.hasPointerCapture(h.pointerId) && c(h);
  }), o.addEventListener("lostpointercapture", u);
}
function sediaButang() {
  el("btnPeta").onclick = bukaPeta, el("petaTutup").onclick = () => tutupPanel("peta"), el("peta").addEventListener("click", (i) => {
    i.target.id === "peta" && tutupPanel("peta");
  }), el("btnWatak").onclick = () => bukaWatak(), el("btnAksi").onclick = () => el("aksiPanel").classList.contains("nampak") ? tutupPanel("aksiPanel") : bukaAksi(), el("aksiTutup").onclick = () => tutupPanel("aksiPanel"), el("aksiPanel").addEventListener("click", (i) => {
    let t = i.target.closest("[data-aksi]");
    t && (aksi(t.dataset.aksi), t.dataset.aksi === "lari" ? kemasAksi() : tutupPanel("aksiPanel"));
  });
}
async function masukRuang() {
  pemain.tunjukLabel(false); mod = "masuk"; kam.yaw = Math.PI; kam.pitch = 0.2; kam.segera = true; bukaSambutan(); await new Promise((t) => setTimeout(t, 500));
  if (mod !== "masuk") return; await jalanKe([{ x: mulaX, z: 5.6, bebas: true }, { x: mulaX, z: 4.3, bebas: true }, { x: mulaX * 4, z: 0.6 + Math.random() * 0.9 }], { hadap: Math.PI });
  if (mod !== "masuk") return; tutupSambutan(); mod = "main"; paparUI(true); tunjukPetunjuk();
}
// ---------- Pemilih watak (panel sama seperti lobi) ----------
function bukaWatak() {
  if (mod !== "main") return; henti(false); bangun(); tutupSemua(); paparUI(false); kekunci.clear(); pemain.aksi(null, jam());
  sebelumPilih = { x: pemain.g.position.x, z: pemain.g.position.z, yaw: arah.yaw, kamYaw: kam.yaw }; mod = "pilih"; tukarKawasan("tamu"); pemain.g.position.set(MULA.x, 0, MULA.z + 0.6); arah.yaw = 0; kam.segera = true; pemilih.buka(watak);
}
function tamatWatak() {
  const a = sebelumPilih; pemain.g.position.set(a.x, 0, a.z); arah.yaw = a.yaw; kam.yaw = a.kamYaw; kam.segera = true; mod = "main"; tukarKawasan(bilikDi(a.x, a.z)); paparUI(true);
}
function gerakPemain(i, t) {
  let e = pemain.g.position, n = e.x, s = e.z, r = (...d) => d.some((m) => kekunci.has(m)) ? 1 : 0, a = mod === "main" && !sentuhan ? r("KeyW", "ArrowUp") - r("KeyS", "ArrowDown") - bedik.z : 0, o = mod === "main" && !sentuhan ? r("KeyD", "ArrowRight") - r("KeyA", "ArrowLeft") + bedik.x : 0, l = false, c = 2.2, u = Math.abs(a) > 0.05 || Math.abs(o) > 0.05;
  u || (kam.ruj = null);
  if (tempatDuduk && !u && !laluan.titik.length) {
    let d = Math.min(1, i * 5);
    if (performance.now() - kam.seretAkhir < 300) kam.depan = null; if (kam.depan != null) { arah.hadap = null; kam.yaw += beza(kam.yaw, kam.depan) * (1 - Math.exp(-i * 2.5)); }      // kamera ke hadapan supaya gaya duduk kelihatan
    e.x += (tempatDuduk.x - e.x) * d, e.z += (tempatDuduk.z - e.z) * d, arah.yaw += beza(arah.yaw, tempatDuduk.yaw) * Math.min(1, i * 8), arah.hadap != null && (kam.yaw += beza(kam.yaw, arah.hadap) * Math.min(1, i * 4), (Math.abs(beza(kam.yaw, arah.hadap)) < 0.01 || performance.now() - kam.seretAkhir < 1500) && (arah.hadap = null)), arah.laju = 0, pemain.g.rotation.y = arah.yaw, pemain.anim(i, 0, t);
    return;
  }
  if (tempatDuduk && bangun(), u) {
    let k = Math.atan2(o, a);
    (kam.ruj == null || Math.abs(beza(kam.ruk, k)) > 0.35 || performance.now() - kam.seretAkhir < 200) && (kam.ruj = kam.yaw, kam.ruk = k);
    let d = Math.sin(kam.ruj), m = Math.cos(kam.ruj), _ = d * a - m * o, x = m * a + d * o, p = Math.hypot(_, x);
    henti(false), arah.hadap = null, l = true, c = 3.3;
    for (let S of dunia.pintu) {
      let w = Math.sin(S.ry), T = Math.cos(S.ry), g = Math.cos(S.ry), b = -Math.sin(S.ry), D = e.x - S.x, P = e.z - S.z, U = D * w + P * T, N = D * g + P * b;
      if (Math.abs(U) < 2.2 && Math.abs(N) < 1.5 && (_ * w + x * T) * (U < 0 ? -1 : 1) < -0.3 * p) {
        let z = N * Math.min(1, i * 5);
        boleh(e.x - g * z, e.z - b * z) && (e.x -= g * z, e.z -= b * z);
      }
    }
    let f = LAJU_JALAN * gandaLaju() * i / Math.max(1, p), v = e.x + _ * f, E = e.z + x * f;
    boleh(v, e.z) && (e.x = v), boleh(e.x, E) && (e.z = E), arah.yaw += beza(arah.yaw, Math.atan2(_, x)) * Math.min(1, i * 12);
  } else if (laluan.titik.length) {
    let d = laluan.titik[0], m = d.x - e.x, _ = d.z - e.z, x = Math.hypot(m, _);
    if (x < 0.06) {
      if (laluan.titik.shift(), !laluan.titik.length) {
        let p = laluan.selesai;
        laluan.selesai = null, arah.hadap = laluan.hadap, penanda.visible = false, p && p(true);
      }
    } else {
      let p = Math.min(x, laluan.laju * gandaLaju() * i), f = e.x + m / x * p, v = e.z + _ / x * p;
      d.bebas || boleh(f, v) ? (e.x = f, e.z = v) : boleh(f, e.z) ? e.x = f : boleh(e.x, v) && (e.z = v), arah.yaw += beza(arah.yaw, Math.atan2(m, _)) * Math.min(1, i * 10), l = true, laluan.auto && (c = 4), Math.hypot(e.x - n, e.z - s) < 1e-4 ? ++laluan.sekat > 8 && (laluan.ulang = (laluan.ulang || 0) + 1, laluan.ulang < 4 && !d.bebas ? (laluan.sekat = 0, laluan.titik = [...cariLaluan(laluan.titik[laluan.titik.length - 1].x, laluan.titik[laluan.titik.length - 1].z)]) : henti(false)) : laluan.sekat = 0;
    }
  } else if (arah.hadap != null) {
    arah.yaw += beza(arah.yaw, arah.hadap) * Math.min(1, i * 6);
    let d = performance.now() - kam.seretAkhir < 1500 || !!bual;
    d || (kam.yaw += beza(kam.yaw, arah.hadap) * Math.min(1, i * 4)), Math.abs(beza(arah.yaw, arah.hadap)) < 0.01 && (d || Math.abs(beza(kam.yaw, arah.hadap)) < 0.01) && (arah.hadap = null);
  }
  if (u || laluan.titik.length || performance.now() - kam.seretAkhir < 300) kam.depan = null;       // kamera ke hadapan semasa menari sehingga pemain bergerak atau menyeret
  if (kam.depan != null) kam.yaw += beza(kam.yaw, kam.depan) * (1 - Math.exp(-i * 2.5));
  let h = Math.hypot(e.x - n, e.z - s);
  arah.laju += (h / Math.max(i, 1e-3) - arah.laju) * Math.min(1, i * 10);
  if (performance.now() - kam.seretAkhir < 1500 || bual || arah.hadap != null || kam.depan != null) kam.ikut = false;
  else if (h > 1e-4 && l || kam.ikut) {
    let d = beza(kam.yaw, arah.yaw);
    Math.abs(d) < c ? (kam.yaw += Math.sign(d) * Math.min(Math.abs(d) * Math.min(1, i * 1.8), i * 1.5), kam.ikut = Math.abs(d) > 0.01) : kam.ikut = false;
  }
  pemain.g.rotation.y = arah.yaw, pemain.anim(i, arah.laju, t);
}
function anjakPandangan() {
  let i = window.innerWidth, t = window.innerHeight;
  if (bergerak()) {
    let a = panelDibuka("dialog") ? el("dialog").querySelector(".dlg") : null, o = a ? a.getBoundingClientRect().top : t;
    if (anjakDialog += (Math.max(0, (t - o) / 2) - anjakDialog) * 0.12, anjakDialog > 1) return kamera.setViewOffset(i, t, 0, anjakDialog, i, t), 1;
    anjakDialog = 0;
  }
  let e = bergerak() ? null : ["login", "tukar", "watak"].map(el).find((a) => !a.hidden && !a.classList.contains("pergi"));
  if (!e) return kamera.view && kamera.view.enabled && kamera.clearViewOffset(), 1;
  let n = 0, s = 0, r = 1;
  if (kadBawah()) {
    let a = e.offsetTop;
    s = t / 2 - a / 2, r = Math.max(0.25, a / t);
  } else n = e.id === "watak" ? (i - e.offsetLeft) / 2 : -((e.offsetLeft + e.offsetWidth + i) / 2 - i / 2);
  return kamera.setViewOffset(i, t, n, s, i, t), r;
}
function gerakKamera(i, t) {
  let e = pemain.g.position, n = anjakPandangan(), s = 1 - Math.exp(-i * 9);
  if (mod === "latar") {
    let r = t * 0.07;
    kamKe.set(Math.sin(r) * 4.2, 2.3, Math.cos(r) * 3.6), kamLihat.set(0, 1.3, 0), s = 1 - Math.exp(-i * 3.2);
  } else if (mod === "pilih") {
    let r = 2.7 / n / (2 * Math.tan(MathUtils.degToRad(kamera.fov / 2)));
    kamKe.set(e.x, 1.2, e.z + Math.max(2.4, r)), kamLihat.set(e.x, 0.95, e.z), s = 1 - Math.exp(-i * 6);
  } else {
    let r = (tegak() ? 5.2 : 4.1) * zum * (1 - 0.38 * (window.__hz ? window.__hz.zk : 0));
    if (sentuhan && mod === "main") kam.yaw += beza(kam.yaw, sentuhan.sisi) * (1 - Math.exp(-i * 5)), kam.pitch += (0.12 - kam.pitch) * (1 - Math.exp(-i * 5)), r = tegak() ? 3 : 2.4, kamLihat.set(e.x + Math.sin(arah.yaw) * 0.3, 1.35, e.z + Math.cos(arah.yaw) * 0.3); else if (kamLihat.set(e.x, 1.35, e.z), window.__lp && window.__lp.k > 0) {
      let L = window.__lp, k = L.k;
      r = r + ((tegak() ? 8.6 : 10) - r) * k, kamLihat.set(e.x + (L.x - e.x) * 0.45 * k, 1.35 + 0.5 * k, e.z + (L.z - e.z) * 0.45 * k), performance.now() - kam.seretAkhir > 1500 && (kam.yaw += beza(kam.yaw, Math.atan2(L.x - e.x, L.z - e.z)) * Math.min(1, i * 2) * k, kam.pitch += (0.4 - kam.pitch) * Math.min(1, i * 2) * k);
    } else if (bual && bual.w && mod === "main") {
      let u = bual.w.g.position, h = Math.atan2(u.x - e.x, u.z - e.z);
      performance.now() - kam.seretAkhir > 1500 && (kam.yaw += beza(kam.yaw, h + 0.55) * Math.min(1, i * 3), kam.pitch += (0.2 - kam.pitch) * Math.min(1, i * 3)), r = (tegak() ? 3.6 : 3.3) * Math.min(zum, 1.2), kamLihat.set(e.x + (u.x - e.x) * 0.6, 1.25, e.z + (u.z - e.z) * 0.6);
    }
    let a = Math.cos(kam.pitch);
    kamArah.set(Math.sin(kam.yaw) * a, -Math.sin(kam.pitch), Math.cos(kam.yaw) * a), sinarKam.set(kamLihat, kamArah.clone().negate()), sinarKam.far = r + 0.3;
    let o = window.__lp ? null : sinarKam.intersectObjects(mod === "main" ? [...dunia.dinding, dunia.fasad] : dunia.dinding, false)[0], l = o ? Math.max(0.55, o.distance - 0.25) : r;
    kamKe.copy(kamLihat).addScaledVector(kamArah, -l);
    let c = !Object.values(BILIK).some((u) => {
      let h = u.lantaiD;
      return kamKe.x > h.x1 && kamKe.x < h.x2 && kamKe.z > h.z1 && kamKe.z < h.z2;
    });
    kamKe.y = window.__lp ? kamKe.y : Math.min(kamKe.y, c ? 3.9 : 2.95), o && kamKe.distanceToSquared(kamLihat) < kam.pos.distanceToSquared(kamLihat) && (s = 1 - Math.exp(-i * 20));
  }
  kam.segera && (s = 1, kam.segera = false), kam.pos.lerp(kamKe, s), kam.lihat.lerp(kamLihat, s), (mod === "main" || mod === "masuk") && (pemain.g.visible = kam.pos.distanceTo(kamLihat) > 0.62), kamera.position.copy(kam.pos), kamera.lookAt(kam.lihat);
}
function bingkai(i) {
  const sebenar = Math.max(0, (i - masaLalu) / 1e3 || 0); let t = Math.min(0.05, sebenar);
  masaLalu = i;
  let e = i / 1e3, n = pemain.g.position;
  bergerak() ? (kemasSentuhan(t), gerakPemain(t, e), tukarKawasan(bilikDi(n.x, n.z))) : mod === "pilih" && (pemain.g.rotation.y = arah.yaw, pemain.anim(t, 0, e));
  let s = /* @__PURE__ */ new Set();
  if (bergerak()) for (let o of dunia.pintu) Math.hypot(n.x - o.x, n.z - o.z) < 2.1 && s.add(o.di === "tamu" ? o.ke : o.di);
  for (let o of dunia.pintu) {
    let l = s.has(o.di === "tamu" ? o.ke : o.di);
    o.buka += ((l ? 1 : 0) - o.buka) * Math.min(1, t * 6), o.buka > 0.5 != !!o._s && (o._s = o.buka > 0.5, window.Bunyi && Bunyi.pintu(o._s)), o.daun.forEach((c, u) => { c.position.x = (u ? 1 : -1) * (o.LP / 4 + o.buka * (o.LP / 2 - 0.05)); });
  }
  dunia.sapuan.offset.y = -(e * 0.3 % 1);
  let r = null, a = 2.6;
  for (let o of dunia.hologram) {
    if (o.di !== kawasan.id) continue;
    let l = Math.hypot(n.x - o.wx, n.z - o.wz);
    l < a && (a = l, r = o);
  }
  window.__hz && el("fail").hidden && performance.now() - window.__hzT > 1500 && (window.__hz = null);
  for (let o of dunia.hologram) o.terang += ((o === r ? 1 : 0) - o.terang) * Math.min(1, t * 5), o.tekan = Math.max(0, o.tekan - t * 3), o.zk += ((window.__hz === o ? 1 : 0) - o.zk) * Math.min(1, t * 4), o.kump.scale.setScalar(1 + o.zk * 0.2), o.kump.position.z = o.asasZ + o.zk * 0.06, o.kump.position.y = o.asasY + Math.sin(e * 1.6 + o.i) * 0.025 + o.zk * 0.12, o.panel.scale.setScalar(1 + o.terang * 0.06 + Math.sin(o.tekan * Math.PI) * 0.1), o.panel.material.opacity = 0.94 + o.terang * 0.06, o.halo.material.opacity = 0.16 + o.terang * 0.3 + o.tekan * 0.3;
  penanda.visible && penanda.scale.setScalar(1 + Math.sin(e * 6) * 0.08), kemasKetua(t, e), gerakKamera(t, e), KesanBingkai(t, e), bergerak() && rakan.kemas(t, e);
  for (const f of dunia.gerak) f(e);
  dunia.kelihatan();
  const M = pemain.g.position; isi.position.set(kamera.position.x, Math.max(1.8, kamera.position.y + 0.4), kamera.position.z); isi.target.position.set(M.x, 1.3, M.z); isi.visible = tahap > 0 && !window.__lp;
  semakKualiti(sebenar);          // sebelum melukis: penukaran saiz mengosongkan kanvas
  if (tahap > 1) komposer.render(t); else pelukis.render(dunia.adegan, kamera);
}
let hangatAkhir = 0;
/** Setiap ketua dilukis sekali lebih awal supaya tidak tersangkut semasa pintu dibuka. */
function hangatkan(s, t) { if (!s.bolehHangat || s.hangat || t - hangatAkhir < 0.3) return false; s.hangat = 1; hangatAkhir = t; return true; }
function kemasKetua(i, t) {
  let e = pemain.g.position, n = bergerak() && TARIAN.has(pemain.aksiKini());
  for (let s of ketua) {
    if (!s.w) continue;
    let r = s.tp, a = s.keadaan === "berdiri" || s.ny, o = s.pp ? s.pp : a ? r.berdiri : r.duduk, l = s.w.g.position, c = Math.min(1, i * (s.pp ? 14 : 4));
    l.x += (o.x - l.x) * c, l.z += (o.z - l.z) * c, s.yaw += beza(s.yaw, s.ppYaw != null ? s.ppYaw : a ? Math.atan2(e.x - l.x, e.z - l.z) : r.yaw) * Math.min(1, i * 6), s.w.g.rotation.y = s.yaw, !a && s.w.aksiKini() !== "duduk_kerusi" && Math.hypot(o.x - l.x, o.z - l.z) < 0.12 && s.w.aksi("duduk_kerusi", t), n && kawasan.id === s.d.bilik && bual !== s ? (t - s.tepukAkhir > 2.6 && (s.tepukAkhir = t, s.w.tepuk(2.2)), s.reaksi !== pemain.aksiKini() && (s.reaksi = pemain.aksiKini(), s.w.cakap(gelembungBersuara('erph/' + s.d.id, DIALOG[s.d.id].tepuk()), 3))) : n || (s.reaksi = null), (s.w.g.visible = !!window.__lp ? s.w.g.visible : dunia.kumpulan[s.d.bilik].visible || hangatkan(s, t)) && s.w.anim(i, s.lj || 0, t), s.w.tunjukLabel(bergerak() && kawasan.id === s.d.bilik && bual !== s);
  }
  if (bual && bual.w && Math.hypot(e.x - bual.w.g.position.x, e.z - bual.w.g.position.z) > 3.2 && tutupBual(), cahayaTari) {
    let s = cahayaTari.userData;
    s.k += ((n ? 1 : 0) - s.k) * Math.min(1, i * 4), cahayaTari.visible = s.k > 0.01, cahayaTari.position.set(e.x, 0, e.z), s.kon.material.opacity = 0.12 * s.k, s.bulatan.material.opacity = 0.55 * s.k;
  }
}
function namaPanggilan(i) {
  const gelar = ialahMurid(profil.peranan) ? "Adik" : "Cikgu";
  let t = String(i || "").replace(/^(cikgu|adik|cg\.?|encik|en\.?|puan|pn\.?|tuan|dr\.?|ustaz|ustazah)\s+/i, "").trim().split(/\s+/)[0] || "";
  return t ? (gelar + " " + t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()).slice(0, 20) : gelar;
}
async function mula3D() {
  await sedia3D(); mod = "latar"; dunia.tunjuk("tamu"); await panaskan().catch((r) => console.warn("Pemanasan", r)); masaLalu = performance.now(); if (!window.__UJI) pelukis.setAnimationLoop(bingkai); else window.__bingkai = bingkai;
}
function masukBilik({ nama: i, pilihSubjek: t, pautan: e }) {
  if (bilaSubjek = t, e && (pautan = e), namaAkaun = i || "", sudahMasuk = true, paparKad(null), !pelukis) {
    paparKad(null), paparUI(true), el("lokasi").textContent = "Bilik e-RPH", el("petunjuk").hidden = true, bukaPeta();
    return;
  }
  pemain.g.visible = true; mulaX = (Math.random() - 0.5) * 0.8; pemain.g.position.set(mulaX, 0, MULA.z); arah.yaw = Math.PI; masukRuang();
}
async function keluarBilik() {
  if (!pelukis || mod !== "main") return;
  bangun(), mod = "keluar", tutupSemua(), paparUI(false), kekunci.clear(), bedik.x = bedik.z = 0, pemain.aksi(null, 0);
  let i = cariLaluan(0, 4.3);
  i.push({ x: 0, z: 5.6, bebas: true }, { x: 0, z: 8.8, bebas: true }), await jalanKe(i), await new Promise((t) => setTimeout(t, 400));
}
function tamatSesi() {
  sentuhan && (sentuhan = null, pemain.capai(null)), sudahMasuk = false, kekunci.clear(), tutupSemua(), paparUI(false), buangSambutan(), pelukis && (henti(false), tempatDuduk = null, mod = "latar", pemain.aksi(null, 0), pemain.g.visible = false, penanda.visible = false, tukarKawasan("tamu"));
}
function Stik(c) {
  const g = new Group(); tambah(g, new CylinderGeometry(0.014, 0.014, 0.12, 12), bahanBiasa("#15181c", { roughness: 0.4 }));
  tambah(g, new CylinderGeometry(0.024, 0.024, 0.36, 12), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(2) }), 0, 0.23, 0);
  return g;
}
let TENGAH, dunia, pemain, pelukis, kamera, penanda, sinar, sinarKam, sudahMasuk, mod, zum, masaLalu, kawasan, bilaSubjek, namaAkaun, jamSambut, bedik, kekunci, arah, laluan, kam, kamKe, kamLihat, kamArah, lari, tempatDuduk, cahayaTari, rawakAkhir, anjakDialog, pautan, ketua, ketuaBilik, bual, jam, gandaLaju, KEKUNCI_AKSI, beza, tegak, kadBawah, sentuh, maklumatBilik, bergerak, jamPetunjuk, jamMaklum;
  TENGAH = { x: 0, z: 0.6 }, sudahMasuk = false, mod = "latar", zum = 1, masaLalu = 0, kawasan = BILIK.tamu, bilaSubjek = () => {
  }, namaAkaun = "", jamSambut = 0, bedik = { x: 0, z: 0, tahan: false }, kekunci = /* @__PURE__ */ new Set(), arah = { yaw: Math.PI, laju: 0, hadap: null }, laluan = { titik: [], laju: 3.2, hadap: null, auto: false, selesai: null, sekat: 0 }, kam = { yaw: Math.PI, pitch: 0.3, seretAkhir: -1e9, segera: true, pos: new Vector3(), lihat: new Vector3() }, kamKe = new Vector3(), kamLihat = new Vector3(), kamArah = new Vector3(), lari = false, tempatDuduk = null, cahayaTari = null, rawakAkhir = null, anjakDialog = 0, pautan = () => ({ auto: "", folder: "" }), ketua = KETUA.map((i) => ({ d: i, w: null, tp: null, kena: null, keadaan: "duduk", yaw: 0, sapa: -1e9, tepukAkhir: -1e9, reaksi: null })), ketuaBilik = (i) => ketua.find((t) => t.d.bilik === i), bual = null, jam = () => performance.now() / 1e3, gandaLaju = () => lari && mod === "main" ? LAJU_LARI / LAJU_JALAN : 1, KEKUNCI_AKSI = { ShiftLeft: "lari", ShiftRight: "lari", Space: "lompat", Digit1: "twist", Digit2: "sumazau", Digit3: "mengalai", Digit4: "zapin", Digit5: "silat", Digit6: "random", Numpad1: "twist", Numpad2: "sumazau", Numpad3: "mengalai", Numpad4: "zapin", Numpad5: "silat", Numpad6: "random" };
  beza = (i, t) => Math.atan2(Math.sin(t - i), Math.cos(t - i)), tegak = () => window.innerWidth < window.innerHeight, kadBawah = () => matchMedia("(max-aspect-ratio: 9/10)").matches, sentuh = () => !matchMedia("(pointer:fine)").matches, maklumatBilik = (i) => ({ nama: BILIK[i].nama, warna: (BIDANG.find((t) => t.id === i) || {}).warna }), bergerak = () => mod === "main" || mod === "masuk" || mod === "keluar";
  jamPetunjuk = 0;
  jamMaklum = 0;
  sediaButang();
  window.__bilik = { boleh, letak: (x, z) => { henti(false); pemain.g.position.set(x, 0, z); }, ketik: (x, z) => { jalanKe(cariLaluan(x, z), { auto: false }); }, pandu: (y) => { kam.yaw = y; }, pergi: (a, b) => { keBilik(b); }, lukis: () => { if (tahap > 1) komposer.render(0); else pelukis.render(dunia.adegan, kamera); }, pembantu: () => ketua, dunia: () => dunia, kamera: () => kamera, pemain: () => pemain, pelukis: () => pelukis, rakan: () => rakan, tahap: (t) => { if (t != null) { tahap = t; gunaTahap(); } return tahap; } };
  window.__erph = { tekan: (di, l) => keHologram(di, l), sentuh: () => sentuhan?.t ?? null, keluarJalan: () => keluarBilik(), kawasan: () => kawasan.id, mod: () => mod, pos: () => pemain ? { x: pemain.g.position.x, z: pemain.g.position.z } : null, berjalan: () => laluan.titik.length > 0, aksi: () => pemain?.aksiKini() ?? null, lari: () => lari, diSofa: () => !!tempatDuduk, mulaAksi: (i) => aksi(i), bual: () => bual ? bual.d.id : null, bualDengan: (i) => dekatiKetua(ketua.find((t) => t.d.id === i)), guru: () => ketua.map((i) => {
    if (!i.w) return { id: i.d.id };
    let t = i.w.g.position.clone().setY(1.1).project(kamera);
    return { id: i.d.id, bilik: i.d.bilik, keadaan: i.keadaan, aksi: i.w.aksiKini(), x: i.w.g.position.x, z: i.w.g.position.z, yaw: i.yaw, sx: (t.x + 1) / 2 * window.innerWidth, sy: (1 - t.y) / 2 * window.innerHeight };
  }), zum: () => zum, kam: () => ({ yaw: kam.yaw, pitch: kam.pitch, x: kamera.position.x, y: kamera.position.y, z: kamera.position.z }), pintuBuka: () => dunia.pintu.filter((i) => i.buka > 0.5).map((i) => i.di + ">" + i.ke), titikHologram: () => dunia.hologram.filter((i) => i.di === kawasan.id).map((i) => {
    let t = i.kump.getWorldPosition(new Vector3()).project(kamera);
    return { subjek: i.subjek, x: (t.x + 1) / 2 * window.innerWidth, y: (1 - t.y) / 2 * window.innerHeight };
  }) };

  (function() {
    var i = sessionStorage.getItem("erph_token") || "", t = "";
    function e(c, u) {
      u ? c.setAttribute("href", u) : c.removeAttribute("href");
    }
    function n(c, u) {
      el("subjek").textContent = c, el("failBilik").textContent = u ? u.nama : "", el("failBilik").hidden = !u, document.querySelector(".folder").style.setProperty("--warna", u && u.warna || "#1d4e89"), e(el("pautanAuto"), AUTO_ERPH), e(el("pautanFolder"), t), el("tiadaFolder").hidden = !!t, bukaPanel("fail", el("pautanAuto"));
    }
    el("failTutup").onclick = el("failX").onclick = function() {
      tutupPanel("fail");
    }, el("fail").addEventListener("click", function(c) {
      c.target === this && tutupPanel("fail");
    });
    function s(c, u) {
      return window.API_URL ? fetch(window.API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ fn: c, args: u }) }).then(function(h) {
        return h.json();
      }, function() {
        throw new Error("Tidak dapat menghubungi pelayan. Semak sambungan Internet.");
      }).then(function(h) {
        if (!h.ok) throw new Error(h.ralat);
        return h.data;
      }) : Promise.reject(new Error("Portal belum disambungkan ke pelayan. Sila hubungi pentadbir."));
    }
    function r(c) {
      if (c.token && (i = c.token, sessionStorage.setItem("erph_token", i)), document.querySelectorAll("#borangMasuk, #borangTukar").forEach(function(u) {
        u.reset();
      }), t = c.folder || "", c.mestiTukar) {
        paparKad("tukar");
        return;
      }
      masukBilik({ nama: c.nama, pilihSubjek: n, pautan: function() {
        return { auto: AUTO_ERPH, folder: t };
      } });
    }
    function a() {
      t = "", e(el("pautanFolder"), ""), tutupPanel("fail"), tamatSesi(), i = "", sessionStorage.removeItem("erph_token"), paparKad("login");
    }
    function o(c, u, h) {
      var d = c.querySelector("button[type=submit]");
      d.disabled = true, el(u).textContent = "", h().then(r).catch(function(m) {
        m.message === "SESI_TAMAT" ? (a(), el("mesej").textContent = "Sesi tamat. Sila log masuk semula.") : el(u).textContent = m.message;
      }).then(function() {
        d.disabled = false;
      });
    }
    el("borangMasuk").onsubmit = function(c) {
      if (c.preventDefault(), !el("id").value.trim() || !el("kata").value) {
        el("mesej").textContent = "Sila isi ID guru dan kata laluan.";
        return;
      }
      o(this, "mesej", function() {
        return s("logMasuk", [el("id").value, el("kata").value]);
      });
    }, el("borangTukar").onsubmit = function(c) {
      if (c.preventDefault(), el("baharu").value.length < 8) {
        el("mesejTukar").textContent = "Kata laluan baharu mesti sekurang-kurangnya 8 aksara.";
        return;
      }
      if (el("baharu").value !== el("ulang").value) {
        el("mesejTukar").textContent = "Kata laluan baharu tidak sepadan.";
        return;
      }
      o(this, "mesejTukar", function() {
        return s("tukarKataLaluan", [i, el("lama").value, el("baharu").value]);
      });
    }, el("keluar2").onclick = function() {
      s("logKeluar", [i]).catch(function() {
      }), el("mesej").textContent = "", keluarBilik().then(a, a);
    };
    var l = null;
    (matchMedia("(display-mode: standalone)").matches || navigator.standalone) && (el("pasangBlok").hidden = true), window.addEventListener("beforeinstallprompt", function(c) {
      c.preventDefault(), l = c;
    }), window.addEventListener("appinstalled", function() {
      el("pasangBlok").hidden = true;
    }), el("pasang").onclick = function() {
      if (l) {
        l.prompt(), l = null;
        return;
      }
      var c = /iphone|ipad/i.test(navigator.userAgent);
      el("caraPasang").innerHTML = c ? "<b>Cara pasang di iPhone/iPad (Safari):</b><ol><li>Tekan butang <b>Kongsi</b> (petak dengan anak panah ke atas).</li><li>Pilih <b>Add to Home Screen</b>.</li><li>Tekan <b>Add</b>.</li></ol>" : "<b>Pasang melalui menu pelayar:</b><ol><li>Tekan menu pelayar: <b>\u22EE</b> (Chrome, Edge) atau <b>\u2261 / \u22EF</b> (Brave).</li><li>Pilih <b>Install app</b>, <b>Add to Home screen</b> atau <b>Tambah ke skrin utama</b>.</li><li>Tekan <b>Install</b> / <b>Add</b>.</li></ol>", el("caraPasang").hidden = false;
    }, "serviceWorker" in navigator && location.protocol !== "file:" && navigator.serviceWorker.register("sw.js"), (async function() {
      // Sesi disemak serentak dengan pembinaan dunia; kad log masuk hanya muncul jika sesi tiada atau tamat
      const sesi = i ? s("semakSesi", [i]) : null; if (sesi) { sesi.catch(function() {}); el("login").hidden = true; }
      try { await mula3D(); } catch (ralat) { console.error(ralat); pelukis = null; document.body.classList.add("tanpa3d"); }
      el("muat").classList.add("pudar"); setTimeout(function() { el("muat").hidden = true; }, 500);
      if (sesi) sesi.then(r).catch(a);
    })();
  })();
