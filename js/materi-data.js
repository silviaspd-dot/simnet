'use strict';
/* ================= MATERI LESSON (tab Materi) ================= */
const MAT=[
 {
  "id": "m1",
  "judul": "Mengenal Jaringan Komputer",
  "ikon": "🌐",
  "tujuan": [
   "Menjelaskan apa itu jaringan komputer dan manfaatnya",
   "Membedakan LAN, MAN, WAN, dan Internet",
   "Membedakan model client-server dan peer-to-peer",
   "Menyebutkan dan membandingkan topologi bus, ring, star, tree, dan mesh"
  ],
  "isi": "<h4>Apa itu jaringan komputer?</h4>\n<p>Jaringan komputer adalah <b>dua perangkat atau lebih yang saling terhubung</b> sehingga bisa bertukar data. Perangkatnya bisa PC, laptop, printer, server, bahkan HP. Medianya bisa kabel atau sinyal Wi-Fi.</p>\n<div class=\"tip\"><b>Analogi:</b> Jaringan itu seperti jalan raya antar-rumah. Rumah adalah komputer, jalan adalah kabel, dan paket data adalah kendaraan yang membawa barang. Supaya barang sampai, setiap rumah butuh <b>alamat</b> (alamat IP).</div>\n<h4>Apa gunanya?</h4>\n<ul><li><b>Berbagi sumber daya:</b> satu printer dipakai banyak komputer di lab.</li><li><b>Berbagi data:</b> menyalin file tugas antar-PC tanpa flashdisk.</li><li><b>Komunikasi:</b> chat, email, video call.</li><li><b>Akses Internet bersama:</b> satu langganan dipakai satu sekolah.</li></ul>\n<h4>Jenis jaringan menurut luasnya</h4>\n<table class=\"t\"><tr><th>Jenis</th><th>Cakupan</th><th>Contoh</th></tr><tr><td>LAN (Local Area Network)</td><td>Satu ruangan atau gedung</td><td>Lab komputer sekolah</td></tr><tr><td>MAN</td><td>Satu kota</td><td>Jaringan antar-kantor dinas</td></tr><tr><td>WAN (Wide Area Network)</td><td>Antar-kota, antar-negara</td><td>Jaringan bank, Internet</td></tr></table>\n<p><b>Internet</b> adalah gabungan jutaan jaringan di seluruh dunia yang saling terhubung.</p>\n<h4>Dua model kerja: client-server dan peer-to-peer</h4>\n<table class=\"t\"><tr><th></th><th>Client-server</th><th>Peer-to-peer (P2P)</th></tr><tr><td>Cara kerja</td><td>Ada komputer khusus (server) yang melayani client</td><td>Semua komputer setara, saling berbagi</td></tr><tr><td>Contoh</td><td>Membuka website, login e-learning sekolah</td><td>Dua laptop berbagi file langsung</td></tr><tr><td>Kelebihan</td><td>Terpusat, mudah diatur dan diamankan</td><td>Murah, mudah dibuat</td></tr><tr><td>Kekurangan</td><td>Butuh server, kalau server mati layanan berhenti</td><td>Sulit dikelola bila komputernya banyak</td></tr></table>\n<p><b>Server</b> menyediakan layanan (misalnya halaman web). <b>Client</b> meminta layanan itu. Saat kamu membuka sebuah situs, HP kamu adalah client dan komputer pemilik situs adalah server.</p>\n<h4>Topologi: bentuk susunan jaringan</h4>\n<p>Topologi adalah <b>cara perangkat dan kabel disusun</b>. Ada topologi fisik (bentuk kabel sebenarnya) dan topologi logis (cara data mengalir).</p>\n<table class=\"t\"><tr><th>Topologi</th><th>Bentuk</th><th>Kelebihan</th><th>Kekurangan</th></tr>\n<tr><td><b>Bus</b></td><td>Semua perangkat di satu kabel utama</td><td>Hemat kabel</td><td>Kabel utama putus, semua mati; sulit dicari gangguannya</td></tr>\n<tr><td><b>Ring</b></td><td>Perangkat membentuk lingkaran</td><td>Data mengalir teratur</td><td>Satu titik putus mengganggu seluruh cincin</td></tr>\n<tr><td><b>Star</b></td><td>Semua perangkat ke satu switch di tengah</td><td>Mudah dipasang dan dicari gangguannya; satu kabel putus, yang lain tetap jalan</td><td>Switch mati, semua mati; butuh banyak kabel</td></tr>\n<tr><td><b>Tree</b></td><td>Gabungan beberapa star yang disambung bertingkat</td><td>Mudah diperluas</td><td>Bergantung pada switch utama</td></tr>\n<tr><td><b>Mesh</b></td><td>Banyak jalur antar-perangkat</td><td>Tahan gangguan, ada jalur cadangan</td><td>Mahal dan rumit</td></tr></table>\n<div class=\"tip\"><b>Yang dipakai hari ini:</b> hampir semua LAN kantor dan sekolah memakai <b>star</b> atau <b>tree</b> (beberapa switch bertingkat). Topologi bus dan ring sekarang jarang, tapi sering keluar di ujian. Internet sendiri mirip <b>mesh</b>, karena banyak jalur alternatif.</div>",
  "istilah": [
   [
    "Node",
    "Setiap perangkat yang tersambung di jaringan"
   ],
   [
    "Paket",
    "Potongan data yang dikirim lewat jaringan"
   ],
   [
    "Topologi",
    "Bentuk susunan perangkat dan kabel"
   ],
   [
    "Host",
    "Perangkat yang punya alamat IP, misalnya PC dan server"
   ],
   [
    "Peer-to-peer",
    "Model jaringan di mana semua komputer setara"
   ]
  ],
  "coba": [
   "a2"
  ],
  "kuis": [
   {
    "q": "Jaringan yang mencakup satu lab komputer disebut…",
    "o": [
     "WAN",
     "LAN",
     "Internet",
     "MAN"
    ],
    "a": 1,
    "p": "LAN (Local Area Network) mencakup area kecil seperti satu ruangan atau gedung."
   },
   {
    "q": "Pada topologi star, apa yang terjadi jika satu kabel PC putus?",
    "o": [
     "Semua PC terputus",
     "Hanya PC itu yang terputus",
     "Switch rusak",
     "Jaringan makin cepat"
    ],
    "a": 1,
    "p": "Setiap PC punya kabel sendiri ke switch, jadi gangguan hanya pada PC itu."
   },
   {
    "q": "Topologi yang semua perangkatnya memakai satu kabel utama adalah…",
    "o": [
     "Star",
     "Mesh",
     "Bus",
     "Tree"
    ],
    "a": 2,
    "p": "Pada bus, semua perangkat tersambung pada satu kabel utama (backbone)."
   },
   {
    "q": "Dua laptop saling berbagi file tanpa server termasuk model…",
    "o": [
     "Client-server",
     "Peer-to-peer",
     "WAN",
     "Mesh"
    ],
    "a": 1,
    "p": "Semua komputer setara dan saling berbagi, tanpa server khusus."
   }
  ],
  "ringkas": [
   "Jaringan = perangkat yang saling terhubung untuk bertukar data",
   "LAN kecil, WAN luas, Internet adalah gabungan banyak jaringan",
   "Client-server terpusat, peer-to-peer setara",
   "Topologi: bus, ring, star, tree, mesh. Yang umum dipakai: star dan tree"
  ]
 },
 {
  "id": "m2",
  "judul": "Perangkat Jaringan",
  "ikon": "🖧",
  "tujuan": [
   "Menyebutkan fungsi PC, switch, router, access point, dan server",
   "Membedakan switch dan router",
   "Menentukan perangkat yang tepat untuk sebuah kebutuhan"
  ],
  "isi": "<h4>Kenali tiap perangkat</h4>\n<table class=\"t\"><tr><th>Perangkat</th><th>Tugas</th><th>Bekerja pada</th></tr>\n<tr><td>PC / Laptop</td><td>Perangkat pengguna, mengirim dan menerima data</td><td>Semua layer</td></tr>\n<tr><td>Server</td><td>Menyediakan layanan (web, file, email)</td><td>Semua layer</td></tr>\n<tr><td>Hub</td><td>Mengulang sinyal ke <b>semua</b> port (sudah jarang dipakai)</td><td>Layer 1</td></tr>\n<tr><td>Switch</td><td>Menghubungkan perangkat dalam <b>satu jaringan</b>, meneruskan data berdasarkan alamat MAC</td><td>Layer 2</td></tr>\n<tr><td>Router</td><td>Menghubungkan <b>jaringan berbeda</b>, meneruskan paket berdasarkan alamat IP</td><td>Layer 3</td></tr>\n<tr><td>Access Point</td><td>Menjembatani perangkat Wi-Fi ke jaringan kabel</td><td>Layer 2</td></tr></table>\n<div class=\"tip\"><b>Analogi:</b> Switch seperti <b>petugas di dalam satu kompleks perumahan</b>: ia tahu rumah mana di sebelah mana dan mengantar surat langsung. Router seperti <b>kantor pos</b>: tugasnya mengirim surat ke kompleks atau kota lain.</div>\n<h4>Switch vs hub</h4>\n<p>Hub mengirim data ke semua port, jadi boros dan mudah bocor. Switch mempelajari alamat MAC tiap port dan hanya mengirim ke port tujuan. Itu sebabnya switch lebih cepat dan lebih aman.</p>\n<h4>Switch vs router</h4>\n<p>Kalau dua PC ada di jaringan yang sama, cukup switch. Kalau mau berpindah ke jaringan lain (misalnya ke Internet), harus lewat router. Di rumah, \"modem WiFi\" biasanya gabungan router, switch, dan access point dalam satu kotak.</p>\n<h4>Alamat MAC</h4>\n<p>Setiap kartu jaringan punya alamat MAC unik dari pabrik, contohnya <span class=\"mono\">00:1A:2B:3C:4D:5E</span>. Alamat MAC dipakai di dalam satu jaringan lokal, sedangkan alamat IP dipakai untuk berpindah antar-jaringan.</p><h4>Bagaimana switch tahu harus mengirim ke mana?</h4><p>Switch punya <b>tabel MAC</b>. Saat sebuah frame masuk, switch mencatat: \"alamat MAC pengirim ini ada di port nomor sekian\". Kalau MAC tujuan sudah ada di tabel, frame dikirim <b>hanya ke port itu</b>. Kalau belum ada, switch mengirimnya ke semua port (kecuali asalnya), lalu belajar dari balasannya. Karena itu switch makin pintar seiring dipakai.</p>",
  "istilah": [
   [
    "MAC address",
    "Alamat fisik kartu jaringan, 48 bit, dari pabrik"
   ],
   [
    "SSID",
    "Nama jaringan Wi-Fi"
   ],
   [
    "Port",
    "Lubang tempat kabel dicolok"
   ],
   [
    "Frame",
    "Potongan data pada Layer 2 (switch)"
   ]
  ],
  "coba": [
   "a2",
   "a7"
  ],
  "kuis": [
   {
    "q": "Perangkat yang menghubungkan dua jaringan berbeda adalah…",
    "o": [
     "Switch",
     "Hub",
     "Router",
     "Access Point"
    ],
    "a": 2,
    "p": "Router meneruskan paket antar jaringan memakai alamat IP."
   },
   {
    "q": "Switch meneruskan data berdasarkan…",
    "o": [
     "Alamat IP",
     "Alamat MAC",
     "Nama host",
     "SSID"
    ],
    "a": 1,
    "p": "Switch bekerja di Layer 2 dan memakai alamat MAC."
   },
   {
    "q": "Access point dipakai untuk…",
    "o": [
     "Memutus jaringan",
     "Menjembatani Wi-Fi ke jaringan kabel",
     "Menyimpan website",
     "Menghitung subnet"
    ],
    "a": 1,
    "p": "Access point menghubungkan perangkat nirkabel ke jaringan kabel."
   }
  ],
  "ringkas": [
   "Switch: satu jaringan, memakai MAC",
   "Router: antar-jaringan, memakai IP",
   "Access point: Wi-Fi ke kabel",
   "Hub mengirim ke semua port sehingga boros",
   "Switch belajar tabel MAC dari frame yang lewat"
  ]
 },
 {
  "id": "m3",
  "judul": "Kabel, Port, dan Skema Pengkabelan",
  "ikon": "🔌",
  "tujuan": [
   "Menyebutkan jenis media transmisi: UTP, fiber optik, dan nirkabel",
   "Membaca urutan warna T568A dan T568B",
   "Memilih kabel straight-through atau crossover dengan benar",
   "Menjelaskan langkah membuat kabel UTP dan alat yang dipakai",
   "Membaca arti lampu link"
  ],
  "isi": "<h4>Media transmisi: lewat apa data dikirim?</h4>\n<table class=\"t\"><tr><th>Media</th><th>Cara kirim</th><th>Ciri</th></tr>\n<tr><td><b>Kabel UTP</b></td><td>Sinyal listrik</td><td>Paling umum di LAN. Murah, mudah dipasang, maksimal <b>100 meter</b> per segmen</td></tr>\n<tr><td><b>Fiber optik</b></td><td>Cahaya</td><td>Jarak jauh (hingga puluhan km), cepat, kebal gangguan listrik, lebih mahal</td></tr>\n<tr><td><b>Nirkabel</b></td><td>Gelombang radio</td><td>Tanpa kabel, praktis, tapi lebih mudah terganggu dan disadap</td></tr></table>\n<h4>Kabel UTP dan kategorinya</h4>\n<p><b>UTP</b> (Unshielded Twisted Pair) berisi <b>8 kabel kecil yang dipilin menjadi 4 pasang</b>. Dipilin supaya gangguan sinyal berkurang. Disambung dengan konektor <b>RJ45</b>.</p>\n<table class=\"t\"><tr><th>Kategori</th><th>Kecepatan khas</th><th>Catatan</th></tr><tr><td>Cat5</td><td>100 Mbps</td><td>Sudah lama</td></tr><tr><td>Cat5e</td><td>1 Gbps</td><td>Umum di sekolah</td></tr><tr><td>Cat6</td><td>1 Gbps (hingga 10 Gbps jarak pendek)</td><td>Lebih baik, makin umum</td></tr></table>\n<p>Ada juga <b>STP</b> (Shielded Twisted Pair) yang berlapis pelindung untuk tempat dengan banyak gangguan listrik, misalnya dekat mesin pabrik.</p>\n<h4>Fiber optik: dua jenis</h4>\n<ul><li><b>Single-mode:</b> inti sangat kecil, satu jalur cahaya, untuk jarak sangat jauh (antar-gedung, antar-kota).</li><li><b>Multi-mode:</b> inti lebih besar, banyak jalur cahaya, untuk jarak menengah (dalam gedung atau kampus).</li></ul>\n<h4>Skema warna kabel: T568A dan T568B</h4>\n<p>Ada dua standar urutan warna di konektor RJ45. Lihat konektor dari depan, klip di bawah, pin 1 di sebelah kiri.</p>\n<table class=\"t\"><tr><th>Pin</th><th>T568B (paling umum)</th><th>T568A</th></tr>\n<tr><td>1</td><td>Putih-oranye</td><td>Putih-hijau</td></tr><tr><td>2</td><td>Oranye</td><td>Hijau</td></tr><tr><td>3</td><td>Putih-hijau</td><td>Putih-oranye</td></tr><tr><td>4</td><td>Biru</td><td>Biru</td></tr><tr><td>5</td><td>Putih-biru</td><td>Putih-biru</td></tr><tr><td>6</td><td>Hijau</td><td>Oranye</td></tr><tr><td>7</td><td>Putih-cokelat</td><td>Putih-cokelat</td></tr><tr><td>8</td><td>Cokelat</td><td>Cokelat</td></tr></table>\n<p>Bedanya hanya <b>pasangan oranye dan hijau yang bertukar tempat</b>. Pada jaringan 10/100 Mbps, hanya <b>pin 1 dan 2 (kirim)</b> serta <b>pin 3 dan 6 (terima)</b> yang dipakai. Gigabit memakai kedelapan pin.</p>\n<h4>Dua skema kabel: straight-through dan crossover</h4>\n<table class=\"t\"><tr><th>Kabel</th><th>Ujung 1</th><th>Ujung 2</th><th>Dipakai untuk</th></tr>\n<tr><td><b>Straight-through</b></td><td>T568B</td><td>T568B</td><td>Perangkat <b>berbeda</b> jenis: PC–switch, switch–router, switch–access point</td></tr>\n<tr><td><b>Crossover</b></td><td>T568B</td><td>T568A</td><td>Perangkat <b>sejenis</b>: PC–PC, switch–switch, router–router, PC–router</td></tr></table>\n<div class=\"tip\"><b>Cara mengingat:</b> <b>beda jenis → straight, sejenis → crossover.</b> Alasannya, PC dan router <i>mengirim</i> di pin 1-2 dan <i>menerima</i> di pin 3-6, sedangkan switch kebalikannya. Antara dua perangkat yang berbeda, kirim sudah bertemu terima. Antara dua perangkat sejenis, kirim bertemu kirim, jadi pasangannya harus disilangkan (itulah crossover). Perangkat modern punya <b>Auto-MDIX</b> yang menyesuaikan otomatis, tetapi di soal ujian dan simulator aturan ini tetap dinilai.</div>\n<h4>Kabel khusus lain</h4>\n<ul><li><b>Console (rollover):</b> dari port RS232 PC ke port Console switch atau router, untuk konfigurasi pertama tanpa jaringan.</li><li><b>Fiber optik:</b> ke port SFP.</li><li><b>Nirkabel:</b> laptop ke access point lewat gelombang radio.</li></ul>\n<h4>Langkah membuat kabel UTP</h4>\n<ol><li>Kupas selubung luar sekitar 2 cm dengan <b>stripper</b> (jangan melukai kabel kecil di dalam).</li><li>Urai keempat pasang kabel, luruskan, dan <b>urutkan sesuai warna</b> (T568B untuk ujung straight).</li><li>Potong rata dengan ujung stripper/gunting, sisakan sekitar 1,2 cm.</li><li>Masukkan ke konektor RJ45 sampai <b>semua kabel menyentuh ujung</b>, selubung ikut masuk.</li><li>Jepit dengan <b>crimping tool</b> sampai berbunyi klik.</li><li>Ulangi di ujung satunya (urutan sama untuk straight, T568A untuk crossover).</li><li>Uji dengan <b>LAN tester</b>: semua lampu 1-8 harus menyala berurutan (straight) atau 1-3, 2-6 bersilang (crossover).</li></ol>\n<p>Alat yang dibutuhkan: stripper atau gunting kabel, crimping tool, konektor RJ45, kabel UTP, dan LAN tester.</p>\n<h4>Membaca lampu link</h4>\n<table class=\"t\"><tr><th>Warna</th><th>Arti</th><th>Yang diperiksa</th></tr><tr><td>Hijau</td><td>Link aktif</td><td>Siap dipakai</td></tr><tr><td>Merah</td><td>Link mati</td><td>Jenis kabel salah, port shutdown, atau perangkat mati</td></tr><tr><td>Abu-abu</td><td>Kosong atau kabel dicabut</td><td>Colok kabel</td></tr></table>\n<p>Aturan emas: <b>jangan lanjut konfigurasi sebelum semua lampu link hijau.</b> Interface router baru hijau setelah dinyalakan dengan <span class=\"mono\">no shutdown</span>.</p>",
  "istilah": [
   [
    "UTP",
    "Unshielded Twisted Pair, kabel berpilin tanpa pelindung"
   ],
   [
    "RJ45",
    "Konektor ujung kabel UTP"
   ],
   [
    "T568A / T568B",
    "Dua standar urutan warna kabel di konektor RJ45"
   ],
   [
    "Crimping",
    "Menjepit konektor ke kabel dengan crimping tool"
   ],
   [
    "Auto-MDIX",
    "Fitur perangkat modern yang menyesuaikan jenis kabel otomatis"
   ],
   [
    "Link light",
    "Lampu penanda status sambungan"
   ]
  ],
  "coba": [
   "a1",
   "a2"
  ],
  "kuis": [
   {
    "q": "PC disambung ke switch. Kabel yang tepat adalah…",
    "o": [
     "Crossover",
     "Straight-through",
     "Console",
     "Rollover"
    ],
    "a": 1,
    "p": "PC dan switch beda jenis, jadi straight-through."
   },
   {
    "q": "Dua switch disambung langsung. Kabel yang tepat…",
    "o": [
     "Straight-through",
     "Console",
     "Crossover",
     "Fiber saja"
    ],
    "a": 2,
    "p": "Switch dan switch sejenis, jadi crossover."
   },
   {
    "q": "Kabel crossover memiliki susunan warna…",
    "o": [
     "T568B di kedua ujung",
     "T568A di kedua ujung",
     "T568B di satu ujung dan T568A di ujung lain",
     "Acak"
    ],
    "a": 2,
    "p": "Crossover = satu ujung T568B, ujung lain T568A."
   },
   {
    "q": "Panjang maksimal satu segmen kabel UTP adalah…",
    "o": [
     "10 meter",
     "100 meter",
     "1 km",
     "10 km"
    ],
    "a": 1,
    "p": "Batas standar UTP Ethernet adalah 100 meter."
   },
   {
    "q": "Alat untuk memeriksa kabel yang selesai dibuat adalah…",
    "o": [
     "Crimping tool",
     "Stripper",
     "LAN tester",
     "Obeng"
    ],
    "a": 2,
    "p": "LAN tester menguji apakah semua 8 kabel tersambung dengan urutan yang benar."
   },
   {
    "q": "Lampu link merah artinya…",
    "o": [
     "Aktif normal",
     "Link mati, periksa kabel dan port",
     "Kabel dicabut total",
     "Koneksi cepat"
    ],
    "a": 1,
    "p": "Merah berarti link down: jenis kabel salah, port shutdown, atau perangkat mati."
   }
  ],
  "ringkas": [
   "UTP: 4 pasang, RJ45, maksimal 100 m. Fiber: cahaya, jarak jauh",
   "T568B dan T568A hanya beda posisi pasangan oranye dan hijau",
   "Straight = B-B untuk perangkat berbeda. Crossover = B-A untuk perangkat sejenis",
   "Membuat kabel: kupas, urutkan, potong, masukkan, crimp, uji",
   "Hijau = aktif, merah = mati, abu-abu = kosong"
  ]
 },
 {
  "id": "m12",
  "judul": "Model OSI dan TCP/IP",
  "ikon": "📚",
  "tujuan": [
   "Menyebutkan 7 layer OSI beserta contohnya",
   "Menghubungkan perangkat dengan layer-nya",
   "Menjelaskan enkapsulasi data"
  ],
  "isi": "<h4>Kenapa perlu model berlapis?</h4><div class=\"tip\"><b>Peta besar:</b> bab ini memberi gambaran \"siapa mengerjakan apa\" dalam jaringan. Anggap sebagai <b>peta</b> yang akan kamu pakai terus di bab-bab berikutnya (IP, VLAN, routing, troubleshooting).</div>\n<p>Jaringan itu rumit. Model berlapis membagi tugas jadi bagian-bagian kecil, sehingga masalah mudah dicari dan produsen berbeda tetap kompatibel.</p>\n<h4>7 layer OSI</h4>\n<table class=\"t\"><tr><th>#</th><th>Layer</th><th>Tugas</th><th>Contoh</th></tr>\n<tr><td>7</td><td>Application</td><td>Layanan untuk pengguna</td><td>HTTP, DNS, FTP</td></tr>\n<tr><td>6</td><td>Presentation</td><td>Format dan enkripsi data</td><td>SSL/TLS, JPEG</td></tr>\n<tr><td>5</td><td>Session</td><td>Membuka dan menutup sesi</td><td>Sesi login</td></tr>\n<tr><td>4</td><td>Transport</td><td>Pengiriman andal atau cepat</td><td>TCP, UDP</td></tr>\n<tr><td>3</td><td>Network</td><td>Alamat IP dan routing</td><td>IP, ICMP, router</td></tr>\n<tr><td>2</td><td>Data link</td><td>Alamat MAC dan frame</td><td>Ethernet, switch</td></tr>\n<tr><td>1</td><td>Physical</td><td>Sinyal dan media</td><td>Kabel, port, hub</td></tr></table>\n<p>Pengingat urutan dari atas: <b>\"All People Seem To Need Data Processing\"</b>. (Application, Presentation, Session, Transport, Network, Data link, Physical.)</p>\n<h4>TCP vs UDP</h4>\n<ul><li><b>TCP:</b> andal. Mengecek data sampai atau tidak, seperti mengirim paket dengan resi. Dipakai web dan email.</li><li><b>UDP:</b> cepat tetapi tanpa jaminan, seperti menyiarkan radio. Dipakai video call dan game.</li></ul>\n<h4>Enkapsulasi</h4>\n<p>Saat data dikirim, tiap layer menambahkan \"amplop\" sendiri: data → segmen (TCP, port) → paket (IP) → frame (MAC) → bit (sinyal). Penerima membuka amplop dari bawah ke atas.</p>\n<h4>TCP/IP, versi praktis</h4>\n<table class=\"t\"><tr><th>TCP/IP</th><th>OSI</th></tr><tr><td>Application</td><td>7, 6, 5</td></tr><tr><td>Transport</td><td>4</td></tr><tr><td>Internet</td><td>3</td></tr><tr><td>Network access</td><td>2, 1</td></tr></table>\n<h4>Perangkat per layer</h4>\n<p>Hub: Layer 1. Switch dan access point: Layer 2. Router: Layer 3. Kabel: Layer 1. Gunakan ini saat troubleshooting: \"masalah ini di layer berapa?\"</p>",
  "istilah": [
   [
    "Enkapsulasi",
    "Pembungkusan data dengan header tiap layer"
   ],
   [
    "TCP",
    "Protokol andal, berorientasi koneksi"
   ],
   [
    "UDP",
    "Protokol cepat tanpa jaminan"
   ],
   [
    "Port (layer 4)",
    "Nomor pintu layanan, mis. HTTP 80"
   ]
  ],
  "coba": [
   "a4"
  ],
  "kuis": [
   {
    "q": "Switch bekerja pada layer…",
    "o": [
     "1",
     "2",
     "3",
     "7"
    ],
    "a": 1,
    "p": "Switch memakai alamat MAC di Layer 2 (Data link)."
   },
   {
    "q": "Protokol yang cepat tetapi tanpa jaminan sampai…",
    "o": [
     "TCP",
     "UDP",
     "HTTP",
     "ARP"
    ],
    "a": 1,
    "p": "UDP dipakai untuk video call dan game."
   },
   {
    "q": "Alamat IP dan routing terdapat pada layer…",
    "o": [
     "Transport",
     "Network",
     "Physical",
     "Session"
    ],
    "a": 1,
    "p": "Layer 3 (Network)."
   },
   {
    "q": "HTTP termasuk layer…",
    "o": [
     "Application",
     "Network",
     "Data link",
     "Physical"
    ],
    "a": 0,
    "p": "HTTP adalah protokol Layer 7 (Application)."
   }
  ],
  "ringkas": [
   "7 layer: App, Pres, Session, Transport, Network, Data link, Physical",
   "Switch L2, router L3, kabel L1",
   "TCP andal, UDP cepat",
   "Enkapsulasi = bungkus bertahap"
  ]
 },
 {
  "id": "m4",
  "judul": "Alamat IP dan Subnet Mask",
  "ikon": "🔢",
  "tujuan": [
   "Membaca alamat IPv4 dan subnet mask",
   "Menentukan alamat jaringan, broadcast, dan jumlah host",
   "Membedakan IP privat dan publik",
   "Menentukan apakah dua IP satu subnet"
  ],
  "isi": "<h4>Alamat IP itu apa?</h4>\n<p>Alamat IP adalah <b>nomor identitas</b> sebuah perangkat di jaringan. IPv4 terdiri dari 4 angka (0–255) yang dipisah titik, misalnya <span class=\"mono\">192.168.1.10</span>. Tiap angka disebut <b>oktet</b> karena terdiri dari 8 bit. Jadi seluruhnya 32 bit.</p>\n<h4>Sedikit tentang biner</h4><p>Komputer berhitung dengan 0 dan 1. Satu oktet = 8 bit, nilainya dari kiri ke kanan: <span class=\"mono\">128 64 32 16 8 4 2 1</span>. Contoh angka <b>192</b> = 128 + 64 = <span class=\"mono\">11000000</span>. Angka <b>255</b> = semua bit 1 = <span class=\"mono\">11111111</span>. Mask <b>/24</b> artinya 24 bit pertama bernilai 1, yaitu 255.255.255.0.</p><h4>Subnet mask: pemisah \"nama jalan\" dan \"nomor rumah\"</h4>\n<p>Alamat IP punya dua bagian: <b>bagian jaringan</b> (seperti nama jalan) dan <b>bagian host</b> (seperti nomor rumah). Subnet mask memberi tahu batasnya.</p>\n<p>Contoh <span class=\"mono\">192.168.1.10</span> dengan mask <span class=\"mono\">255.255.255.0</span> (ditulis <b>/24</b>):</p>\n<table class=\"t\"><tr><th></th><th>Oktet 1</th><th>Oktet 2</th><th>Oktet 3</th><th>Oktet 4</th></tr><tr><td>IP</td><td>192</td><td>168</td><td>1</td><td>10</td></tr><tr><td>Mask</td><td>255</td><td>255</td><td>255</td><td>0</td></tr><tr><td>Arti</td><td colspan=\"3\">jaringan (tetap)</td><td>host (berubah)</td></tr></table>\n<p>Angka 255 berarti \"bagian ini nama jalan\". Angka 0 berarti \"bagian ini nomor rumah\". Maka alamat jaringannya <span class=\"mono\">192.168.1.0</span>, dan host bernomor 1 sampai 254.</p>\n<h4>Dua IP satu subnet atau tidak?</h4>\n<p>Pada mask /24, cukup bandingkan <b>3 angka pertama</b>.</p>\n<ul><li>192.168.1.10 dan 192.168.1.20 → <b>sama</b> (192.168.1), bisa langsung berkomunikasi.</li><li>192.168.1.10 dan 192.168.2.10 → <b>beda</b> (1 dan 2), butuh router.</li></ul>\n<h4>Alamat khusus</h4>\n<ul><li><b>Alamat jaringan</b> (host semua 0), contoh 192.168.1.0, tidak boleh dipakai perangkat.</li><li><b>Broadcast</b> (host semua 1), contoh 192.168.1.255, dikirim ke semua perangkat.</li><li>Jumlah host = 2<sup>jumlah bit host</sup> − 2. Pada /24 ada 8 bit host: 2<sup>8</sup> − 2 = <b>254 host</b>.</li></ul>\n<h4>Tabel prefix yang sering muncul</h4>\n<table class=\"t\"><tr><th>Prefix</th><th>Subnet mask</th><th>Jumlah host</th></tr><tr><td>/24</td><td>255.255.255.0</td><td>254</td></tr><tr><td>/25</td><td>255.255.255.128</td><td>126</td></tr><tr><td>/26</td><td>255.255.255.192</td><td>62</td></tr><tr><td>/27</td><td>255.255.255.224</td><td>30</td></tr><tr><td>/30</td><td>255.255.255.252</td><td>2 (untuk link antar-router)</td></tr></table>\n<h4>Kelas alamat IP</h4><table class=\"t\"><tr><th>Kelas</th><th>Oktet pertama</th><th>Mask bawaan</th></tr><tr><td>A</td><td>1 – 126</td><td>255.0.0.0 (/8)</td></tr><tr><td>B</td><td>128 – 191</td><td>255.255.0.0 (/16)</td></tr><tr><td>C</td><td>192 – 223</td><td>255.255.255.0 (/24)</td></tr></table><p>Di sekolah paling sering memakai kelas C (192.168.x.x).</p><h4>IP privat dan publik</h4>\n<p><b>IP privat</b> dipakai di dalam LAN dan tidak dikenal di Internet: <span class=\"mono\">10.x.x.x</span>, <span class=\"mono\">172.16–31.x.x</span>, <span class=\"mono\">192.168.x.x</span>. <b>IP publik</b> adalah alamat yang dikenal di Internet. Di sekolah, semua PC memakai IP privat dan keluar ke Internet lewat satu IP publik (teknik NAT).</p>\n<div class=\"tip\"><b>Kesalahan yang sering terjadi:</b> dua PC memakai IP yang sama (konflik), mask berbeda di tiap perangkat, atau lupa mengisi gateway. Ketiganya membuat ping gagal.</div><h4>Sekilas IPv6</h4>\n<p>IPv4 hanya punya sekitar 4,3 miliar alamat dan sudah hampir habis. Penggantinya, <b>IPv6</b>, memakai <b>128 bit</b> yang ditulis dalam heksadesimal, contohnya <span class=\"mono\">2001:db8::1</span>. Jumlah alamatnya hampir tidak terbatas. Saat ini IPv4 dan IPv6 dipakai berdampingan (<i>dual-stack</i>). Simulator ini memakai IPv4, tapi kamu perlu tahu konsepnya.</p>\n<div class=\"tip\"><b>Lanjut ke bab berikutnya:</b> cara <b>membagi</b> satu blok IP menjadi beberapa subnet (subnetting) dibahas di bab 6.</div>",
  "istilah": [
   [
    "IPv4",
    "Alamat 32 bit, ditulis 4 angka desimal"
   ],
   [
    "Subnet mask",
    "Pemisah bagian jaringan dan bagian host"
   ],
   [
    "Prefix (/24)",
    "Jumlah bit jaringan, penulisan singkat mask"
   ],
   [
    "Broadcast",
    "Alamat untuk semua perangkat di satu jaringan"
   ],
   [
    "IPv6",
    "Alamat 128 bit penerus IPv4"
   ],
   [
    "Dual-stack",
    "IPv4 dan IPv6 berjalan bersamaan"
   ]
  ],
  "coba": [
   "a1",
   "a2"
  ],
  "kuis": [
   {
    "q": "IP 192.168.1.10 dengan mask 255.255.255.0 berada di jaringan…",
    "o": [
     "192.168.0.0",
     "192.168.1.0",
     "192.168.1.255",
     "10.0.0.0"
    ],
    "a": 1,
    "p": "Tiga oktet pertama dipertahankan, oktet host dijadikan 0."
   },
   {
    "q": "Berapa jumlah host yang dapat dipakai pada /24?",
    "o": [
     "256",
     "255",
     "254",
     "24"
    ],
    "a": 2,
    "p": "2^8 − 2 = 254, dikurangi alamat jaringan dan broadcast."
   },
   {
    "q": "Dua PC berikut berada di subnet yang sama (mask /24), kecuali…",
    "o": [
     "192.168.5.2 dan 192.168.5.200",
     "10.1.1.5 dan 10.1.1.6",
     "172.16.0.1 dan 172.16.1.1",
     "192.168.1.7 dan 192.168.1.8"
    ],
    "a": 2,
    "p": "Pada /24 oktet ke-3 harus sama. 172.16.0 berbeda dengan 172.16.1."
   },
   {
    "q": "Rentang berikut yang termasuk IP privat…",
    "o": [
     "8.8.8.8",
     "192.168.10.5",
     "1.1.1.1",
     "200.10.10.10"
    ],
    "a": 1,
    "p": "192.168.0.0 – 192.168.255.255 adalah IP privat."
   },
   {
    "q": "Angka 192 dalam biner adalah…",
    "o": [
     "11000000",
     "10101010",
     "11111111",
     "00001111"
    ],
    "a": 0,
    "p": "128 + 64 = 192, jadi dua bit pertama bernilai 1."
   },
   {
    "q": "IPv6 memiliki panjang alamat…",
    "o": [
     "32 bit",
     "64 bit",
     "128 bit",
     "256 bit"
    ],
    "a": 2,
    "p": "IPv6 memakai 128 bit, IPv4 memakai 32 bit."
   }
  ],
  "ringkas": [
   "IPv4 = 4 oktet, 32 bit",
   "Mask memisahkan jaringan dan host",
   "Satu subnet jika bagian jaringan sama",
   "Jumlah host = 2^bit host − 2",
   "Beda subnet harus lewat router",
   "Satu oktet = 8 bit: 128 64 32 16 8 4 2 1",
   "IPv6 = 128 bit, penerus IPv4 yang hampir habis"
  ]
 },
 {
  "id": "m15",
  "judul": "Subnetting: Membagi Jaringan",
  "ikon": "✂️",
  "tujuan": [
   "Menjelaskan alasan jaringan dibagi menjadi subnet",
   "Menghitung jumlah subnet, jumlah host, dan block size",
   "Menentukan alamat jaringan, broadcast, dan rentang host",
   "Menentukan prefix dari kebutuhan jumlah host"
  ],
  "isi": "<h4>Kenapa jaringan perlu dibagi?</h4>\n<p>Bayangkan satu sekolah dengan 500 komputer di <b>satu</b> jaringan besar. Setiap broadcast mengganggu semua komputer, sulit diatur, dan sulit diamankan. Dengan <b>subnetting</b>, satu blok alamat dibagi menjadi beberapa jaringan kecil (misalnya per jurusan atau per VLAN).</p>\n<ul><li>Broadcast terbatas di subnet sendiri, jaringan lebih ringan.</li><li>Mudah diatur dan diamankan per kelompok.</li><li>Alamat IP terpakai efisien.</li></ul>\n<div class=\"tip\"><b>Analogi:</b> Satu kompleks besar dibagi menjadi blok A, B, C, D. Setiap blok punya nomor rumah sendiri dan satpam sendiri.</div>\n<h4>Tiga rumus inti</h4>\n<ul><li><b>Jumlah subnet</b> = 2<sup>n</sup>, n = jumlah bit yang <i>dipinjam</i> dari bagian host.</li><li><b>Jumlah host per subnet</b> = 2<sup>h</sup> − 2, h = jumlah bit host yang tersisa.</li><li><b>Block size</b> = 256 − nilai oktet mask yang berubah. Ini \"lompatan\" dari satu subnet ke subnet berikutnya.</li></ul>\n<h4>Tabel subnet kelas C (/24 dibagi)</h4>\n<table class=\"t\"><tr><th>Prefix</th><th>Mask</th><th>Block size</th><th>Host/subnet</th><th>Subnet dari /24</th></tr>\n<tr><td>/24</td><td>255.255.255.0</td><td>256</td><td>254</td><td>1</td></tr>\n<tr><td>/25</td><td>255.255.255.128</td><td>128</td><td>126</td><td>2</td></tr>\n<tr><td>/26</td><td>255.255.255.192</td><td>64</td><td>62</td><td>4</td></tr>\n<tr><td>/27</td><td>255.255.255.224</td><td>32</td><td>30</td><td>8</td></tr>\n<tr><td>/28</td><td>255.255.255.240</td><td>16</td><td>14</td><td>16</td></tr>\n<tr><td>/29</td><td>255.255.255.248</td><td>8</td><td>6</td><td>32</td></tr>\n<tr><td>/30</td><td>255.255.255.252</td><td>4</td><td>2</td><td>64</td></tr></table>\n<h4>Contoh 1: membagi 192.168.1.0/24 menjadi 4 subnet</h4>\n<ol><li>Butuh 4 subnet → 2<sup>2</sup> = 4, jadi pinjam <b>2 bit</b>.</li><li>Prefix baru: 24 + 2 = <b>/26</b>, mask 255.255.255.192.</li><li>Block size: 256 − 192 = <b>64</b>.</li><li>Host per subnet: 2<sup>6</sup> − 2 = <b>62</b>.</li></ol>\n<table class=\"t\"><tr><th>Subnet</th><th>Alamat jaringan</th><th>Rentang host</th><th>Broadcast</th></tr>\n<tr><td>1</td><td>192.168.1.0/26</td><td>.1 – .62</td><td>192.168.1.63</td></tr>\n<tr><td>2</td><td>192.168.1.64/26</td><td>.65 – .126</td><td>192.168.1.127</td></tr>\n<tr><td>3</td><td>192.168.1.128/26</td><td>.129 – .190</td><td>192.168.1.191</td></tr>\n<tr><td>4</td><td>192.168.1.192/26</td><td>.193 – .254</td><td>192.168.1.255</td></tr></table>\n<h4>Contoh 2: mencari subnet sebuah IP</h4>\n<p>IP <span class=\"mono\">192.168.1.100/26</span>. Block size 64. Kelipatan 64 yang paling dekat tapi tidak melebihi 100 adalah <b>64</b>. Maka: alamat jaringan <b>192.168.1.64</b>, broadcast <b>192.168.1.127</b> (64 + 64 − 1), rentang host .65 sampai .126.</p>\n<h4>Contoh 3: menentukan prefix dari kebutuhan host</h4>\n<table class=\"t\"><tr><th>Butuh host</th><th>Bit host (h)</th><th>Cek 2^h − 2</th><th>Prefix</th></tr><tr><td>10</td><td>4</td><td>14</td><td>/28</td></tr><tr><td>50</td><td>6</td><td>62</td><td>/26</td></tr><tr><td>100</td><td>7</td><td>126</td><td>/25</td></tr><tr><td>2 (link router)</td><td>2</td><td>2</td><td>/30</td></tr></table>\n<p>Rumusnya: cari h terkecil sehingga 2<sup>h</sup> − 2 ≥ kebutuhan, lalu prefix = 32 − h.</p>\n<h4>VLSM: subnet berukuran berbeda</h4>\n<p>Tidak semua bagian butuh jumlah host yang sama. Dengan <b>VLSM</b> (Variable Length Subnet Mask), tiap bagian diberi ukuran sesuai kebutuhan. Mulai dari yang <b>terbesar</b>.</p>\n<table class=\"t\"><tr><th>Kebutuhan</th><th>Prefix</th><th>Subnet</th></tr><tr><td>Lab komputer, 100 host</td><td>/25</td><td>192.168.1.0/25 (.0 – .127)</td></tr><tr><td>Ruang guru, 50 host</td><td>/26</td><td>192.168.1.128/26 (.128 – .191)</td></tr><tr><td>Link antar-router, 2 host</td><td>/30</td><td>192.168.1.192/30 (.192 – .195)</td></tr></table>\n<div class=\"tip\"><b>Kesalahan umum:</b> memakai alamat jaringan atau broadcast sebagai IP perangkat, dan lupa mengurangi 2 saat menghitung host.</div>\n<p>Gunakan <b>kalkulator subnet</b> di bagian Referensi cepat untuk memeriksa hitunganmu.</p>",
  "istilah": [
   [
    "Subnetting",
    "Membagi satu blok IP menjadi beberapa subnet"
   ],
   [
    "Block size",
    "Lompatan alamat antar-subnet (256 − mask oktet)"
   ],
   [
    "VLSM",
    "Subnet dengan ukuran berbeda-beda sesuai kebutuhan"
   ],
   [
    "Bit pinjaman",
    "Bit host yang dipakai menjadi bit jaringan"
   ]
  ],
  "coba": [
   "a10",
   "a5"
  ],
  "kuis": [
   {
    "q": "Berapa host yang bisa dipakai pada /27?",
    "o": [
     "32",
     "30",
     "28",
     "62"
    ],
    "a": 1,
    "p": "Bit host = 5, 2^5 − 2 = 30."
   },
   {
    "q": "192.168.10.0/24 dibagi 4 subnet sama besar. Maskanya…",
    "o": [
     "255.255.255.128",
     "255.255.255.192",
     "255.255.255.224",
     "255.255.255.240"
    ],
    "a": 1,
    "p": "Pinjam 2 bit → /26 → 255.255.255.192."
   },
   {
    "q": "IP 192.168.1.130/26 berada di subnet dengan alamat jaringan…",
    "o": [
     "192.168.1.0",
     "192.168.1.64",
     "192.168.1.128",
     "192.168.1.192"
    ],
    "a": 2,
    "p": "Block 64: kelipatan 64 ≤ 130 adalah 128."
   },
   {
    "q": "Alamat broadcast subnet 192.168.1.64/26 adalah…",
    "o": [
     "192.168.1.65",
     "192.168.1.126",
     "192.168.1.127",
     "192.168.1.128"
    ],
    "a": 2,
    "p": "64 + 64 − 1 = 127."
   },
   {
    "q": "Kebutuhan 50 host. Prefix terkecil yang cukup…",
    "o": [
     "/24",
     "/25",
     "/26",
     "/27"
    ],
    "a": 2,
    "p": "/26 → 62 host, cukup. /27 hanya 30 host."
   },
   {
    "q": "Prefix yang paling hemat untuk link antar-dua router…",
    "o": [
     "/24",
     "/28",
     "/29",
     "/30"
    ],
    "a": 3,
    "p": "/30 menyediakan tepat 2 host."
   }
  ],
  "ringkas": [
   "Subnet = 2^bit pinjaman, host = 2^bit host − 2",
   "Block size = 256 − nilai oktet mask",
   "Network = kelipatan block size terdekat, broadcast = network + block − 1",
   "Prefix dari kebutuhan: cari 2^h − 2 ≥ kebutuhan, prefix = 32 − h",
   "VLSM: mulai dari kebutuhan terbesar"
  ]
 },
 {
  "id": "m10",
  "judul": "Dasar CLI Cisco IOS",
  "ikon": "⌨️",
  "tujuan": [
   "Menyebutkan mode-mode CLI dan berpindah antar-mode",
   "Memakai perintah dasar konfigurasi dan show",
   "Menyiapkan perangkat lewat kabel console"
  ],
  "isi": "<h4>CLI itu apa?</h4><div class=\"tip\"><b>Kenapa dipelajari sekarang?</b> Mulai bab VLAN dan seterusnya, hampir semua konfigurasi memakai CLI. Kuasai dulu dasarnya di sini.</div>\n<p>CLI (Command Line Interface) adalah cara mengatur router atau switch lewat <b>perintah teks</b>. Di simulator, buka perangkat lalu tab CLI.</p>\n<h4>Mode-mode CLI</h4>\n<table class=\"t\"><tr><th>Prompt</th><th>Mode</th><th>Masuk dengan</th></tr><tr><td class=\"mono\">Router&gt;</td><td>User EXEC (hanya melihat)</td><td>awal</td></tr><tr><td class=\"mono\">Router#</td><td>Privileged EXEC</td><td class=\"mono\">enable</td></tr><tr><td class=\"mono\">Router(config)#</td><td>Global configuration</td><td class=\"mono\">configure terminal</td></tr><tr><td class=\"mono\">Router(config-if)#</td><td>Konfigurasi interface</td><td class=\"mono\">interface gi0/0</td></tr></table>\n<p>Kembali satu tingkat dengan <span class=\"mono\">exit</span>, langsung ke mode <span class=\"mono\">#</span> dengan <span class=\"mono\">end</span>.</p>\n<h4>Perintah wajib hafal</h4>\n<table class=\"t\"><tr><th>Perintah</th><th>Fungsi</th></tr><tr><td class=\"mono\">hostname R1</td><td>Mengganti nama perangkat</td></tr><tr><td class=\"mono\">interface gi0/0</td><td>Memilih interface</td></tr><tr><td class=\"mono\">ip address 192.168.1.1 255.255.255.0</td><td>Memberi IP</td></tr><tr><td class=\"mono\">no shutdown</td><td>Menyalakan interface</td></tr><tr><td class=\"mono\">show ip interface brief</td><td>Ringkasan status dan IP semua interface</td></tr><tr><td class=\"mono\">show running-config</td><td>Menampilkan konfigurasi aktif</td></tr><tr><td class=\"mono\">show ip route</td><td>Menampilkan tabel routing</td></tr><tr><td class=\"mono\">show vlan brief</td><td>Menampilkan VLAN (switch)</td></tr><tr><td class=\"mono\">ping 192.168.1.10</td><td>Menguji koneksi</td></tr></table>\n<h4>Trik CLI</h4>\n<ul><li>Tombol <b>Tab</b> melengkapi perintah yang diketik sebagian.</li><li>Tanda <span class=\"mono\">?</span> menampilkan daftar perintah yang tersedia.</li><li>Panah atas mengulang perintah sebelumnya.</li><li>Perintah boleh disingkat selama tidak ambigu, misalnya <span class=\"mono\">conf t</span>.</li><li>Awali dengan <span class=\"mono\">no</span> untuk membatalkan sebuah perintah.</li></ul>\n<div class=\"tip\"><b>Ingat:</b> interface router <b>mati secara default</b>. Hampir semua kasus \"router tidak mau ping\" disebabkan lupa <span class=\"mono\">no shutdown</span>.</div>",
  "istilah": [
   [
    "CLI",
    "Antarmuka perintah teks"
   ],
   [
    "Running-config",
    "Konfigurasi yang sedang berjalan"
   ],
   [
    "Privileged mode",
    "Mode # dengan akses lengkap"
   ],
   [
    "Interface",
    "Port logis tempat IP dipasang"
   ]
  ],
  "coba": [
   "a3"
  ],
  "kuis": [
   {
    "q": "Perintah untuk masuk ke mode privileged EXEC…",
    "o": [
     "configure terminal",
     "enable",
     "exit",
     "interface gi0/0"
    ],
    "a": 1,
    "p": "enable mengubah prompt dari > menjadi #."
   },
   {
    "q": "Mengapa interface router tidak langsung aktif?",
    "o": [
     "Kabel salah",
     "Default-nya shutdown",
     "IP kosong",
     "Router lama"
    ],
    "a": 1,
    "p": "Interface router mati secara default, nyalakan dengan no shutdown."
   },
   {
    "q": "Perintah melihat ringkasan status interface…",
    "o": [
     "show vlan",
     "show ip interface brief",
     "show cdp",
     "ping"
    ],
    "a": 1,
    "p": "Menampilkan IP dan status up/down tiap interface."
   }
  ],
  "ringkas": [
   "> lalu # lalu (config)# lalu (config-if)#",
   "enable, configure terminal, interface",
   "Interface router mati secara default",
   "show untuk melihat, no untuk membatalkan"
  ]
 },
 {
  "id": "m5",
  "judul": "Default Gateway, ARP, dan Cara Kerja Ping",
  "ikon": "📡",
  "tujuan": [
   "Menjelaskan fungsi default gateway",
   "Menjelaskan urutan proses ping",
   "Membaca hasil ping (Reply, timeout, unreachable)",
   "Memakai ipconfig, ping, tracert, dan arp untuk menguji koneksi"
  ],
  "isi": "<h4>Default gateway = pintu keluar</h4>\n<p>Kalau tujuan ada di <b>subnet yang sama</b>, PC mengirim langsung. Kalau tujuan ada di <b>subnet lain</b>, PC tidak tahu jalannya, jadi menitipkan paket ke <b>default gateway</b>, yaitu IP router di LAN itu.</p>\n<div class=\"tip\"><b>Analogi:</b> Kamu mengirim surat ke teman satu kompleks: kamu antar langsung. Kalau ke kota lain, surat dititipkan ke kantor pos (gateway).</div>\n<p>Syarat gateway: IP-nya harus <b>satu subnet</b> dengan PC dan merupakan IP interface router yang menghadap LAN itu.</p>\n<h4>Urutan ping, langkah demi langkah</h4>\n<ol><li>PC membandingkan IP tujuan dengan subnet sendiri.</li><li>Satu subnet: kirim langsung. Beda subnet: kirim ke gateway.</li><li><b>ARP</b> bertanya \"siapa pemilik IP ini? kirim alamat MAC-mu!\". Jawabannya disimpan di tabel ARP.</li><li>Switch meneruskan frame berdasarkan alamat MAC (dan VLAN).</li><li>Router membaca IP tujuan, <b>mengurangi TTL</b> satu, mencari rute di tabel routing, lalu meneruskan.</li><li>Tujuan membalas dengan <i>echo reply</i> lewat jalur pulang.</li></ol>\n<p>Karena itu, <b>balasan pertama sering \"Request timed out\"</b>: PC masih sibuk ARP. Ulangi ping, biasanya berhasil.</p>\n<h4>Arti hasil ping</h4>\n<table class=\"t\"><tr><th>Hasil</th><th>Artinya</th><th>Yang dicek</th></tr><tr><td>Reply from…</td><td>Berhasil</td><td>-</td></tr><tr><td>Request timed out</td><td>Tidak ada balasan</td><td>Kabel, IP tujuan, firewall, rute pulang</td></tr><tr><td>Destination host unreachable</td><td>Router/PC tahu tidak ada jalan</td><td>Gateway kosong, rute tidak ada</td></tr></table>\n<h4>TTL</h4>\n<p>TTL (Time To Live) adalah \"umur\" paket. Setiap lewat router, TTL berkurang 1. Bila habis (0), paket dibuang. Ini mencegah paket berputar selamanya.</p>\n<h4>Tracert</h4>\n<p>Perintah <span class=\"mono\">tracert IP</span> menampilkan semua router yang dilewati. Bagus untuk mencari di mana paket berhenti.</p><h4>Alat uji di Command Prompt</h4>\n<table class=\"t\"><tr><th>Perintah</th><th>Fungsi</th><th>Ada di simulator?</th></tr>\n<tr><td class=\"mono\">ipconfig</td><td>Melihat IP, mask, gateway komputer</td><td>Ya</td></tr>\n<tr><td class=\"mono\">ipconfig /all</td><td>Detail lengkap termasuk alamat MAC</td><td>Ya</td></tr>\n<tr><td class=\"mono\">ping IP</td><td>Menguji apakah tujuan dapat dijangkau</td><td>Ya</td></tr>\n<tr><td class=\"mono\">tracert IP</td><td>Menampilkan router yang dilewati</td><td>Ya</td></tr>\n<tr><td class=\"mono\">arp -a</td><td>Melihat tabel ARP (pasangan IP dan MAC)</td><td>Ya</td></tr>\n<tr><td class=\"mono\">hostname</td><td>Menampilkan nama komputer</td><td>Ya</td></tr>\n<tr><td class=\"mono\">nslookup nama</td><td>Mencari IP dari nama domain</td><td>Tidak (di komputer sungguhan)</td></tr>\n<tr><td class=\"mono\">netstat</td><td>Melihat koneksi yang sedang aktif</td><td>Tidak (di komputer sungguhan)</td></tr></table>\n<p>Urutan uji yang disarankan: <b>ipconfig</b> (cek IP sendiri) → <b>ping gateway</b> → <b>ping tujuan</b> → <b>tracert</b> bila gagal.</p>",
  "istilah": [
   [
    "Default gateway",
    "IP router tempat PC menitipkan paket ke luar subnet"
   ],
   [
    "ARP",
    "Protokol pencari alamat MAC dari alamat IP"
   ],
   [
    "TTL",
    "Batas umur paket, berkurang tiap lewat router"
   ],
   [
    "ICMP",
    "Protokol yang dipakai ping"
   ],
   [
    "Tabel ARP",
    "Daftar pasangan IP dan MAC yang sudah dipelajari komputer"
   ]
  ],
  "coba": [
   "a5"
  ],
  "kuis": [
   {
    "q": "Paket ke subnet berbeda dikirim PC ke…",
    "o": [
     "Switch",
     "Default gateway",
     "Server DNS",
     "PC tetangga"
    ],
    "a": 1,
    "p": "PC menitipkan paket ke gateway (router) bila tujuan di luar subnet."
   },
   {
    "q": "Kenapa balasan ping pertama sering timeout?",
    "o": [
     "Kabel rusak",
     "PC masih melakukan ARP",
     "Router mati",
     "IP salah"
    ],
    "a": 1,
    "p": "Pencarian MAC lewat ARP memakan waktu pada paket pertama."
   },
   {
    "q": "Fungsi TTL adalah…",
    "o": [
     "Mempercepat paket",
     "Mencegah paket berputar tanpa batas",
     "Menyimpan MAC",
     "Menentukan VLAN"
    ],
    "a": 1,
    "p": "Setiap router mengurangi TTL, paket dibuang saat TTL habis."
   }
  ],
  "ringkas": [
   "Gateway = IP router di LAN sendiri",
   "Satu subnet kirim langsung, beda subnet lewat gateway",
   "ARP mencari MAC, TTL berkurang di router",
   "Ulangi ping jika timeout pertama"
  ]
 },
 {
  "id": "m6",
  "judul": "VLAN: Memisahkan Jaringan dalam Satu Switch",
  "ikon": "🧩",
  "tujuan": [
   "Menjelaskan manfaat VLAN",
   "Membedakan port access dan trunk",
   "Membuat VLAN dan memasukkan port ke VLAN"
  ],
  "isi": "<h4>Masalahnya</h4>\n<p>Satu switch dipakai Ruang Guru dan Ruang Siswa. Tanpa VLAN, semua PC satu jaringan: siswa bisa mengintip komputer guru dan <i>broadcast</i> membanjiri semua orang.</p>\n<h4>Solusinya: VLAN</h4>\n<p>VLAN (Virtual LAN) <b>membagi satu switch fisik menjadi beberapa jaringan logis</b>. PC di VLAN 10 tidak bisa mengirim data ke PC di VLAN 20, walau tertancap di switch yang sama.</p>\n<div class=\"tip\"><b>Analogi:</b> Satu gedung kantor disekat menjadi beberapa ruangan. Orang dalam satu ruangan bebas berbicara, tapi tidak bisa langsung bicara dengan ruangan lain.</div>\n<p>Satu VLAN = satu subnet. Contoh: VLAN 10 pakai 192.168.10.0/24, VLAN 20 pakai 192.168.20.0/24.</p>\n<h4>Membuat VLAN lewat CLI</h4>\n<pre class=\"mono small card\" style=\"white-space:pre-wrap;margin:0\">Switch(config)# vlan 10\nSwitch(config-vlan)# name GURU\nSwitch(config-vlan)# exit\nSwitch(config)# interface fa0/1\nSwitch(config-if)# switchport mode access\nSwitch(config-if)# switchport access vlan 10</pre>\n<p>Cek hasilnya dengan <span class=\"mono\">show vlan brief</span>.</p>\n<h4>Port access dan port trunk</h4>\n<table class=\"t\"><tr><th>Jenis</th><th>Membawa</th><th>Disambung ke</th></tr><tr><td>Access</td><td>Satu VLAN</td><td>PC, printer, server</td></tr><tr><td>Trunk</td><td>Banyak VLAN (diberi tag 802.1Q)</td><td>Switch lain atau router</td></tr></table>\n<p>Pada trunk, <b>native VLAN</b> lewat tanpa tag dan harus <b>sama di kedua ujung</b>. <b>Allowed VLAN</b> membatasi VLAN yang boleh lewat.</p>\n<h4>Dua switch, VLAN yang sama</h4>\n<p>VLAN harus <b>dibuat di setiap switch</b>; tidak menyebar otomatis. Lalu sambungkan kedua switch dengan <b>satu kabel trunk</b>. Hasilnya, PC VLAN 10 di switch A bisa ping PC VLAN 10 di switch B.</p>\n<div class=\"tip\"><b>Salah umum:</b> lupa membuat VLAN di switch kedua, native VLAN berbeda, atau allowed VLAN tidak memuat VLAN yang dibutuhkan.</div>",
  "istilah": [
   [
    "VLAN",
    "Jaringan logis di dalam switch"
   ],
   [
    "Access port",
    "Port untuk satu VLAN"
   ],
   [
    "Trunk",
    "Port yang membawa banyak VLAN"
   ],
   [
    "802.1Q",
    "Standar tag VLAN pada frame"
   ],
   [
    "Native VLAN",
    "VLAN tanpa tag pada trunk"
   ]
  ],
  "coba": [
   "a6",
   "a11"
  ],
  "kuis": [
   {
    "q": "PC di VLAN 10 dan PC di VLAN 20 pada satu switch, tanpa router. Hasil ping…",
    "o": [
     "Berhasil",
     "Gagal",
     "Berhasil separuh",
     "Tergantung kabel"
    ],
    "a": 1,
    "p": "Beda VLAN = beda jaringan, butuh router untuk saling berkomunikasi."
   },
   {
    "q": "Port yang menghubungkan dua switch dan membawa banyak VLAN adalah…",
    "o": [
     "Access",
     "Trunk",
     "Console",
     "Loopback"
    ],
    "a": 1,
    "p": "Trunk membawa banyak VLAN dengan tag 802.1Q."
   },
   {
    "q": "Perintah untuk memasukkan fa0/1 ke VLAN 10…",
    "o": [
     "switchport mode trunk",
     "switchport access vlan 10",
     "vlan 10 fa0/1",
     "ip vlan 10"
    ],
    "a": 1,
    "p": "Gunakan switchport mode access lalu switchport access vlan 10."
   }
  ],
  "ringkas": [
   "VLAN memecah satu switch menjadi beberapa jaringan",
   "Access untuk perangkat, trunk untuk antar-switch/router",
   "Buat VLAN di setiap switch",
   "Antar-VLAN butuh router"
  ]
 },
 {
  "id": "m7",
  "judul": "Routing Antar-VLAN: Router-on-a-Stick",
  "ikon": "🧭",
  "tujuan": [
   "Menjelaskan mengapa antar-VLAN butuh router",
   "Membuat subinterface dengan encapsulation dot1q",
   "Menentukan gateway tiap VLAN"
  ],
  "isi": "<h4>Masalah lanjutan</h4>\n<p>VLAN memisahkan jaringan, tapi kadang kita <b>perlu</b> VLAN 10 berbicara dengan VLAN 20 (misalnya guru mengakses file di server siswa). Karena beda subnet, harus lewat <b>router</b>.</p>\n<h4>Satu kabel untuk semua VLAN</h4>\n<p>Menyediakan satu kabel router per VLAN itu boros. Cara hemat: <b>router-on-a-stick</b>. Satu kabel dari router ke switch dijadikan <b>trunk</b>, lalu di router dibuat <b>satu subinterface per VLAN</b>.</p>\n<div class=\"tip\"><b>Analogi:</b> Satu pintu gerbang dengan dua petugas: petugas 1 melayani Ruang Guru, petugas 2 melayani Ruang Siswa. Pintunya satu, tapi tiap ruangan punya petugas sendiri.</div>\n<h4>Langkah konfigurasi</h4>\n<pre class=\"mono small card\" style=\"white-space:pre-wrap;margin:0\">Router(config)# interface gi0/0\nRouter(config-if)# no shutdown\nRouter(config-if)# exit\nRouter(config)# interface gi0/0.10\nRouter(config-subif)# encapsulation dot1q 10\nRouter(config-subif)# ip address 192.168.10.1 255.255.255.0\nRouter(config-subif)# exit\nRouter(config)# interface gi0/0.20\nRouter(config-subif)# encapsulation dot1q 20\nRouter(config-subif)# ip address 192.168.20.1 255.255.255.0</pre>\n<ol><li>Nyalakan interface induk (tanpa IP).</li><li>Buat subinterface: <span class=\"mono\">gi0/0.10</span> untuk VLAN 10, <span class=\"mono\">gi0/0.20</span> untuk VLAN 20.</li><li><b>Urutan penting:</b> <span class=\"mono\">encapsulation dot1q</span> dulu, baru <span class=\"mono\">ip address</span>.</li><li>Port switch ke router dijadikan <b>trunk</b>.</li><li>Isi gateway PC dengan IP subinterface VLAN-nya: PC VLAN 10 → 192.168.10.1, PC VLAN 20 → 192.168.20.1.</li></ol>\n<h4>Checklist kalau gagal</h4>\n<ul><li>Port ke router sudah trunk?</li><li>Interface induk sudah no shutdown?</li><li>Nomor dot1q sama dengan nomor VLAN?</li><li>Gateway PC benar sesuai VLAN-nya?</li></ul>",
  "istilah": [
   [
    "Subinterface",
    "Interface virtual di bawah satu interface fisik"
   ],
   [
    "dot1q",
    "Encapsulation 802.1Q, mengenali tag VLAN"
   ],
   [
    "Router-on-a-stick",
    "Satu kabel trunk ke router untuk routing antar-VLAN"
   ]
  ],
  "coba": [
   "a12"
  ],
  "kuis": [
   {
    "q": "Pada router-on-a-stick, port switch ke router harus berjenis…",
    "o": [
     "Access",
     "Trunk",
     "Console",
     "Shutdown"
    ],
    "a": 1,
    "p": "Trunk membawa semua VLAN ke router lewat satu kabel."
   },
   {
    "q": "Gateway PC di VLAN 20 sebaiknya diisi…",
    "o": [
     "IP PC VLAN 10",
     "IP subinterface VLAN 20",
     "IP switch",
     "IP kosong"
    ],
    "a": 1,
    "p": "Gateway adalah IP subinterface untuk VLAN yang sama dengan PC."
   },
   {
    "q": "Urutan yang benar pada subinterface…",
    "o": [
     "ip address lalu encapsulation",
     "encapsulation dot1q lalu ip address",
     "no shutdown saja",
     "trunk lalu access"
    ],
    "a": 1,
    "p": "Encapsulation harus ditetapkan sebelum IP diberikan."
   }
  ],
  "ringkas": [
   "Antar-VLAN butuh router",
   "Satu kabel trunk, satu subinterface per VLAN",
   "encapsulation dot1q dulu, baru IP",
   "Gateway PC = IP subinterface VLAN-nya"
  ]
 },
 {
  "id": "m8",
  "judul": "Routing Statis",
  "ikon": "🗺️",
  "tujuan": [
   "Membaca tabel routing",
   "Membuat rute statis dua arah",
   "Menjelaskan mengapa rute harus dibuat di kedua router"
  ],
  "isi": "<h4>Router dan peta jalan</h4>\n<p>Router punya <b>tabel routing</b>: daftar \"untuk ke jaringan X, lewat sini\". Router otomatis mengenal jaringan yang <b>terhubung langsung</b> (kode <b>C</b> di <span class=\"mono\">show ip route</span>). Jaringan yang jauh harus diajari.</p>\n<h4>Rute statis</h4>\n<p>Rute statis dibuat <b>manual oleh admin</b>. Bentuknya:</p>\n<pre class=\"mono small card\" style=\"white-space:pre-wrap;margin:0\">ip route [jaringan tujuan] [mask] [next hop]\nip route 10.2.2.0 255.255.255.0 172.16.0.2</pre>\n<p>Artinya: \"untuk ke jaringan 10.2.2.0/24, titipkan ke router di 172.16.0.2\". Alamat <b>next hop</b> harus berada di jaringan yang terhubung langsung.</p>\n<div class=\"tip\"><b>Analogi:</b> Kamu memberi petunjuk ke teman: \"Kalau mau ke sekolah, belok kanan di pos ronda lalu lurus.\" Itu rute statis. Tapi dia juga butuh petunjuk pulang!</div>\n<h4>Harus dua arah</h4>\n<p>Ping butuh <b>pergi dan pulang</b>. Jika Router A tahu jalan ke LAN B tetapi Router B tidak tahu jalan balik ke LAN A, balasan hilang dan ping gagal. Selalu buat rute di <b>kedua router</b>.</p>\n<h4>Contoh</h4>\n<table class=\"t\"><tr><th>Router</th><th>Perintah</th></tr><tr><td>Router0 (LAN 10.1.1.0/24)</td><td class=\"mono\">ip route 10.2.2.0 255.255.255.0 172.16.0.2</td></tr><tr><td>Router1 (LAN 10.2.2.0/24)</td><td class=\"mono\">ip route 10.1.1.0 255.255.255.0 172.16.0.1</td></tr></table>\n<p>Cek dengan <span class=\"mono\">show ip route</span>. Rute statis tampil dengan kode <b>S</b>.</p>\n<h4>Rute default: \"kalau tidak tahu, kirim ke sini\"</h4>\n<p>Sebuah router tidak mungkin hafal seluruh jaringan di Internet. Maka dipakai <b>rute default</b>, yaitu rute untuk <i>semua tujuan yang tidak ada di tabel</i>. Ditulis dengan tujuan <span class=\"mono\">0.0.0.0</span> dan mask <span class=\"mono\">0.0.0.0</span>:</p>\n<pre class=\"mono small card\" style=\"white-space:pre-wrap;margin:0\">ip route 0.0.0.0 0.0.0.0 203.0.113.1</pre>\n<p>Artinya: \"untuk tujuan apa pun yang tidak kukenal, titipkan ke 203.0.113.1 (router penyedia Internet)\". Inilah yang membuat jaringan sekolah bisa membuka Internet. Di tabel routing, rute ini berkode <b>S*</b>.</p>\n<h4>Kelebihan dan kekurangan</h4>\n<ul><li>Ringan dan mudah dipahami, cocok untuk jaringan kecil.</li><li>Kalau jaringan bertambah atau berubah, admin harus mengubah manual di semua router.</li></ul>",
  "istilah": [
   [
    "Tabel routing",
    "Daftar jaringan tujuan dan jalur ke sana"
   ],
   [
    "Next hop",
    "Router berikutnya di jalur"
   ],
   [
    "Kode C",
    "Jaringan terhubung langsung"
   ],
   [
    "Kode S",
    "Rute statis"
   ],
   [
    "Rute default",
    "Rute untuk semua tujuan yang tidak ada di tabel (0.0.0.0/0)"
   ]
  ],
  "coba": [
   "a8"
  ],
  "kuis": [
   {
    "q": "Pada show ip route, jaringan yang terhubung langsung memiliki kode…",
    "o": [
     "S",
     "R",
     "C",
     "D"
    ],
    "a": 2,
    "p": "C = connected, S = static, R = RIP."
   },
   {
    "q": "Mengapa rute statis harus dibuat di kedua router?",
    "o": [
     "Supaya lebih cepat",
     "Agar balasan bisa pulang",
     "Agar TTL bertambah",
     "Hanya aturan sekolah"
    ],
    "a": 1,
    "p": "Tanpa rute pulang, paket sampai tetapi balasan tidak kembali."
   },
   {
    "q": "Format rute statis yang benar…",
    "o": [
     "ip route NEXTHOP MASK NETWORK",
     "ip route NETWORK MASK NEXTHOP",
     "route add NETWORK",
     "network NETWORK"
    ],
    "a": 1,
    "p": "ip route [jaringan tujuan] [mask] [next hop]."
   },
   {
    "q": "Rute default ditulis dengan tujuan…",
    "o": [
     "255.255.255.255",
     "0.0.0.0 mask 0.0.0.0",
     "127.0.0.1",
     "192.168.0.0"
    ],
    "a": 1,
    "p": "0.0.0.0/0 cocok dengan semua tujuan yang tidak ada rute lebih spesifik."
   }
  ],
  "ringkas": [
   "Tabel routing = peta jalan router",
   "Jaringan C otomatis, jaringan jauh perlu rute",
   "Rute statis dibuat manual dan dua arah",
   "Cek dengan show ip route",
   "Rute default 0.0.0.0/0 untuk tujuan yang tidak dikenal (arah Internet)"
  ]
 },
 {
  "id": "m9",
  "judul": "Routing Dinamis RIP",
  "ikon": "🔁",
  "tujuan": [
   "Menjelaskan perbedaan routing statis dan dinamis",
   "Mengaktifkan RIP versi 2",
   "Menjelaskan fungsi no auto-summary dan passive-interface"
  ],
  "isi": "<h4>Kenapa perlu routing dinamis?</h4>\n<p>Bayangkan 20 router. Menulis rute statis satu-satu sangat melelahkan dan rawan salah. Pada <b>routing dinamis</b>, router <b>saling bercerita</b> tentang jaringan yang mereka kenal, lalu menyusun tabel sendiri.</p>\n<h4>RIP</h4>\n<p><b>RIP</b> (Routing Information Protocol) memilih jalur dengan <b>hop count</b> (jumlah router yang dilewati). Maksimal 15 hop; 16 dianggap tidak terjangkau. Router mengirim ulang tabelnya tiap 30 detik. Gunakan <b>versi 2</b> karena membawa informasi subnet mask.</p>\n<h4>Konfigurasi dasar</h4>\n<pre class=\"mono small card\" style=\"white-space:pre-wrap;margin:0\">router rip\n version 2\n no auto-summary\n network 10.0.0.0\n network 172.16.0.0\n passive-interface gi0/0</pre>\n<ul><li><b>network:</b> menyebutkan jaringan (alamat berkelas) yang ikut RIP, sekaligus menentukan interface yang aktif berbicara RIP.</li><li><b>no auto-summary:</b> mencegah RIP meringkas jaringan ke batas kelas. Tanpa ini, dua LAN 10.x yang dipisah jaringan lain bisa bertabrakan.</li><li><b>passive-interface:</b> interface ke LAN pengguna tidak perlu mengirim pesan RIP. Jaringannya tetap diumumkan, tetapi tidak mencari tetangga di sana. Lebih aman dan hemat.</li></ul>\n<h4>Membaca hasilnya</h4>\n<p>Pada <span class=\"mono\">show ip route</span>, rute hasil RIP berkode <b>R</b> dan diikuti <span class=\"mono\">[120/1]</span>: 120 adalah <i>administrative distance</i> (tingkat kepercayaan), 1 adalah jumlah hop. Rute statis (distance 1) lebih dipercaya daripada RIP (120).</p>\n<h4>Tabel perbandingan</h4>\n<table class=\"t\"><tr><th></th><th>Statis</th><th>Dinamis (RIP)</th></tr><tr><td>Cara kerja</td><td>Manual</td><td>Otomatis</td></tr><tr><td>Jaringan besar</td><td>Repot</td><td>Cocok</td></tr><tr><td>Beban router</td><td>Ringan</td><td>Ada pesan berkala</td></tr><tr><td>Bila jalur putus</td><td>Tidak berubah sendiri</td><td>Mencari jalur lain</td></tr></table>\n<div class=\"tip\"><b>Cek cepat jika RIP gagal:</b> versi sama di semua router, network sudah diisi, kabel dan interface up, lalu lihat <span class=\"mono\">show ip protocols</span>.</div>",
  "istilah": [
   [
    "Hop",
    "Satu router yang dilewati"
   ],
   [
    "Administrative distance",
    "Tingkat kepercayaan sumber rute (statis 1, RIP 120)"
   ],
   [
    "Passive interface",
    "Interface yang tidak mengirim pesan routing"
   ],
   [
    "Auto-summary",
    "Peringkasan jaringan ke batas kelas"
   ]
  ],
  "coba": [
   "a13"
  ],
  "kuis": [
   {
    "q": "Metrik RIP adalah…",
    "o": [
     "Bandwidth",
     "Jumlah hop",
     "Delay",
     "Jumlah PC"
    ],
    "a": 1,
    "p": "RIP memakai hop count, maksimal 15."
   },
   {
    "q": "Kode rute hasil RIP pada show ip route adalah…",
    "o": [
     "C",
     "S",
     "R",
     "L"
    ],
    "a": 2,
    "p": "R = RIP."
   },
   {
    "q": "Fungsi passive-interface…",
    "o": [
     "Mematikan interface",
     "Tidak mengirim pesan RIP lewat interface itu",
     "Menghapus rute",
     "Mengganti versi"
    ],
    "a": 1,
    "p": "Berguna di interface LAN agar tidak mengirim pesan routing ke pengguna."
   }
  ],
  "ringkas": [
   "Routing dinamis: router bertukar informasi",
   "RIP v2, hop count maksimal 15",
   "no auto-summary dan passive-interface",
   "Kode R, distance 120"
  ]
 },
 {
  "id": "m13",
  "judul": "Jaringan Nirkabel dan Layanan Jaringan",
  "ikon": "📶",
  "tujuan": [
   "Menjelaskan cara kerja Wi-Fi dan peran access point",
   "Mengatur SSID dengan benar",
   "Menjelaskan fungsi web server, DHCP, dan DNS",
   "Membuka halaman web server dari PC"
  ],
  "isi": "<h4>Wi-Fi dan access point</h4>\n<p>Pada jaringan nirkabel, laptop dan HP berkomunikasi lewat <b>gelombang radio</b> dengan <b>access point (AP)</b>. AP yang disambung ke switch lewat kabel straight-through akan menjembatani Wi-Fi ke jaringan kabel.</p>\n<ul><li><b>SSID:</b> nama jaringan Wi-Fi yang muncul di daftar HP, misalnya \"TJKT-WIFI\".</li><li><b>Keamanan:</b> aktifkan <b>WPA2</b> atau <b>WPA3</b> dengan kata sandi kuat. Jangan biarkan Wi-Fi terbuka.</li><li><b>Channel:</b> \"jalur\" frekuensi. AP yang berdekatan sebaiknya memakai channel berbeda supaya tidak saling mengganggu.</li><li><b>Frekuensi:</b> 2,4 GHz lebih jauh jangkauannya tapi lebih ramai. 5 GHz lebih cepat tapi jangkauan lebih pendek.</li></ul>\n<div class=\"tip\"><b>Di simulator:</b> laptop disambung ke access point memakai kabel <b>Nirkabel</b> (dari port Wireless0 laptop ke port AP). Pastikan SSID sama dan IP sudah diisi.</div>\n<h4>Layanan jaringan yang perlu kamu kenal</h4>\n<table class=\"t\"><tr><th>Layanan</th><th>Fungsi</th><th>Contoh</th></tr>\n<tr><td><b>Web server (HTTP)</b></td><td>Menyimpan dan mengirim halaman web</td><td>Membuka alamat 192.168.1.10 dari browser</td></tr>\n<tr><td><b>DHCP</b></td><td>Membagikan IP otomatis ke perangkat</td><td>HP kamu mendapat IP saat tersambung Wi-Fi</td></tr>\n<tr><td><b>DNS</b></td><td>Menerjemahkan nama ke alamat IP</td><td>google.com menjadi 142.250.x.x</td></tr></table>\n<div class=\"tip\"><b>Analogi:</b> DNS itu seperti buku telepon: kita ingat <i>nama</i>, komputer butuh <i>nomor</i>. DHCP itu seperti petugas yang membagikan nomor rumah ke warga baru.</div>\n<h4>Membuat web server di simulator</h4>\n<ol><li>Pasang Server dan PC, sambungkan ke switch dengan kabel straight-through.</li><li>Beri IP statis pada server (contoh 192.168.1.10) dan IP pada PC di subnet yang sama.</li><li>Di Config server, pastikan layanan <b>HTTP</b> menyala, lalu edit isi halamannya.</li><li>Di PC buka <b>Desktop → Web Browser</b>, ketik <span class=\"mono\">http://192.168.1.10</span>, lalu Go.</li></ol>\n<p>Server sebaiknya memakai <b>IP statis</b> (tetap), karena kalau IP-nya berubah-ubah, client tidak bisa menemukannya. Pada simulator ini, DHCP dan DNS tidak disimulasikan, jadi semua IP diisi manual dan server dibuka lewat alamat IP.</p>\n<h4>Kalau halaman tidak terbuka</h4>\n<ul><li>Ping server dulu. Jika gagal, masalahnya di kabel atau IP.</li><li>Pastikan layanan HTTP server menyala.</li><li>Pastikan alamat diketik dengan benar.</li></ul>",
  "istilah": [
   [
    "SSID",
    "Nama jaringan Wi-Fi"
   ],
   [
    "WPA2",
    "Standar keamanan Wi-Fi"
   ],
   [
    "HTTP",
    "Protokol halaman web"
   ],
   [
    "DHCP",
    "Layanan pembagi IP otomatis"
   ],
   [
    "DNS",
    "Layanan penerjemah nama ke IP"
   ]
  ],
  "coba": [
   "a7",
   "a4"
  ],
  "kuis": [
   {
    "q": "Nama jaringan Wi-Fi disebut…",
    "o": [
     "MAC",
     "SSID",
     "VLAN",
     "TTL"
    ],
    "a": 1,
    "p": "SSID adalah nama jaringan Wi-Fi yang tampil di daftar."
   },
   {
    "q": "Layanan yang menerjemahkan nama domain menjadi alamat IP adalah…",
    "o": [
     "DHCP",
     "DNS",
     "HTTP",
     "ARP"
    ],
    "a": 1,
    "p": "DNS = Domain Name System."
   },
   {
    "q": "Layanan yang membagikan IP otomatis adalah…",
    "o": [
     "DHCP",
     "DNS",
     "FTP",
     "SSID"
    ],
    "a": 0,
    "p": "DHCP memberi IP, mask, dan gateway secara otomatis."
   },
   {
    "q": "Mengapa server memakai IP statis?",
    "o": [
     "Agar cepat",
     "Agar alamatnya tetap dan mudah ditemukan client",
     "Agar tidak butuh kabel",
     "Agar tidak perlu switch"
    ],
    "a": 1,
    "p": "IP yang berubah-ubah membuat client kesulitan menemukan server."
   }
  ],
  "ringkas": [
   "Wi-Fi memakai radio, access point menjembatani ke kabel",
   "Amankan Wi-Fi dengan WPA2/WPA3",
   "HTTP: web, DHCP: IP otomatis, DNS: nama ke IP",
   "Server memakai IP statis"
  ]
 },
 {
  "id": "m16",
  "judul": "Protokol, Nomor Port, dan Jenis Pengiriman",
  "ikon": "🔌",
  "tujuan": [
   "Menjelaskan arti protokol dan nomor port",
   "Menyebutkan port dan protokol umum",
   "Menjelaskan three-way handshake TCP",
   "Membedakan unicast, broadcast, multicast, serta collision dan broadcast domain"
  ],
  "isi": "<h4>Protokol: aturan bahasa jaringan</h4>\n<p><b>Protokol</b> adalah aturan yang disepakati supaya dua perangkat saling mengerti. Seperti dua orang harus memakai bahasa yang sama, perangkat dari merek berbeda pun harus memakai protokol yang sama.</p>\n<h4>Nomor port: pintu tiap layanan</h4>\n<p>Alamat IP menunjuk ke sebuah komputer. Tapi di komputer itu ada banyak layanan (web, email, file). <b>Nomor port</b> (0–65535) menentukan layanan mana yang dituju. Penulisannya <span class=\"mono\">IP:port</span>, misalnya <span class=\"mono\">192.168.1.10:80</span>.</p>\n<div class=\"tip\"><b>Analogi:</b> IP = alamat gedung, port = nomor ruangan di dalam gedung.</div>\n<table class=\"t\"><tr><th>Protokol</th><th>Port</th><th>Transport</th><th>Fungsi</th></tr>\n<tr><td>HTTP</td><td>80</td><td>TCP</td><td>Halaman web</td></tr>\n<tr><td>HTTPS</td><td>443</td><td>TCP</td><td>Halaman web terenkripsi</td></tr>\n<tr><td>FTP</td><td>20 / 21</td><td>TCP</td><td>Transfer file</td></tr>\n<tr><td>SSH</td><td>22</td><td>TCP</td><td>Akses jarak jauh terenkripsi</td></tr>\n<tr><td>Telnet</td><td>23</td><td>TCP</td><td>Akses jarak jauh tanpa enkripsi</td></tr>\n<tr><td>SMTP</td><td>25</td><td>TCP</td><td>Mengirim email</td></tr>\n<tr><td>DNS</td><td>53</td><td>UDP/TCP</td><td>Nama ke alamat IP</td></tr>\n<tr><td>DHCP</td><td>67 / 68</td><td>UDP</td><td>Pembagian IP otomatis</td></tr>\n<tr><td>POP3</td><td>110</td><td>TCP</td><td>Mengambil email</td></tr>\n<tr><td>IMAP</td><td>143</td><td>TCP</td><td>Mengambil email (tetap di server)</td></tr>\n<tr><td>SNMP</td><td>161</td><td>UDP</td><td>Memantau perangkat jaringan</td></tr>\n<tr><td>RDP</td><td>3389</td><td>TCP</td><td>Desktop jarak jauh Windows</td></tr></table>\n<h4>TCP dan UDP</h4>\n<ul><li><b>TCP:</b> andal. Sebelum kirim data, kedua pihak \"berjabat tangan\" dulu (<b>three-way handshake</b>): <span class=\"mono\">SYN</span> → <span class=\"mono\">SYN-ACK</span> → <span class=\"mono\">ACK</span>. Data yang hilang dikirim ulang.</li><li><b>UDP:</b> langsung kirim tanpa jabat tangan dan tanpa jaminan. Lebih cepat, cocok untuk video call, game, dan DNS.</li></ul>\n<h4>Tiga jenis pengiriman</h4>\n<table class=\"t\"><tr><th>Jenis</th><th>Tujuan</th><th>Contoh</th></tr><tr><td><b>Unicast</b></td><td>Satu perangkat tertentu</td><td>Ping ke satu PC</td></tr><tr><td><b>Broadcast</b></td><td>Semua perangkat di satu jaringan</td><td>ARP request, DHCP discover</td></tr><tr><td><b>Multicast</b></td><td>Sekelompok perangkat tertentu</td><td>Update routing, siaran video</td></tr></table>\n<h4>Collision domain dan broadcast domain</h4>\n<ul><li><b>Collision domain:</b> area tempat dua sinyal bisa bertabrakan. Hub: seluruh hub satu domain. Switch: <b>setiap port</b> satu domain sendiri, jadi tabrakan hilang.</li><li><b>Broadcast domain:</b> area yang menerima broadcast. Switch <b>tidak</b> memisahkannya. Yang memisahkan: <b>router</b> dan <b>VLAN</b>.</li></ul>",
  "istilah": [
   [
    "Protokol",
    "Aturan komunikasi antar-perangkat"
   ],
   [
    "Port",
    "Nomor pintu layanan pada sebuah host"
   ],
   [
    "Three-way handshake",
    "Jabat tangan SYN, SYN-ACK, ACK pada TCP"
   ],
   [
    "Unicast",
    "Pengiriman ke satu tujuan"
   ],
   [
    "Broadcast domain",
    "Area yang menerima broadcast yang sama"
   ]
  ],
  "coba": [
   "a4"
  ],
  "kuis": [
   {
    "q": "Port standar HTTPS adalah…",
    "o": [
     "80",
     "443",
     "22",
     "53"
    ],
    "a": 1,
    "p": "HTTPS memakai port 443."
   },
   {
    "q": "Protokol akses jarak jauh yang terenkripsi…",
    "o": [
     "Telnet",
     "SSH",
     "FTP",
     "SMTP"
    ],
    "a": 1,
    "p": "SSH (port 22) terenkripsi, Telnet (23) tidak."
   },
   {
    "q": "Urutan three-way handshake TCP…",
    "o": [
     "ACK, SYN, SYN-ACK",
     "SYN, SYN-ACK, ACK",
     "SYN, ACK, SYN-ACK",
     "SYN-ACK, SYN, ACK"
    ],
    "a": 1,
    "p": "SYN, lalu SYN-ACK, lalu ACK."
   },
   {
    "q": "Yang memisahkan broadcast domain adalah…",
    "o": [
     "Hub",
     "Switch biasa",
     "Router atau VLAN",
     "Kabel"
    ],
    "a": 2,
    "p": "Switch tidak memisahkan broadcast; router dan VLAN memisahkan."
   },
   {
    "q": "ARP request dikirim secara…",
    "o": [
     "Unicast",
     "Broadcast",
     "Multicast",
     "Tidak dikirim"
    ],
    "a": 1,
    "p": "ARP request ditujukan ke semua perangkat di jaringan (broadcast)."
   }
  ],
  "ringkas": [
   "Protokol = aturan komunikasi, port = nomor layanan",
   "HTTP 80, HTTPS 443, SSH 22, DNS 53, DHCP 67/68",
   "TCP andal (handshake), UDP cepat",
   "Unicast satu, broadcast semua, multicast kelompok",
   "Router dan VLAN memisahkan broadcast domain"
  ]
 },
 {
  "id": "m17",
  "judul": "Keamanan Jaringan Dasar dan Keselamatan Kerja",
  "ikon": "🛡️",
  "tujuan": [
   "Menyebutkan ancaman jaringan yang umum",
   "Menjelaskan tiga prinsip keamanan informasi",
   "Menerapkan langkah pengamanan dasar",
   "Menerapkan keselamatan kerja (K3) saat memasang jaringan"
  ],
  "isi": "<h4>Kenapa jaringan harus diamankan?</h4>\n<p>Jaringan menyimpan data penting: nilai siswa, data pribadi, akun. Jika jaringan tidak aman, data bisa dicuri, diubah, atau layanan dibuat mati.</p>\n<h4>Tiga prinsip keamanan (CIA)</h4>\n<table class=\"t\"><tr><th>Prinsip</th><th>Artinya</th><th>Contoh</th></tr><tr><td><b>Confidentiality</b> (kerahasiaan)</td><td>Hanya yang berhak boleh melihat data</td><td>Password, enkripsi</td></tr><tr><td><b>Integrity</b> (keutuhan)</td><td>Data tidak diubah pihak tak berhak</td><td>Hak akses, tanda tangan digital</td></tr><tr><td><b>Availability</b> (ketersediaan)</td><td>Layanan selalu bisa dipakai</td><td>Cadangan, perangkat redundan</td></tr></table>\n<h4>Ancaman yang sering terjadi</h4>\n<ul><li><b>Malware:</b> virus, worm, ransomware yang merusak atau mengunci data.</li><li><b>Phishing:</b> pesan atau situs palsu untuk mencuri password.</li><li><b>Brute force:</b> menebak password berulang-ulang.</li><li><b>Sniffing:</b> menyadap data yang lewat jaringan, mudah pada jaringan tanpa enkripsi.</li><li><b>DoS/DDoS:</b> membanjiri layanan sampai tidak bisa melayani.</li><li><b>Akses tanpa izin:</b> mencolok kabel atau memakai Wi-Fi tanpa hak.</li></ul>\n<h4>Langkah pengamanan dasar</h4>\n<ol><li><b>Ganti password bawaan</b> perangkat (admin/admin) dengan password kuat: panjang, kombinasi huruf, angka, simbol.</li><li><b>Pakai SSH</b>, bukan Telnet, untuk mengatur perangkat dari jauh.</li><li><b>Amankan Wi-Fi</b> dengan WPA2/WPA3, jangan terbuka.</li><li><b>Matikan port yang tidak dipakai</b> (<span class=\"mono\">shutdown</span>) agar tidak dicolok sembarang orang.</li><li><b>Pisahkan jaringan</b> dengan VLAN: siswa, guru, dan server tidak bercampur.</li><li><b>Firewall:</b> memfilter lalu lintas masuk dan keluar berdasarkan aturan.</li><li><b>Perbarui</b> sistem dan firmware, karena celah lama sering dipakai penyerang.</li><li><b>Cadangkan</b> konfigurasi dan data secara berkala.</li></ol>\n<h4>Istilah penting</h4>\n<ul><li><b>Firewall:</b> penjaga gerbang yang mengizinkan atau memblokir lalu lintas.</li><li><b>ACL</b> (Access Control List): daftar aturan izin/blokir di router.</li><li><b>NAT:</b> menerjemahkan IP privat menjadi IP publik, sehingga banyak PC berbagi satu IP publik.</li><li><b>VPN:</b> terowongan terenkripsi lewat Internet.</li></ul>\n<h4>Etika dan hukum</h4>\n<p>Mengakses jaringan, perangkat, atau akun orang lain <b>tanpa izin</b> adalah pelanggaran dan dapat dikenai sanksi hukum (di Indonesia diatur dalam UU ITE). Berlatihlah hanya di jaringan milik sendiri, lab sekolah, atau simulator, dan selalu minta izin tertulis bila menguji keamanan jaringan orang lain.</p>\n<h4>Keselamatan kerja (K3) saat memasang jaringan</h4>\n<ul><li><b>Listrik:</b> matikan dan cabut daya sebelum memindahkan atau membuka perangkat. Jangan bekerja dengan tangan basah.</li><li><b>Alat tajam:</b> stripper dan pisau kabel dipakai menjauhi badan.</li><li><b>Fiber optik:</b> jangan pernah menatap ujung fiber atau port SFP yang menyala, karena cahaya laser tidak terlihat dan merusak mata.</li><li><b>Ketinggian:</b> pakai tangga yang stabil dan minta teman memegangi saat memasang kabel di plafon atau tembok.</li><li><b>Kabel rapi:</b> jangan biarkan kabel melintang di lantai (orang bisa tersandung). Gunakan <i>cable tray</i>, <i>cable tie</i> atau velcro.</li><li><b>Beri label</b> kedua ujung kabel dan port, agar mudah dilacak.</li><li><b>Hindari tarikan dan tekukan tajam</b> pada kabel, dan jauhkan dari kabel listrik berdaya besar supaya tidak terganggu.</li><li><b>Listrik statis (ESD):</b> sentuh bagian logam berbumi atau pakai gelang antistatik sebelum memegang kartu atau modul.</li><li><b>Rapikan</b> alat dan sisa kabel setelah selesai.</li></ul>",
  "istilah": [
   [
    "CIA",
    "Confidentiality, Integrity, Availability"
   ],
   [
    "Phishing",
    "Penipuan memakai pesan atau situs palsu"
   ],
   [
    "Firewall",
    "Penyaring lalu lintas jaringan"
   ],
   [
    "NAT",
    "Penerjemah IP privat ke IP publik"
   ],
   [
    "K3",
    "Keselamatan dan Kesehatan Kerja"
   ],
   [
    "ESD",
    "Electrostatic discharge, listrik statis"
   ]
  ],
  "coba": [],
  "kuis": [
   {
    "q": "Menebak password berulang-ulang disebut…",
    "o": [
     "Phishing",
     "Brute force",
     "Sniffing",
     "NAT"
    ],
    "a": 1,
    "p": "Brute force mencoba kombinasi password sebanyak-banyaknya."
   },
   {
    "q": "Protokol akses jarak jauh yang lebih aman…",
    "o": [
     "Telnet",
     "SSH",
     "HTTP",
     "TFTP"
    ],
    "a": 1,
    "p": "SSH mengenkripsi data, Telnet tidak."
   },
   {
    "q": "Langkah yang BENAR bila menemukan port switch tidak terpakai…",
    "o": [
     "Biarkan menyala",
     "Matikan dengan shutdown",
     "Colok kabel acak",
     "Ganti VLAN 1 ke 99"
    ],
    "a": 1,
    "p": "Port tak terpakai sebaiknya dimatikan agar tidak disalahgunakan."
   },
   {
    "q": "Saat bekerja dengan fiber optik…",
    "o": [
     "Boleh menatap ujung yang menyala",
     "Jangan menatap ujung/port yang menyala",
     "Selalu pakai kacamata hitam saja",
     "Tidak ada risiko"
    ],
    "a": 1,
    "p": "Laser fiber tidak terlihat tapi dapat merusak mata."
   },
   {
    "q": "Tiga prinsip keamanan informasi…",
    "o": [
     "CPU, RAM, SSD",
     "Confidentiality, Integrity, Availability",
     "Router, Switch, Hub",
     "TCP, UDP, ICMP"
    ],
    "a": 1,
    "p": "CIA: kerahasiaan, keutuhan, ketersediaan."
   }
  ],
  "ringkas": [
   "CIA: rahasia, utuh, tersedia",
   "Ganti password bawaan, pakai SSH, amankan Wi-Fi, matikan port tak terpakai",
   "Firewall, ACL, NAT, VPN adalah alat pengaman",
   "Jangan mengakses jaringan tanpa izin",
   "K3: matikan daya, jangan tatap fiber, kabel rapi dan berlabel"
  ]
 },
 {
  "id": "m11",
  "judul": "Troubleshooting: Mencari Masalah Jaringan",
  "ikon": "🛠️",
  "tujuan": [
   "Memakai metode dari bawah ke atas",
   "Mengaitkan gejala dengan penyebab",
   "Memperbaiki masalah umum dengan urut"
  ],
  "isi": "<h4>Jangan menebak, periksa berurutan</h4>\n<p>Teknisi yang baik tidak langsung mengutak-atik konfigurasi. Ia memeriksa dari <b>lapisan paling bawah ke atas</b>, karena masalah di bawah membuat semua yang di atas ikut gagal.</p>\n<ol><li><b>Fisik:</b> daya hidup, kabel terpasang, lampu link hijau, jenis kabel benar.</li><li><b>Interface:</b> port tidak shutdown, VLAN sesuai.</li><li><b>IP:</b> IP, mask, gateway benar dan tidak ganda.</li><li><b>Gateway:</b> ping gateway dulu.</li><li><b>Routing:</b> ada rute ke tujuan dan rute pulang.</li><li><b>Layanan:</b> misalnya HTTP server aktif.</li></ol>\n<h4>Gejala dan penyebab umum</h4>\n<table class=\"t\"><tr><th>Gejala</th><th>Kemungkinan penyebab</th></tr>\n<tr><td>Lampu link merah</td><td>Kabel salah jenis, port shutdown, perangkat mati</td></tr>\n<tr><td>Ping satu subnet gagal</td><td>IP ganda, mask berbeda, beda VLAN</td></tr>\n<tr><td>Ping ke subnet lain gagal</td><td>Gateway kosong/salah, interface router mati, tidak ada rute</td></tr>\n<tr><td>Ping pergi tapi tidak pulang</td><td>Rute pulang belum dibuat</td></tr>\n<tr><td>Antar-VLAN gagal</td><td>Port ke router bukan trunk, dot1q salah, gateway PC salah</td></tr>\n<tr><td>Web server tidak terbuka</td><td>Layanan HTTP mati, IP server salah</td></tr></table>\n<h4>Alat bantu</h4>\n<ul><li><span class=\"mono\">ipconfig</span> melihat IP, mask, gateway PC.</li><li><span class=\"mono\">ping</span> ke gateway, lalu ke tujuan.</li><li><span class=\"mono\">tracert</span> melihat di mana paket berhenti.</li><li><span class=\"mono\">show ip interface brief</span> dan <span class=\"mono\">show ip route</span> pada router.</li><li>Tab <b>Simulasi</b> menjelaskan di perangkat mana paket berhenti.</li></ul>\n<h4>Contoh kasus: ping gagal</h4>\n<ol><li><b>Gejala:</b> PC-01 tidak bisa ping server.</li><li><b>Lihat lampu link:</b> semua hijau, jadi fisik aman.</li><li><b>ipconfig:</b> IP PC 192.168.1.10, mask 255.255.255.0, gateway kosong. Server 192.168.2.10.</li><li><b>Analisis:</b> beda subnet (1 dan 2), butuh gateway tapi kosong.</li><li><b>Perbaikan:</b> isi gateway 192.168.1.1 (IP router di LAN itu).</li><li><b>Uji ulang:</b> ping gateway, lalu ping server. Berhasil.</li></ol>\n<h4>Dokumentasikan setiap masalah</h4>\n<p>Catat: <b>gejala → penyebab → perbaikan → hasil uji</b>. Catatan ini langsung dipakai di laporan proyek dan asesmen.</p>\n<div class=\"tip\"><b>Kebiasaan baik:</b> ubah satu hal, lalu uji. Kalau mengubah banyak hal sekaligus, kamu tidak tahu mana yang memperbaiki atau merusak.</div>",
  "istilah": [
   [
    "Troubleshooting",
    "Mencari dan memperbaiki masalah"
   ],
   [
    "Gejala",
    "Tanda yang terlihat, misalnya timeout"
   ],
   [
    "Root cause",
    "Akar masalah sebenarnya"
   ]
  ],
  "coba": [
   "a9"
  ],
  "kuis": [
   {
    "q": "Langkah pertama troubleshooting adalah memeriksa…",
    "o": [
     "Routing",
     "Layer fisik (kabel, lampu link)",
     "DNS",
     "Aplikasi"
    ],
    "a": 1,
    "p": "Mulai dari bawah: fisik dahulu."
   },
   {
    "q": "Ping ke gateway berhasil tetapi ke subnet lain gagal. Periksa…",
    "o": [
     "Kabel PC",
     "Rute di router",
     "Lampu link PC",
     "Warna kabel"
    ],
    "a": 1,
    "p": "Gateway terjangkau, jadi masalah ada pada routing di balik gateway."
   },
   {
    "q": "Cara terbaik memperbaiki banyak gejala…",
    "o": [
     "Ubah semuanya sekaligus",
     "Ubah satu hal lalu uji",
     "Reset semua",
     "Tebak"
    ],
    "a": 1,
    "p": "Satu perubahan per uji supaya sebabnya jelas."
   }
  ],
  "ringkas": [
   "Periksa dari bawah ke atas",
   "Ubah satu hal, lalu uji",
   "Gunakan ping, tracert, show",
   "Tab Simulasi menunjukkan titik berhenti"
  ]
 },
 {
  "id": "m14",
  "judul": "Merancang dan Mendokumentasikan Proyek Jaringan",
  "ikon": "📐",
  "tujuan": [
   "Menyusun rancangan jaringan: kebutuhan, perangkat, dan rencana IP",
   "Memberi nama perangkat dengan aturan yang konsisten",
   "Menjalankan alur kerja enam tahap",
   "Menyusun dokumentasi dan bukti pengujian"
  ],
  "isi": "<h4>Enam tahap proyek jaringan</h4>\n<p>Teknisi sungguhan tidak langsung mencolok kabel. Ia bekerja berurutan. Alur ini sama dengan tab <b>Alur kerja</b> di simulator dan dengan penilaian asesmen praktik.</p>\n<ol><li><b>Rancang:</b> tentukan tujuan, jumlah perangkat, rencana IP.</li><li><b>Pasang perangkat:</b> letakkan dan beri nama.</li><li><b>Pasang kabel:</b> pilih jenis yang benar, semua link hijau.</li><li><b>Konfigurasi:</b> IP, VLAN, routing, layanan.</li><li><b>Uji:</b> ping dari dekat ke jauh, catat hasilnya.</li><li><b>Dokumentasi dan perbaikan:</b> simpan rancangan, catat masalah dan solusinya.</li></ol>\n<h4>Tahap 1: Rancang</h4>\n<p>Jawab dulu pertanyaan ini: <b>Untuk apa jaringan ini? Siapa penggunanya? Berapa perangkatnya?</b> Contoh: \"Lab komputer 6 PC dan 1 server, semua harus bisa mengakses server.\"</p>\n<p><b>Rencana IP</b> ditulis dalam tabel sebelum konfigurasi:</p>\n<table class=\"t\"><tr><th>Perangkat</th><th>IP</th><th>Mask</th><th>Gateway</th></tr><tr><td>PC-01</td><td>192.168.10.11</td><td>255.255.255.0</td><td>192.168.10.1</td></tr><tr><td>PC-02</td><td>192.168.10.12</td><td>255.255.255.0</td><td>192.168.10.1</td></tr><tr><td>SRV-01</td><td>192.168.10.10</td><td>255.255.255.0</td><td>192.168.10.1</td></tr><tr><td>RTR-01 Gi0/0</td><td>192.168.10.1</td><td>255.255.255.0</td><td>-</td></tr></table>\n<p>Tips rencana IP: pilih satu blok per subnet, sisakan ruang untuk tambahan perangkat, beri IP kecil (.1) untuk gateway, dan catat agar tidak ada IP ganda.</p>\n<h4>Tahap 2: Penamaan perangkat</h4>\n<p>Gunakan aturan konsisten supaya mudah dibaca: <span class=\"mono\">JENIS-NOMOR</span> dengan huruf kapital dan tanda hubung.</p>\n<table class=\"t\"><tr><th>Jenis</th><th>Contoh</th></tr><tr><td>PC</td><td>PC-01, PC-02</td></tr><tr><td>Laptop</td><td>LPT-01</td></tr><tr><td>Server</td><td>SRV-01</td></tr><tr><td>Switch</td><td>SW-01</td></tr><tr><td>Router</td><td>RTR-01</td></tr><tr><td>Access Point</td><td>AP-01</td></tr><tr><td>Printer</td><td>PRN-01</td></tr></table>\n<h4>Tahap 3 dan 4: Kabel dan konfigurasi</h4>\n<p>Pilih kabel berdasarkan pasangan perangkat (Bab 3). Konfigurasi dari bawah ke atas: nyalakan interface, isi IP, lalu VLAN atau routing bila perlu. Tulis konfigurasi di CLI, lalu cek dengan <span class=\"mono\">show running-config</span>.</p>\n<h4>Tahap 5: Uji dan catat bukti</h4>\n<p>Uji dari dekat ke jauh: ping gateway, ping antar-PC satu subnet, ping ke subnet lain, lalu buka layanan. <b>Catat setiap ujian</b>: dari mana, ke mana, berhasil atau gagal. Uji juga hal yang <i>seharusnya gagal</i> (misalnya antar-VLAN tanpa router) sebagai bukti VLAN bekerja.</p>\n<h4>Tahap 6: Dokumentasi</h4>\n<p>Dokumentasi yang baik memuat: (1) tujuan jaringan, (2) gambar topologi, (3) daftar perangkat dan kabel, (4) tabel IP, (5) konfigurasi penting, (6) hasil uji, (7) masalah yang dialami dan cara memperbaikinya, (8) kesimpulan dan pelajaran. Di simulator: gunakan <b>Salin proyek</b> atau <b>Simpan proyek</b>, dan ekspor <b>Paket Packet Tracer</b> bila diminta.</p>\n<div class=\"tip\"><b>Kesalahan umum pada proyek:</b> mulai mengkabel tanpa rencana IP, nama perangkat tidak konsisten, lupa menyimpan bukti ujian, dan hanya mengerjakan skenario yang berhasil.</div>",
  "istilah": [
   [
    "Rencana IP",
    "Tabel alamat IP, mask, dan gateway sebelum konfigurasi"
   ],
   [
    "Dokumentasi",
    "Catatan lengkap rancangan, konfigurasi, dan hasil uji"
   ],
   [
    "Bukti pengujian",
    "Catatan hasil ping yang membuktikan jaringan bekerja"
   ],
   [
    "Konvensi penamaan",
    "Aturan pemberian nama perangkat"
   ]
  ],
  "coba": [
   "a10"
  ],
  "kuis": [
   {
    "q": "Urutan kerja yang benar…",
    "o": [
     "Konfigurasi, kabel, rancang, uji",
     "Rancang, pasang perangkat, kabel, konfigurasi, uji, dokumentasi",
     "Uji, rancang, kabel",
     "Kabel, uji, rancang"
    ],
    "a": 1,
    "p": "Rancang dahulu, dokumentasi di akhir."
   },
   {
    "q": "Rencana IP sebaiknya dibuat…",
    "o": [
     "Setelah selesai konfigurasi",
     "Sebelum konfigurasi",
     "Tidak perlu",
     "Saat ujian saja"
    ],
    "a": 1,
    "p": "Rencana IP mencegah IP ganda dan salah subnet."
   },
   {
    "q": "Nama perangkat yang konsisten contohnya…",
    "o": [
     "pc satu",
     "PC-01",
     "Komputer Budi",
     "pc1!!"
    ],
    "a": 1,
    "p": "Format JENIS-NOMOR mudah dibaca dan seragam."
   },
   {
    "q": "Mengapa menguji hal yang seharusnya gagal (antar-VLAN tanpa router)?",
    "o": [
     "Iseng",
     "Sebagai bukti VLAN memisahkan jaringan",
     "Agar link merah",
     "Tidak ada gunanya"
    ],
    "a": 1,
    "p": "Kegagalan yang diharapkan membuktikan pemisahan bekerja."
   }
  ],
  "ringkas": [
   "Enam tahap: rancang, perangkat, kabel, konfigurasi, uji, dokumentasi",
   "Buat rencana IP dan aturan nama dulu",
   "Catat bukti uji, termasuk kegagalan yang diharapkan",
   "Dokumentasi memuat tujuan, topologi, IP, konfigurasi, hasil uji, masalah, kesimpulan"
  ]
 },
 {
  "id": "m18",
  "judul": "Latihan Gabungan dan Evaluasi Akhir",
  "ikon": "🏁",
  "tujuan": [
   "Mengulang seluruh materi dari bab 1 sampai 17",
   "Mengukur kesiapan sebelum asesmen praktik"
  ],
  "isi": "<h4>Cara memakai latihan ini</h4>\n<p>Kerjakan semua soal tanpa melihat materi. Soal yang salah menunjukkan bab yang perlu diulang. Targetnya minimal <b>9 dari 12</b> benar sebelum mengikuti asesmen praktik.</p>\n<h4>Daftar periksa sebelum asesmen praktik</h4>\n<ul><li>Semua perangkat sudah diberi nama dengan aturan yang konsisten.</li><li>Jenis kabel sesuai pasangan perangkat dan <b>semua lampu link hijau</b>.</li><li>IP, mask, dan gateway benar, tidak ada IP ganda.</li><li>Interface router sudah <span class=\"mono\">no shutdown</span>.</li><li>VLAN, trunk, subinterface, atau rute (jika diminta) sudah dibuat di <b>semua</b> perangkat yang perlu.</li><li>Ping diuji dari dekat ke jauh, dan hasilnya tercatat.</li><li>Jawaban tertulis (rancangan, analisis, dokumentasi) sudah diisi.</li><li>Berkas laporan PDF dan JSON sudah disimpan.</li></ul>\n<h4>Peta pengulangan</h4>\n<table class=\"t\"><tr><th>Jika sering salah di…</th><th>Ulangi bab</th></tr><tr><td>Jenis kabel, T568</td><td>3</td></tr><tr><td>Hitungan IP dan subnet</td><td>5 dan 6</td></tr><tr><td>Perintah CLI</td><td>7</td></tr><tr><td>Ping, gateway, ARP</td><td>8</td></tr><tr><td>VLAN, trunk, antar-VLAN</td><td>9 dan 10</td></tr><tr><td>Routing statis dan RIP</td><td>11 dan 12</td></tr><tr><td>Layanan, port, keamanan</td><td>13, 14, dan 15</td></tr><tr><td>Mencari kerusakan</td><td>16</td></tr></table>",
  "istilah": [],
  "coba": [
   "a9",
   "a10"
  ],
  "kuis": [
   {
    "q": "PC ke switch memakai kabel…",
    "o": [
     "Crossover",
     "Straight-through",
     "Console",
     "Fiber wajib"
    ],
    "a": 1,
    "p": "Perangkat berbeda jenis memakai straight-through."
   },
   {
    "q": "192.168.1.77/26 berada di jaringan…",
    "o": [
     "192.168.1.0",
     "192.168.1.64",
     "192.168.1.128",
     "192.168.1.77"
    ],
    "a": 1,
    "p": "Block 64, kelipatan 64 ≤ 77 adalah 64."
   },
   {
    "q": "Jaringan yang terhubung langsung pada tabel routing berkode…",
    "o": [
     "S",
     "R",
     "C",
     "D"
    ],
    "a": 2,
    "p": "C = connected."
   },
   {
    "q": "PC beda VLAN bisa saling ping setelah…",
    "o": [
     "Ganti kabel",
     "Ditambah router dengan routing antar-VLAN",
     "Ganti mask saja",
     "Restart"
    ],
    "a": 1,
    "p": "Antar-VLAN membutuhkan router (misalnya router-on-a-stick)."
   },
   {
    "q": "Port switch yang membawa banyak VLAN…",
    "o": [
     "Access",
     "Trunk",
     "Console",
     "Loopback"
    ],
    "a": 1,
    "p": "Trunk dengan tag 802.1Q."
   },
   {
    "q": "Ping ke subnet lain gagal dan gateway PC kosong. Perbaikan…",
    "o": [
     "Ganti PC",
     "Isi gateway dengan IP router di LAN itu",
     "Matikan switch",
     "Ganti SSID"
    ],
    "a": 1,
    "p": "Tujuan di luar subnet butuh default gateway."
   },
   {
    "q": "Metrik RIP adalah…",
    "o": [
     "Bandwidth",
     "Hop count",
     "Delay",
     "Port"
    ],
    "a": 1,
    "p": "RIP memakai jumlah hop, maksimal 15."
   },
   {
    "q": "Port standar HTTP…",
    "o": [
     "21",
     "80",
     "443",
     "25"
    ],
    "a": 1,
    "p": "HTTP port 80."
   },
   {
    "q": "Switch bekerja pada layer OSI…",
    "o": [
     "1",
     "2",
     "3",
     "4"
    ],
    "a": 1,
    "p": "Layer 2 (Data link), memakai MAC."
   },
   {
    "q": "Langkah pertama troubleshooting…",
    "o": [
     "Cek routing",
     "Cek fisik: kabel dan lampu link",
     "Ganti IP",
     "Reset router"
    ],
    "a": 1,
    "p": "Periksa dari bawah: fisik dulu."
   },
   {
    "q": "Rute default ditulis dengan tujuan…",
    "o": [
     "0.0.0.0 mask 0.0.0.0",
     "255.255.255.255",
     "127.0.0.1",
     "10.0.0.0"
    ],
    "a": 0,
    "p": "0.0.0.0/0 untuk semua tujuan yang tidak dikenal."
   },
   {
    "q": "Urutan tahap proyek jaringan yang benar…",
    "o": [
     "Uji, kabel, rancang",
     "Rancang, perangkat, kabel, konfigurasi, uji, dokumentasi",
     "Konfigurasi, rancang, uji",
     "Dokumentasi dulu"
    ],
    "a": 1,
    "p": "Rancang di awal, dokumentasi di akhir."
   }
  ],
  "ringkas": [
   "Target minimal 9 dari 12 benar",
   "Gunakan peta pengulangan untuk bab yang lemah",
   "Periksa daftar periksa sebelum asesmen praktik"
  ]
 }
];
/* ================= REFERENSI TAMBAHAN ================= */
const GLOS_EXTRA=[['ACL','Access Control List, daftar aturan izin/blokir lalu lintas di router'],['Bandwidth','Kapasitas maksimum data yang bisa dikirim per detik'],['Gateway','Pintu keluar sebuah jaringan, biasanya router'],['Latency','Waktu tempuh data dari pengirim ke penerima'],['Throughput','Kecepatan data yang benar-benar tercapai'],['NIC','Network Interface Card, kartu jaringan'],['ISP','Internet Service Provider, penyedia layanan Internet'],['PDU','Protocol Data Unit, satuan data pada tiap layer'],['Frame','Satuan data pada Layer 2'],['Segmen','Satuan data pada Layer 4 (TCP)'],['Hostname','Nama sebuah perangkat di jaringan'],['Loopback','Alamat 127.0.0.1 untuk menguji komputer sendiri'],['CIDR','Penulisan IP dengan prefix, misalnya /24'],['SFP','Modul port untuk kabel fiber'],['Redundansi','Cadangan jalur atau perangkat agar jaringan tetap hidup'],['Backbone','Jalur utama berkecepatan tinggi yang menghubungkan banyak jaringan'],['Packet loss','Persentase paket yang hilang di jalan'],['Duplex','Mode kirim-terima: half (bergantian) atau full (bersamaan)']];
const REF_PORT=`<table class="t"><tr><th>Protokol</th><th>Port</th><th>Transport</th></tr><tr><td>HTTP</td><td>80</td><td>TCP</td></tr><tr><td>HTTPS</td><td>443</td><td>TCP</td></tr><tr><td>FTP</td><td>20, 21</td><td>TCP</td></tr><tr><td>SSH</td><td>22</td><td>TCP</td></tr><tr><td>Telnet</td><td>23</td><td>TCP</td></tr><tr><td>SMTP</td><td>25</td><td>TCP</td></tr><tr><td>DNS</td><td>53</td><td>UDP/TCP</td></tr><tr><td>DHCP</td><td>67, 68</td><td>UDP</td></tr><tr><td>TFTP</td><td>69</td><td>UDP</td></tr><tr><td>NTP</td><td>123</td><td>UDP</td></tr><tr><td>POP3</td><td>110</td><td>TCP</td></tr><tr><td>IMAP</td><td>143</td><td>TCP</td></tr><tr><td>SNMP</td><td>161</td><td>UDP</td></tr><tr><td>RDP</td><td>3389</td><td>TCP</td></tr></table>`;
const REF_SUBNET=`<table class="t"><tr><th>Prefix</th><th>Mask</th><th>Block</th><th>Host</th></tr><tr><td>/8</td><td>255.0.0.0</td><td>-</td><td>16.777.214</td></tr><tr><td>/16</td><td>255.255.0.0</td><td>-</td><td>65.534</td></tr><tr><td>/24</td><td>255.255.255.0</td><td>256</td><td>254</td></tr><tr><td>/25</td><td>255.255.255.128</td><td>128</td><td>126</td></tr><tr><td>/26</td><td>255.255.255.192</td><td>64</td><td>62</td></tr><tr><td>/27</td><td>255.255.255.224</td><td>32</td><td>30</td></tr><tr><td>/28</td><td>255.255.255.240</td><td>16</td><td>14</td></tr><tr><td>/29</td><td>255.255.255.248</td><td>8</td><td>6</td></tr><tr><td>/30</td><td>255.255.255.252</td><td>4</td><td>2</td></tr></table><p class="small muted">Nilai oktet mask: 128, 192, 224, 240, 248, 252, 254, 255. Bit bernilai 128 64 32 16 8 4 2 1.</p><p class="small"><b>IP privat:</b> 10.0.0.0/8, 172.16.0.0 sampai 172.31.255.255 (/12), 192.168.0.0/16.</p>`;
const REF_CLI=`<table class="t"><tr><th>Tujuan</th><th>Perintah</th></tr>
<tr><th colspan="2">Navigasi</th></tr>
<tr><td>Mode privileged</td><td class="mono">enable</td></tr><tr><td>Mode konfigurasi</td><td class="mono">configure terminal</td></tr><tr><td>Naik satu tingkat / ke mode #</td><td class="mono">exit / end</td></tr>
<tr><th colspan="2">Dasar</th></tr>
<tr><td>Ganti nama</td><td class="mono">hostname NAMA</td></tr><tr><td>Pilih interface</td><td class="mono">interface gi0/0</td></tr><tr><td>Beri IP</td><td class="mono">ip address IP MASK</td></tr><tr><td>Nyalakan / matikan</td><td class="mono">no shutdown / shutdown</td></tr><tr><td>Beri keterangan</td><td class="mono">description TEKS</td></tr>
<tr><th colspan="2">Switch: VLAN dan trunk</th></tr>
<tr><td>Buat VLAN</td><td class="mono">vlan 10 → name GURU</td></tr><tr><td>Port access</td><td class="mono">switchport mode access<br>switchport access vlan 10</td></tr><tr><td>Port trunk</td><td class="mono">switchport mode trunk<br>switchport trunk native vlan 99<br>switchport trunk allowed vlan 10,20,99</td></tr><tr><td>IP manajemen switch</td><td class="mono">interface vlan 1<br>ip address IP MASK<br>no shutdown</td></tr>
<tr><th colspan="2">Router: antar-VLAN</th></tr>
<tr><td>Subinterface</td><td class="mono">interface gi0/0.10<br>encapsulation dot1q 10<br>ip address IP MASK</td></tr>
<tr><th colspan="2">Routing</th></tr>
<tr><td>Rute statis</td><td class="mono">ip route NET MASK NEXTHOP</td></tr><tr><td>Rute default</td><td class="mono">ip route 0.0.0.0 0.0.0.0 NEXTHOP</td></tr><tr><td>RIP</td><td class="mono">router rip<br>version 2<br>no auto-summary<br>network NET<br>passive-interface gi0/0</td></tr>
<tr><th colspan="2">Verifikasi</th></tr>
<tr><td>Status interface</td><td class="mono">show ip interface brief</td></tr><tr><td>Konfigurasi aktif</td><td class="mono">show running-config</td></tr><tr><td>Tabel routing</td><td class="mono">show ip route</td></tr><tr><td>Protokol routing</td><td class="mono">show ip protocols</td></tr><tr><td>VLAN</td><td class="mono">show vlan brief</td></tr><tr><td>Trunk</td><td class="mono">show interfaces trunk</td></tr><tr><td>Uji koneksi</td><td class="mono">ping IP</td></tr>
<tr><th colspan="2">Menyimpan (perangkat sungguhan)</th></tr>
<tr><td>Simpan konfigurasi</td><td class="mono">copy running-config startup-config</td></tr></table>`;
const REF_CMD=`<table class="t"><tr><th>Perintah</th><th>Fungsi</th></tr><tr><td class="mono">ipconfig</td><td>IP, mask, gateway</td></tr><tr><td class="mono">ipconfig /all</td><td>Detail lengkap dan MAC</td></tr><tr><td class="mono">ping IP</td><td>Uji jangkauan</td></tr><tr><td class="mono">tracert IP</td><td>Jalur yang dilewati</td></tr><tr><td class="mono">arp -a</td><td>Tabel ARP</td></tr><tr><td class="mono">hostname</td><td>Nama komputer</td></tr><tr><td class="mono">cls</td><td>Bersihkan layar</td></tr></table><p class="small muted">Di komputer sungguhan juga ada <span class="mono">nslookup</span> dan <span class="mono">netstat</span>, tetapi belum tersedia di simulator.</p>`;
const REF_RUMUS=`<table class="t"><tr><th>Hal</th><th>Aturan</th></tr>
<tr><td>Kabel</td><td>Beda jenis → straight. Sejenis → crossover. Console → rollover</td></tr>
<tr><td>Straight</td><td>T568B – T568B</td></tr><tr><td>Crossover</td><td>T568B – T568A</td></tr>
<tr><td>Panjang UTP maks.</td><td>100 meter</td></tr>
<tr><td>Jumlah host</td><td>2^bit host − 2</td></tr><tr><td>Jumlah subnet</td><td>2^bit pinjaman</td></tr><tr><td>Block size</td><td>256 − nilai oktet mask</td></tr><tr><td>Broadcast</td><td>Network + block size − 1</td></tr>
<tr><td>Satu subnet?</td><td>Bagian jaringan sama (pada /24: tiga oktet pertama)</td></tr>
<tr><td>Beda subnet</td><td>Butuh router dan default gateway</td></tr>
<tr><td>VLAN</td><td>Nomor 1–4094. Beda VLAN butuh router. Trunk membawa banyak VLAN</td></tr>
<tr><td>Native VLAN</td><td>Harus sama di kedua ujung trunk</td></tr>
<tr><td>Interface router</td><td>Mati secara default, nyalakan dengan no shutdown</td></tr>
<tr><td>RIP</td><td>Hop maks. 15, distance 120, gunakan versi 2</td></tr>
<tr><td>Rute statis</td><td>Distance 1, buat di kedua arah</td></tr>
<tr><td>Kode tabel routing</td><td>C terhubung, S statis, R RIP, S* default</td></tr>
<tr><td>Troubleshooting</td><td>Dari bawah: fisik → interface → IP → gateway → routing → layanan</td></tr></table>`;
const REF_SINGK=`<table class="t"><tr><th>Singkatan</th><th>Kepanjangan</th></tr><tr><td>LAN / MAN / WAN</td><td>Local / Metropolitan / Wide Area Network</td></tr><tr><td>IP</td><td>Internet Protocol</td></tr><tr><td>MAC</td><td>Media Access Control</td></tr><tr><td>ARP</td><td>Address Resolution Protocol</td></tr><tr><td>ICMP</td><td>Internet Control Message Protocol</td></tr><tr><td>TCP / UDP</td><td>Transmission Control Protocol / User Datagram Protocol</td></tr><tr><td>HTTP(S)</td><td>HyperText Transfer Protocol (Secure)</td></tr><tr><td>DNS</td><td>Domain Name System</td></tr><tr><td>DHCP</td><td>Dynamic Host Configuration Protocol</td></tr><tr><td>NAT</td><td>Network Address Translation</td></tr><tr><td>VLAN</td><td>Virtual Local Area Network</td></tr><tr><td>VLSM</td><td>Variable Length Subnet Mask</td></tr><tr><td>RIP</td><td>Routing Information Protocol</td></tr><tr><td>SSID</td><td>Service Set Identifier</td></tr><tr><td>WPA</td><td>Wi-Fi Protected Access</td></tr><tr><td>UTP / STP (kabel)</td><td>Unshielded / Shielded Twisted Pair</td></tr><tr><td>RJ45</td><td>Registered Jack 45</td></tr><tr><td>SFP</td><td>Small Form-factor Pluggable</td></tr><tr><td>TTL</td><td>Time To Live</td></tr><tr><td>CLI</td><td>Command Line Interface</td></tr><tr><td>IOS</td><td>Internetwork Operating System (Cisco)</td></tr><tr><td>SSH</td><td>Secure Shell</td></tr><tr><td>VPN</td><td>Virtual Private Network</td></tr><tr><td>SVI</td><td>Switch Virtual Interface</td></tr><tr><td>OSI</td><td>Open Systems Interconnection</td></tr><tr><td>TJKT</td><td>Teknik Jaringan Komputer dan Telekomunikasi</td></tr><tr><td>K3</td><td>Keselamatan dan Kesehatan Kerja</td></tr></table>`;
const REF_LINK=`<p class="small muted">Sumber tambahan untuk belajar mandiri. Memerlukan Internet, dan sebagian besar berbahasa Inggris. Alamatnya diperoleh dari hasil pencarian web; isi setiap halaman belum dibaca satu per satu, jadi bacalah dengan kritis dan bandingkan dengan modul dari gurumu.</p>
<ul class="small" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px">
<li><b>Cisco Networking Academy (NetAcad)</b>: kursus jaringan gratis dan akses Packet Tracer. <a href="https://www.netacad.com" target="_blank" rel="noopener noreferrer">netacad.com</a></li>
<li><b>Cisco: Tentang Networking Academy</b>: <a href="https://www.cisco.com/site/us/en/learn/training-certifications/training/netacad/index.html" target="_blank" rel="noopener noreferrer">halaman Cisco NetAcad</a></li>
<li><b>Cloudflare Learning Center: Apa itu LAN?</b> <a href="https://www.cloudflare.com/learning/network-layer/what-is-a-lan" target="_blank" rel="noopener noreferrer">cloudflare.com/learning/network-layer/what-is-a-lan</a></li>
<li><b>Cloudflare Learning Center: LAN vs WAN</b> <a href="https://www.cloudflare.com/learning/network-layer/what-is-a-wan" target="_blank" rel="noopener noreferrer">cloudflare.com/learning/network-layer/what-is-a-wan</a></li>
<li><b>RFC 1918</b>: dokumen resmi tentang alamat IP privat. <a href="https://www.rfc-editor.org/rfc/rfc1918" target="_blank" rel="noopener noreferrer">rfc-editor.org/rfc/rfc1918</a></li>
<li><b>Wireshark</b>: aplikasi gratis untuk melihat paket di jaringan sungguhan (untuk belajar lanjut). <a href="https://www.wireshark.org" target="_blank" rel="noopener noreferrer">wireshark.org</a></li></ul>`;
const REF_ASES=`<p class="small">Sebelum mengikuti asesmen praktik, pastikan kamu bisa:</p><ul class="small" style="margin:0;padding-left:18px"><li>Memilih kabel yang benar dan menghijaukan semua link.</li><li>Mengisi IP, mask, gateway tanpa duplikasi.</li><li>Menyalakan interface router dan membuat VLAN atau rute bila diminta.</li><li>Menguji dengan ping dan mencatat hasilnya.</li><li>Menjelaskan rancangan dan masalah yang kamu temui dengan kalimat sendiri.</li></ul><p class="small muted">Detail aturan asesmen ada di layar Asesmen dan dari gurumu.</p>`;
function glosEntries(){
  const m=new Map();
  MAT.forEach(b=>b.istilah.forEach(t=>{const k=t[0].toLowerCase();if(!m.has(k))m.set(k,t)}));
  GLOS_EXTRA.forEach(t=>{const k=t[0].toLowerCase();if(!m.has(k))m.set(k,t)});
  return [...m.values()].sort((a,b)=>a[0].localeCompare(b[0],'id',{sensitivity:'base'}));
}
function glosHTML(){
  const e=glosEntries();
  return '<div class="fld"><label for="gl-q">Cari istilah</label><input type="search" id="gl-q" data-in="gloss" placeholder="Ketik istilah, mis. subnet" autocomplete="off"></div><p class="small muted" id="gl-n">'+e.length+' istilah</p><table class="t" id="gl-t">'+e.map(t=>'<tr data-g="'+esc((t[0]+' '+t[1]).toLowerCase())+'"><th>'+esc(t[0])+'</th><td>'+esc(t[1])+'</td></tr>').join('')+'</table>';
}
PCH.gloss=el=>{const q=el.value.trim().toLowerCase();let n=0;$$('#gl-t tr').forEach(r=>{const ok=!q||r.dataset.g.includes(q);r.hidden=!ok;if(ok)n++});const c=$('#gl-n');if(c)c.textContent=n+' istilah'};
function refSections(){return[
 ['gl','Glosarium (A–Z)',glosHTML()],
 ['rsub','Tabel subnet dan IP privat',REF_SUBNET],
 ['rport','Tabel nomor port',REF_PORT],
 ['rcli','Perintah CLI lengkap',REF_CLI],
 ['rcmd','Perintah Command Prompt',REF_CMD],
 ['rrumus','Rumus dan aturan cepat',REF_RUMUS],
 ['rsing','Daftar singkatan',REF_SINGK],
 ['rase','Persiapan asesmen praktik',REF_ASES],
 ['rlink','Sumber belajar lanjutan',REF_LINK]]}
