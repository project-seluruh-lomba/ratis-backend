# PRD Ratis: Role Pelanggan

Tim Ratis | Techcomfest 2027, Web Application Competition | Sub-Tema 2 (SDG 8)

## 1. Ringkasan

Pelanggan adalah pengguna Ratis yang menelusuri toko UMKM, memilih produk, memesan, dan mengikuti status pesanannya. Pelanggan **tidak** mengelola toko, produk, stok, keuangan, atau staf, dan tidak perlu diverifikasi admin. Pembayaran dilakukan di luar sistem langsung dengan toko; Ratis hanya mencatat data pesanan dan statusnya.

PRD ini menetapkan kebutuhan role pelanggan dari registrasi sampai pesanan selesai atau dibatalkan, termasuk spesifikasi halaman UI. Kelola toko tetap wewenang pemilik UMKM, verifikasi platform tetap wewenang admin, dan operasional pesanan tetap wewenang pemilik/staf. PRD ini adalah dokumen spesifikasi; rincian implementasi UI dan flowchart role pelanggan dapat dibuat sebagai dokumen terpisah.

### 1.1 Latar belakang

Banyak UMKM masih menerima pesanan lewat chat, dan pelanggan kesulitan membandingkan produk, memantau status pesanan, dan mengetahui riwayat pembeliannya. Ratis memberi setiap UMKM etalase online, sementara pelanggan mendapat satu pengalaman belanja yang konsisten di seluruh toko: cari produk, pesan, bayar langsung ke toko, dan pantau pesanan dari satu tempat. Karena pembayaran terjadi di luar sistem, kejujuran data penting: pelanggan harus melihat total yang benar, stok yang akurat, dan status pesanan yang sesuai kenyataan.

### 1.2 Posisi pelanggan di ekosistem Ratis

| Role | Hubungan dengan pelanggan |
| --- | --- |
| Admin | Menjaga platform; hanya melihat nama pelanggan pada monitoring pesanan, tidak mengubah pesanan pelanggan. Pelanggan tidak berhubungan langsung dengan admin. |
| Pemilik UMKM | Menerima pesanan pelanggan, memprosesnya, melihat kontak pelanggan hanya untuk pesanan di tokonya, dan menghubungi pelanggan bila perlu. |
| Staf/kasir | Memproses pesanan pelanggan, dapat membatalkan dengan alasan, melihat kontak pelanggan hanya untuk pesanan tokonya. |
| Pelanggan | Mendaftar sendiri, menelusuri toko `aktif`, memesan produk, membatalkan pesanan sendiri selagi `pending`, dan melihat riwayat pesanannya sendiri. |

Satu akun pelanggan hanya melihat dan mengelola datanya sendiri. Akun pelanggan tidak dapat dibuat melalui panel admin, panel pemilik, atau panel staf; akun tersebut lahir dari registrasi publik pelanggan.

### 1.3 Kondisi implementasi saat ini (catatan sementara)

Bagian ini mencatat kenyataan kode agar PRD tidak menganggap backend sudah penuh. Bagian ini bersifat sementara: perbarui atau hapus setelah tahap B1 sampai B6 (bagian 15.1) selesai. Halaman UI pelanggan dispesifikasikan di bawah sebagai target; backend perlu ditambah sesuai bagian 11.

- **Frontend pelanggan sudah tersedia** (storefront `/`, `/masuk`, `/daftar`, toko, produk, keranjang, checkout, konfirmasi, profil, dan chat `/pelanggan/chat`), tetapi belum semuanya tersambung ke backend pelanggan yang lengkap.
- Backend sudah menyediakan storefront publik `GET /public/shops`, `GET /public/shops/:slug`, `GET /public/categories`, dan `POST /orders` untuk role `CUSTOMER`.
- **Login pelanggan sudah didukung:** `POST /auth/login` saat ini sudah mengizinkan role `CUSTOMER`; respons login belum mengembalikan `phone` (dipakai sesi frontend) sehingga perlu dilengkapi.
- **Registrasi pelanggan belum ada:** satu-satunya endpoint registrasi publik saat ini adalah `POST /auth/register-owner`. Target PRD menambah `POST /auth/register-customer`.
- **`CreateOrderDto` sudah mendeklarasikan `fulfillment`, `address`, `note`, dan `paymentMethod`** (tanpa `paymentStatus`). Sisa pekerjaan: validasi `address` wajib saat `antar`, whitelist `paymentMethod`, service tidak lagi membaca `paymentStatus` dari request (selalu `belum`), dan respons pembuatan pesanan dilengkapi agar sesuai halaman konfirmasi. Kolom tujuan sudah ada di model `orders` (`fulfillment`, `address`, `note`, `paymentMethod`, `paymentStatus`).
- **Daftar dan detail pesanan pelanggan, pembatalan pelanggan, dan notifikasi pelanggan belum diekspos:** transisi `pending -> dibatalkan` oleh pelanggan diizinkan aturan bisnis dan PRD staf, tetapi endpoint khusus pelanggan belum ada. Target PRD di bagian 11.
- **Cakupan order publik saat ini bersifat "toko harus `aktif`", produk `isActive`, stok diperiksa dalam transaksi**, sejalan dengan PRD pemilik dan staf.

## 2. Tujuan dan metrik keberhasilan

Setiap tujuan pelanggan punya ukuran yang dapat dicek saat pengujian dan saat juri mencoba aplikasi.

| Tujuan | Metrik | Target | Cara mengukur |
| --- | --- | --- | --- |
| Onboarding cepat | Waktu dari membuka halaman registrasi sampai pesanan pertama dibuat | Kurang dari 3 menit | Uji manual dengan akun baru |
| Menemukan produk | Waktu mencari toko lalu menemukan dan membuka detail produk di halaman toko | Kurang dari 30 detik | Uji manual dengan data seeding |
| Pesanan tidak gagal diam-diam | Kecocokan total, item, dan stok sebelum/sesudah checkout | 100% | Bandingkan dengan query database |
| Stok akurat | Stok tidak pernah negatif; pembatalan mengembalikan stok tepat satu kali | 100% | Uji alur pesanan + pembatalan |
| Status pesanan jelas | Waktu pelanggan memahami status pesanannya | Kurang dari 10 detik di halaman detail | Uji manual |
| Data terisolasi | Pelanggan membuka data pesanan pelanggan lain dengan mengubah ID di URL atau token lain | 0 kejadian | Uji endpoint dengan dua akun pelanggan |
| Notifikasi cepat | Waktu notifikasi perubahan status muncul saat aplikasi terbuka | Kurang dari 30 detik | Uji manual |
| Nyaman di ponsel | Semua aksi Must dapat dilakukan pada layar 390 px | Lulus | Uji manual browser mobile |
| Kecepatan | Waktu muat halaman toko dan riwayat pesanan saat backend aktif | Kurang dari 3 detik | Tab Network di browser |
| Pembayaran online aman (rencana v3) | Kecocokan status pembayaran Midtrans dengan `paymentStatus` pesanan dan nominal | 100% | Uji sandbox Midtrans + kirim webhook duplikat |
| Chat aman (rencana v3) | Pesan berisi kontak pribadi, kata kasar, atau lampiran gambar/video | 100% diblokir | Uji kirim pola nomor, kata kasar, dan field lampiran |

## 3. Pengguna dan hak akses

### 3.1 Persona

**Nama:** Budi Santoso. **Latar:** pembeli ritel biasa, sering belanja kecil di UMKM sekitar rumah, terbiasa berbelanja lewat chat dan media sosial, ingin tahu barang apa yang tersedia sebelum datang ke toko. **Perangkat:** ponsel sebagai perangkat utama, sesekali laptop. **Kebutuhan:** cari produk dengan cepat, tahu harga dan stok, pesan tanpa ribet, tahu ke mana harus mengantar atau mengambil barang, bayar langsung ke toko tanpa pusing sistem pembayaran, dan lihat status pesanan. **Frustrasi yang dihindari:** form panjang, harga tidak jelas, stok tidak akurat, pesanan hilang tanpa kabar, dan harus menghubungi penjual untuk tahu status.

Akun pelanggan dibuat melalui registrasi publik. Menelusuri toko, mencari produk, dan melihat kategori tidak butuh login; login wajib untuk membuat pesanan, membatalkan pesanan, melihat riwayat pesanan, dan menerima notifikasi.

### 3.2 Skenario penggunaan

1. **Menelusuri tanpa akun:** Budi membuka storefront, mencari "kopi", melihat toko aktif, dan membuka halaman toko tanpa login.
2. **Mendaftar:** Budi membuat akun pelanggan dengan nama, email, nomor HP, dan password, lalu langsung masuk.
3. **Berbelanja:** Budi menambah produk ke keranjang, mengatur jumlah, meninjau keranjang per toko, lalu checkout dengan tujuan (ambil di tempat atau kirim ke alamat), catatan, dan metode pembayaran yang disepakati dengan toko.
4. **Membayar di luar sistem:** Budi membayar tunai atau transfer langsung ke toko sesuai kesepakatan; Ratis tidak memproses pembayaran.
5. **Melacak pesanan:** Budi melihat status `pending`, `diproses`, `selesai`, atau `dibatalkan`, daftar item, total, dan riwayat perubahan status.
6. **Membatalkan:** Selagi pesanan `pending`, Budi membatalkan pesanan; stok kembali otomatis dan toko menerima notifikasi.
7. **Notifikasi:** Budi menerima notifikasi dalam aplikasi saat pesanannya diproses, selesai, atau dibatalkan.
8. **Riwayat:** Budi membuka riwayat pesanan untuk melihat pesanan lama dan memesan ulang produk yang masih tersedia (Could).

### 3.3 Matriks hak akses

| Aksi | Pelanggan | Pemilik UMKM | Staf/kasir | Admin |
| --- | --- | --- | --- | --- |
| Menelusuri toko dan produk `aktif` | Ya (tanpa login) | Ya | Ya | Hanya baca |
| Registrasi akun | Ya (publik) | Registrasi pemilik terpisah | Tidak (dibuat pemilik) | Tidak |
| Login dan logout | Ya | Ya | Ya | Ya |
| Membuat pesanan | Ya (lewat checkout storefront) | Hanya lewat kasir pemilik (PRD pemilik) | Tidak | Tidak |
| Melihat pesanannya sendiri | Ya | Hanya pesanan tokonya | Hanya pesanan tokonya | Hanya baca, nama pelanggan |
| Melihat pesanan orang lain | Tidak | Hanya pesanan tokonya | Hanya pesanan tokonya | Hanya baca monitoring |
| Membatalkan pesanan sendiri | Ya, hanya selagi `pending` | Ya, untuk pesanan tokonya | Ya, untuk pesanan tokonya | Tidak |
| Mengubah status pesanan | Tidak | Ya | Ya | Tidak |
| Melihat kontak pemilik/toko yang tampil | Data publik toko | Miliknya | Ya | Hanya baca |
| Mengubah produk, stok, keuangan, atau toko | Tidak | Miliknya | Sebagian (stok) | Tidak |
| Mengelola notifikasi sendiri | Ya | Ya | Ya | Tidak |
| Mengubah profil sendiri | Ya | Ya | Ya | Ya |

## 4. Ruang lingkup, asumsi, dan dependensi

### 4.1 Termasuk dalam lingkup

- Registrasi pelanggan publik dan login/logout pelanggan dengan sesi berbasis JWT.
- Storefront publik: daftar toko `aktif`, pencarian toko, kategori, pagination; halaman toko dengan pencarian produk di dalam toko; detail produk.
- Keranjang belanja: tambah, ubah jumlah, hapus, peringatan stok; pengelompokan per toko; satu pesanan per toko.
- Checkout: tujuan pesanan, alamat, catatan, metode pembayaran di luar sistem, konfirmasi, pembuatan pesanan `pending`.
- Riwayat pesanan pelanggan, detail pesanan, riwayat status, filter, pencarian kode.
- Pembatalan pesanan pelanggan selagi `pending`, dengan konfirmasi dan pengembalian stok otomatis.
- Notifikasi dalam aplikasi untuk pelanggan tentang perubahan status pesanannya.
- Profil pelanggan: melihat dan mengubah nama serta nomor HP; mengganti kata sandi (Could); alamat tersimpan (Could).
- Halaman UI role pelanggan sesuai bagian 9, termasuk state loading/kosong/error, toast, dialog konfirmasi, format Rupiah, waktu WIB, dan responsif mobile-first.
- Pembayaran online opsional melalui Midtrans (rencana v3, P16 di bagian 6). Pembayaran manual (tunai/transfer langsung ke toko) tetap menjadi default dan tetap tersedia.
- Chat pelanggan–pemilik berbasis teks dengan moderasi privasi (rencana v3, P17 di bagian 6). UI pelanggan dan endpoint chat dasar sudah ada; moderasi kontak pribadi, kata kasar, dan larangan lampiran belum ada.

### 4.2 Di luar lingkup

- Untuk v2, pembayaran tetap manual (tunai atau transfer langsung ke toko). Pembayaran online via Midtrans direncanakan pada v3 (P16 di bagian 6); escrow, penarikan dana, pengembalian dana otomatis, verifikasi pembayaran manual oleh platform, dan komisi platform tetap di luar lingkup.
- Pembatalan pesanan setelah `diproses`, pesanan `selesai`, atau `dibatalkan`; tidak ada pengembalian dana.
- Mengubah item, harga, atau total pesanan setelah pesanan dibuat.
- Pembuatan pesanan manual dari panel toko (hanya kasir pemilik, mengikuti PRD pemilik); staf tidak membuat pesanan. Pesanan pelanggan hanya dibuat melalui storefront dan checkout.
- Pengiriman otomatis, integrasi kurir, pelacakan pengiriman real-time, pajak, dan promo/voucher.
- Ulasan, rating, komentar, wishlist/favorit, dan program loyalitas. Chat pelanggan–pemilik sudah ada di produk dan dijadwalkan mendapat moderasi privasi pada v3 (P17 di bagian 6).
- Notifikasi email atau WhatsApp otomatis; notifikasi hanya di dalam aplikasi.
- Menyatukan keranjang dari banyak toko menjadi satu pesanan; satu pesanan hanya untuk satu toko.
- Registrasi pelanggan oleh admin, pemilik, atau staf; akun role lain mengikuti PRD masing-masing.
- Aplikasi mobile native; aplikasi web responsif cukup.

### 4.3 Asumsi

- Modul autentikasi dan RBAC sudah tersedia; diperlukan penyesuaian agar role `CUSTOMER` dapat login dan registrasi pelanggan ditambahkan.
- Storefront publik, kategori, dan pembuatan pesanan sudah tersedia atau dikerjakan paralel; target PRD melengkapi field checkout dan endpoint pesanan pelanggan.
- Satu pesanan ditujukan ke satu toko berstatus `aktif`; hanya produk `isActive` dengan stok mencukupi yang dapat dipesan.
- Pembayaran dilakukan di luar sistem, misalnya tunai atau transfer langsung. Sistem hanya mencatat `paymentMethod` dan `paymentStatus`, tidak memproses pembayaran.
- Stok dikelola di satu lokasi per toko; stok dikurangi saat pesanan dibuat, dikembalikan tepat satu kali saat dibatalkan.
- Kategori produk bersifat global dan dikelola admin; toko `pending`, `ditolak`, atau `nonaktif` tidak menerima pesanan.
- Semua nominal bilangan bulat rupiah tanpa desimal; semua waktu disimpan UTC dan ditampilkan WIB; semua teks berbahasa Indonesia.
- Keranjang disimpan di perangkat pelanggan (mis. `localStorage`); tidak ada keranjang server-side pada versi ini.
- Jumlah data demo kecil, sehingga pagination sederhana sudah cukup.
- Pelanggan memakai browser modern di ponsel, tablet, atau desktop; pengguna dapat berbelanja tanpa login sampai checkout.
- Token JWT berlaku 8 jam, login dibatasi 10 percobaan per menit per alamat IP, dan status akun diperiksa pada setiap permintaan. Nilai ini mengikuti kode saat ini dan harus sama di semua PRD role (PRD Admin awalnya mengusulkan 1 jam dan 5 percobaan per menit; samakan dengan nilai di kode).
- Angka konfigurasi seperti ukuran halaman, batas jumlah item per pesanan (99 per produk sesuai backend), dan panjang catatan adalah usulan awal yang boleh disesuaikan tim.

### 4.4 Dependensi

| Dependensi | Dibutuhkan untuk | Catatan |
| --- | --- | --- |
| Modul autentikasi dan RBAC | Registrasi, login, proteksi rute, isolasi data pelanggan | Harus mengizinkan role `CUSTOMER` login; `customerId` selalu dari token |
| Storefront publik | Jelajah toko, kategori, produk | `GET /public/*` sudah ada; hanya toko `aktif` |
| Modul pesanan | Checkout, status, riwayat, pembatalan | `POST /orders` sudah ada; perlu DTO checkout lengkap dan endpoint pesanan pelanggan |
| Modul stok | Validasi stok saat checkout, pengembalian saat pembatalan | Transaksi database; stok tidak boleh negatif |
| Modul kategori | Filter kategori dan pengelompokan produk | Dikelola admin |
| Modul notifikasi internal | Notifikasi pelanggan | Hanya di dalam aplikasi; perlu dukungan notifikasi ke pelanggan |
| Modul verifikasi admin | Toko hanya tampil dan menerima pesanan saat `aktif` | Toko `nonaktif` menghentikan pesanan baru |
| Penyimpanan berkas | Foto produk dan foto toko pada storefront | Opsional; placeholder jika kosong |
| Database dan seeding | Semua halaman dan data demo | Data harus mencakup akun pelanggan, toko aktif, produk, pesanan di semua status |

## 5. Daftar fitur dan prioritas

Prioritas memakai skema MoSCoW: Must (wajib ada untuk lomba), Should (sangat diinginkan), Could (dikerjakan jika waktu tersisa).

| ID | Fitur | User story | Halaman | Prioritas |
| --- | --- | --- | --- | --- |
| P1 | Registrasi pelanggan | Sebagai calon pelanggan, saya membuat akun agar bisa memesan dan melacak pesanan | Registrasi pelanggan | Must |
| P2 | Login dan logout | Sebagai pelanggan, saya masuk dan keluar agar data pesanan saya aman | Login pelanggan | Must |
| P3 | Jelajah toko | Sebagai pelanggan, saya melihat daftar toko aktif, mencari, dan memfilter kategori agar menemukan penjual | Beranda / storefront | Must |
| P4 | Halaman toko | Sebagai pelanggan, saya melihat profil toko dan katalog produk aktif agar tahu apa yang dijual | Detail toko | Must |
| P5 | Detail produk | Sebagai pelanggan, saya melihat harga, stok, kategori, dan deskripsi produk agar bisa memutuskan membeli | Detail produk | Must |
| P6 | Keranjang | Sebagai pelanggan, saya menambah, mengubah jumlah, dan menghapus produk sebelum checkout | Keranjang | Must |
| P7 | Checkout | Sebagai pelanggan, saya membuat pesanan per toko dengan tujuan, catatan, dan metode pembayaran di luar sistem | Checkout | Must |
| P8 | Riwayat dan detail pesanan | Sebagai pelanggan, saya melihat pesanan saya, item, total, status, dan riwayat perubahan | Pesanan saya / Detail pesanan | Must |
| P9 | Pembatalan pesanan pelanggan | Sebagai pelanggan, saya membatalkan pesanan saya selagi `pending`, lalu stok dikembalikan | Detail pesanan | Should |
| P10 | Notifikasi pesanan | Sebagai pelanggan, saya diberi tahu saat pesanan diproses, selesai, atau dibatalkan | Notifikasi | Should |
| P11 | Profil pelanggan | Sebagai pelanggan, saya melihat dan mengubah data akun saya | Profil saya | Should |
| P12 | Ganti kata sandi | Sebagai pelanggan, saya mengganti password sendiri agar akun aman | Profil saya | Could |
| P13 | Alamat tersimpan | Sebagai pelanggan, saya menyimpan alamat agar checkout lebih cepat | Profil saya / Checkout | Could |
| P14 | Pesan ulang | Sebagai pelanggan, saya memesan ulang produk dari pesanan lama bila masih tersedia | Detail pesanan | Could |
| P15 | Cari produk lintas toko | Sebagai pelanggan, saya mencari produk dari semua toko aktif tanpa membuka toko satu per satu | Beranda / storefront | Could |
| P16 | Pembayaran online Midtrans (rencana v3) | Sebagai pelanggan, saya bisa membayar pesanan secara online agar tidak perlu transfer manual | Checkout / Status pembayaran | Could (menunggu setup Midtrans) |
| P17 | Chat pelanggan–pemilik dengan moderasi (rencana v3) | Sebagai pelanggan, saya bisa chat teks dengan pemilik tanpa membagikan kontak pribadi atau konten terlarang | Chat pelanggan / Chat pemilik | Should |

## 6. Spesifikasi fungsional per fitur

### P1 Registrasi pelanggan

- **Deskripsi:** pendaftaran publik yang membuat akun pelanggan baru ber-role `CUSTOMER`, tanpa membuat toko dan tanpa verifikasi admin.
- **Input:** nama (wajib, 2 sampai 100 karakter), email (wajib, format valid, unik, disimpan huruf kecil), nomor HP (wajib, 8 sampai 20 karakter, boleh diawali `+62`), password (wajib, 8 sampai 72 karakter), dan konfirmasi password (wajib, sama dengan password).
- **Alur sukses:** sistem memvalidasi input, memastikan email belum dipakai akun mana pun, membuat hash password bcrypt, menyimpan akun role `CUSTOMER` dengan `isActive = true`, lalu menerbitkan token JWT. Setelah berhasil, pelanggan diarahkan ke storefront dengan pesan sukses. Kolom nama dan nomor HP disimpan sebagai snapshot sumber `customerName`/`customerPhone` saat pesanan dibuat.
- **Alur gagal:** input tidak valid mendapat 400 dengan pesan per kolom; email yang sudah terdaftar mendapat 409; konfirmasi password tidak sama mendapat 400.
- **Kasus tepi:** tidak ada verifikasi email pada versi ini; tidak ada pemulihan kata sandi lewat email; email tidak dapat dipakai akun role lain; registrasi pelanggan tidak bisa dipanggil dengan token yang sudah login.
- **Kondisi implementasi:** backend saat ini hanya menyediakan registrasi pemilik (`POST /auth/register-owner`); endpoint `POST /auth/register-customer` perlu ditambahkan, dan `POST /auth/login` perlu mengizinkan role `CUSTOMER`.

### P2 Login dan logout

- **Deskripsi:** pintu masuk pelanggan ke area pelanggan. Autentikasi memakai email dan password dan menghasilkan token JWT.
- **Input:** email (wajib, format valid) dan password (wajib).
- **Alur sukses:** backend mencocokkan hash password, memastikan role `CUSTOMER` dan akun `isActive`, lalu mengirim token dan data pengguna. Frontend menyimpan token dan mengarahkan ke halaman tujuan (`next`, mis. checkout yang tertunda, atau beranda `/`). Login memakai **satu halaman bersama `/masuk` untuk semua role**; setelah berhasil, pengguna dialihkan sesuai role (pelanggan ke `next` atau `/`, role lain ke areanya masing-masing). Pengguna yang sudah login membuka `/masuk` langsung dialihkan.
- **Alur gagal:** kredensial salah selalu menghasilkan pesan umum "Email atau password salah" tanpa menyebut mana yang salah. Akun dinonaktifkan mendapat pesan khusus. Percobaan berlebihan ditahan sementara dengan rate limit.
- **Logout:** token dihapus dari penyimpanan frontend; keranjang lokal tidak dihapus; pengguna diarahkan ke halaman login atau storefront publik.
- **Kasus tepi:** token kedaluwarsa menghasilkan 401 dan pengguna diarahkan ke login dengan pesan sesi berakhir; token pelanggan tidak bisa dipakai di endpoint admin, owner, atau staff (403); akun yang dinonaktifkan admin tidak bisa login dan token lama ditolak pada permintaan berikutnya; rute panel toko ditolak untuk pelanggan.
- **Kondisi implementasi:** `POST /auth/login` saat ini menolak role `CUSTOMER`; perlu diubah agar pelanggan dapat login.

### P3 Jelajah toko

- **Deskripsi:** storefront publik untuk menemukan UMKM yang aktif. Tidak perlu login.
- **Daftar toko:** kartu toko berisi foto, nama, deskripsi singkat, jumlah produk, dan tautan ke halaman toko. Hanya toko berstatus `aktif` yang tampil; toko `pending`, `ditolak`, atau `nonaktif` tidak tampil dan halamannya 404.
- **Pencarian dan filter:** pencarian `q` mencocokkan nama toko atau deskripsi (tidak peka huruf besar kecil), pengurutan terbaru, pagination default 10 baris maksimal 50; jumlah hasil ditampilkan; tombol reset; state kosong yang ramah. Filter kategori menerapkan pada produk di halaman toko (P4); filter kategori pada daftar toko memerlukan dukungan backend tambahan (mis. `GET /public/shops?category=...`).
- **Kategori:** daftar kategori aktif global (`GET /public/categories`) untuk filter produk dan pengelompokan; kategori nonaktif tidak muncul sebagai filter.
- **Kasus tepi:** pencarian tanpa hasil menampilkan pesan kosong; backend lambat menampilkan kerangka loading dengan teks "Menyiapkan data, mohon tunggu"; saat tidak ada toko aktif, pesan kosong, bukan error.
- **Kondisi implementasi:** `GET /public/shops` menyediakan `q`, `page`, `limit`; endpoint hanya mengembalikan toko `aktif`; filter kategori pada daftar toko belum tersedia.

### P4 Halaman toko

- **Deskripsi:** halaman detail toko berdasarkan `slug`.
- **Data yang ditampilkan:** nama toko, `slug`, deskripsi, alamat, nomor HP publik toko, foto usaha, status `aktif`, kategori produk, dan katalog produk aktif. Kontak pemilik pribadi dan data keuangan tidak tampil.
- **Produk:** daftar produk `isActive`; setiap produk menampilkan foto, nama, kategori, harga (Rupiah), stok, satuan stok, badge "Stok menipis" (stok <= `minStock`) dan "Stok habis" (stok 0); produk stok 0 tetap tampil tetapi tidak dapat dipesan; tombol "Tambah ke keranjang" dinonaktifkan bila stok habis atau toko tidak aktif; pencarian nama, filter kategori, dan pengurutan tersedia di UI.
- **Kasus tepi:** slug tidak ditemukan atau toko tidak `aktif` mendapat 404 dengan pesan ramah; toko tanpa produk menampilkan katalog kosong; produk nonaktif tidak tampil.
- **Kondisi implementasi:** `GET /public/shops/:slug` mengembalikan produk aktif dengan `price`, `stock`, `stockUnit`, `category`; tidak ada endpoint kategori per toko terpisah; filter di sisi klien.

### P5 Detail produk

- **Deskripsi:** halaman produk dalam konteks toko.
- **Data yang ditampilkan:** nama, kategori, harga, stok, satuan, `minStock` (bila tersedia), deskripsi, foto, nama toko + tautan ke halaman toko, dan badge stok.
- **Interaksi:** pilih jumlah (bilangan bulat 1 sampai min(99, stok)), tombol tambah ke keranjang, tombol "Pesan sekarang" (tambah ke keranjang lalu ke checkout), tautan kembali ke toko; jumlah tidak boleh melebihi stok.
- **Kasus tepi:** produk nonaktif, toko tidak aktif, atau produk tidak ditemukan mendapat 404; stok berubah setelah halaman dimuat, validasi ulang saat checkout; produk stok habis tidak bisa ditambahkan.
- **Kondisi implementasi:** tidak ada endpoint publik khusus `GET /public/shops/:slug/products/:id`; data produk diambil dari respons halaman toko. Endpoint detail produk publik dapat ditambahkan bila diperlukan.

### P6 Keranjang

- **Deskripsi:** keranjang lokal di perangkat pelanggan; bisa dipakai tanpa login; login wajib baru saat checkout.
- **Isi keranjang:** produk, toko, nama produk, harga saat ditambahkan, foto, stok, jumlah; **satu keranjang per toko** (grup per toko); satu pesanan hanya untuk satu toko; tombol checkout per toko.
- **Aturan:** jumlah bilangan bulat 1 sampai 99 per produk (sesuai backend) dan tidak melebihi stok terakhir yang diketahui; peringatan bila stok berubah; total = Σ (jumlah x harga satuan) per toko, dihitung ulang server-side saat checkout (tanpa ongkir/promo pada versi ini); produk yang sudah tidak dijual atau stok habis ditandai dan tidak bisa dipesan; harga disimpan server saat pesanan dibuat (perubahan harga setelah masuk keranjang tidak mengikat; checkout memakai harga terbaru).
- **Penyimpanan:** `localStorage` (atau sejenisnya); keranjang bertahan saat reload; keranjang dibersihkan per toko setelah checkout toko itu sukses; tidak tersinkron antar perangkat.
- **Kasus tepi:** keranjang kosong menampilkan ajakan belanja; produk duplikat menambah jumlah pada entri yang sama; menghapus toko dari keranjang menghapus seluruh grup toko itu.

### P7 Checkout

- **Deskripsi:** pembuatan pesanan untuk satu toko.
- **Syarat:** pelanggan sudah login (jika belum, arahkan ke login/registrasi lalu kembali ke checkout); toko `aktif`; minimal satu produk; stok mencukupi saat submit.
- **Input pesanan:** **tujuan (`fulfillment`)** — `ambil` (ambil di tempat, default backend saat ini) atau `antar` (kirim); **alamat** wajib bila `antar` (10 sampai 300 karakter); **catatan** opsional (maksimal panjang yang ditentukan); **metode pembayaran** yang disepakati dengan toko (mis. tunai atau transfer; default backend saat ini "Transfer Bank"); data penerima memakai nama dan nomor HP akun pelanggan (snapshot disimpan sebagai `customerName`/`customerPhone`). **Pembayaran tidak diproses oleh sistem**; pelanggan membayar langsung ke toko. Status pembayaran (`paymentStatus`) **tidak** dikirim klien: server mengisinya `belum` dan hanya toko yang dapat mengubahnya.
- **Ringkasan sebelum kirim:** item per toko, harga satuan, subtotal, total, tujuan, alamat, catatan, metode pembayaran; tombol kirim berstatus loading dan nonaktif saat permintaan berjalan agar tidak terkirim dua kali; konfirmasi akhir sebelum membuat pesanan.
- **Alur sukses:** backend memvalidasi ulang harga, stok, dan status toko dalam satu transaksi database; membuat pesanan `pending` dengan kode pesanan unik `RTS-YYYYMMDD-XXXX`, `total` integer rupiah, snapshot nama produk + harga saat pesanan dibuat, `customerId` dari token; mengurangi stok tepat sekali + `stock_movements` `OUT`; mencatat riwayat status awal `pending` oleh pelanggan; memberi notifikasi ke pemilik dan staf aktif toko (`order_new`); mengosongkan grup keranjang toko itu; mengarahkan ke halaman konfirmasi pesanan + detail pesanan dengan kode, total, tujuan, dan instruksi pembayaran di luar sistem + nomor HP/alamat toko bila tersedia.
- **Alur gagal:** input tidak valid 400; produk tidak valid/sudah tidak dijual 400; stok tidak mencukupi 409 dengan nama produk; toko tidak `aktif` 409; kode pesanan gagal dibuat 409; pesanan tanpa produk ditolak; total <= 0 ditolak; aksi ganda dicegah; tidak ada partial success — pesanan tidak disimpan setengah jadi.
- **Kasus tepi:** harga berubah antara melihat keranjang dan checkout, sistem memakai harga terbaru dan menampilkan peringatan; stok berkurang oleh pembeli lain, tampilkan error lalu perbarui keranjang; jumlah per produk maksimal 99 (backend); satu pesanan hanya satu toko; `customerName`/`customerPhone` di snapshot dari akun pelanggan; total dihitung server, bukan dipercaya dari klien.
- **Kondisi implementasi:** `POST /orders` saat ini hanya menerima `shopSlug` + `items` karena ValidationPipe `whitelist` + `forbidNonWhitelisted`, meski service membaca `fulfillment`, `address`, `note`, `paymentMethod`, `paymentStatus`. Perlu melengkapi `CreateOrderDto` dengan `fulfillment`, `address`, `note`, `paymentMethod` (bukan `paymentStatus`; diisi server). Kolom `fulfillment`, `address`, `note`, `paymentMethod`, `paymentStatus` sudah ada di model `orders`.

### P8 Riwayat dan detail pesanan

- **Deskripsi:** pelanggan melihat pesanan miliknya sendiri.
- **Daftar pesanan:** kolom kode pesanan, tanggal WIB, nama toko, jumlah item, total, status dengan badge warna, dan aksi "Lihat detail"; filter status (`pending`, `diproses`, `selesai`, `dibatalkan`), rentang tanggal, pencarian kode, pagination 10 baris; pesanan terbaru di atas; hanya pesanan dengan `customerId` = pengguna yang login; state kosong.
- **Detail pesanan:** kode, tanggal dibuat, toko (nama + tautan), status, tujuan, alamat, catatan, metode pembayaran, status pembayaran, total, daftar item (nama produk snapshot, jumlah, harga satuan, subtotal), **riwayat perubahan status** (dari, ke, waktu, catatan/alasan, pelaku), waktu `completedAt`/`cancelledAt`, alasan pembatalan bila `dibatalkan`; tidak ada tombol mengubah item/total; tombol kembali.
- **Aturan hitung/tampilan:** nominal Rupiah tanpa desimal; waktu WIB; snapshot produk tidak berubah meski produk diedit/dihapus toko; produk terkait yang sudah dihapus tetap menampilkan nama snapshot.
- **Kasus tepi:** pesanan milik pelanggan lain atau tidak ada mendapat 403 atau 404 dan data tidak tampil; filter tanpa hasil menampilkan reset; detail dimuat ulang bila status berubah.
- **Kondisi implementasi:** backend saat ini hanya mengekspos `POST /orders`; `GET /orders/me` dan `GET /orders/me/:id` perlu ditambahkan.

### P9 Pembatalan pesanan pelanggan

- **Deskripsi:** pelanggan membatalkan pesanannya sendiri selagi `pending`.
- **Syarat:** pesanan milik pelanggan dan status `pending`, diperiksa ulang backend dalam transaksi; tombol hanya tampil untuk pesanan `pending` miliknya; konfirmasi dialog sebelum membatalkan.
- **Alur:** pelanggan menekan Batalkan, membaca konfirmasi, mengisi **alasan opsional** (maksimal 300 karakter; alasan wajib hanya untuk pemilik atau staf, sesuai aturan bisnis staf), lalu mengonfirmasi. Backend dalam transaksi memeriksa status masih `pending`, mengubah ke `dibatalkan`, mengisi `cancelledAt`, menyimpan `cancelReason`, mencatat riwayat status dengan pelaku pelanggan, **mengembalikan stok tepat satu kali** + `stock_movements`, dan **tidak membuat pemasukan keuangan**. Toko menerima notifikasi pembatalan; pelanggan melihat status `dibatalkan`.
- **Kasus tepi:** aksi pada pesanan yang sudah `diproses`, `selesai`, `dibatalkan`, atau bukan milik pelanggan mendapat 409 atau 403/404; klik ganda ditahan; pembatalan kedua kali tidak mengembalikan stok lagi; **pengembalian stok tepat satu kali untuk item yang produknya masih ada** (item produk yang sudah dihapus toko dilewati); pesanan `dibatalkan` bersifat final.
- **Kondisi implementasi:** endpoint `PATCH /orders/me/:id/cancel` perlu ditambahkan; aturan transisi dan pengembalian stok mengikuti bagian 7 dan PRD pemilik/staf.

### P10 Notifikasi pesanan pelanggan

- **Deskripsi:** pemberitahuan internal untuk pelanggan.
- **Pemicu minimal:** pesanan pelanggan berhasil dibuat; pesanan `diproses`; pesanan `selesai`; pesanan `dibatalkan`. Pemicu opsional: pengingat pembayaran di luar sistem (Could).
- **Tampilan:** ikon lonceng di header dengan badge jumlah belum dibaca; dropdown 5 notifikasi terbaru; halaman notifikasi lengkap; filter belum dibaca; "Tandai semua dibaca"; tiap item berisi judul, pesan singkat, waktu WIB, status baca, tautan ke detail pesanan.
- **Perilaku:** polling berkala (mis. 30 detik) dan saat tab kembali aktif; menandai dibaca mengurangi badge; tidak ada email/WhatsApp; jika pesanan terkait sudah tidak ada, tautan ke daftar pesanan.
- **Kondisi implementasi:** model `notifications` mendukung `userId`; saat ini `notifyShopUsers` memberi notifikasi ke pemilik/staf, bukan pelanggan. Notifikasi ke pelanggan + endpoint `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` untuk pelanggan perlu ditambahkan (konsisten dengan endpoint staf).

### P11 Profil pelanggan

- **Deskripsi:** halaman data akun pelanggan.
- **Data yang ditampilkan:** nama, email, nomor HP, role `CUSTOMER`, status akun, tanggal daftar.
- **Perubahan:** pelanggan dapat mengubah nama dan nomor HP; email read-only atau mengikuti kebijakan tim (perubahan email wajib konfirmasi bila diizinkan); tidak dapat mengubah role, status akun, atau data pemilikan toko; perubahan nama/nomor HP **tidak** mengubah snapshot pada pesanan lama.
- **Kasus tepi:** input tidak valid 400; email duplikat 409; pelanggan hanya bisa membaca/mengubah profil sendiri.
- **Kondisi implementasi:** `GET /auth/me` sudah mengembalikan data dasar; `PATCH` profil pelanggan perlu ditambahkan.

### P12 Ganti kata sandi (Could)

- **Deskripsi:** pelanggan mengganti password sendiri.
- **Input:** password lama, password baru (8 sampai 72 karakter), konfirmasi password baru; password baru tidak boleh sama dengan password lama; validasi kolom wajib; tombol tampilkan/sembunyikan password.
- **Perilaku:** password lama harus cocok (400 jika salah); setelah sukses form dikosongkan + toast; kebijakan sesi mengikuti implementasi auth (token lama berlaku sampai kedaluwarsa, sesuai PRD staf, kecuali diputuskan lain); tidak ada reset password lewat email pada versi ini.

### P13 Alamat tersimpan (Could)

- **Deskripsi:** pelanggan menyimpan alamat pengiriman untuk checkout `antar`.
- **Perilaku:** tambah, ubah, hapus, pilih alamat default; memilih alamat tersimpan mengisi kolom alamat checkout; data pribadi hanya dapat diakses pemiliknya; tidak ditampilkan ke toko selain alamat pada pesanan yang dibuat.
- **Kondisi implementasi:** memerlukan tabel baru (mis. `customer_addresses`); di luar model saat ini.

### P14 Pesan ulang (Could)

- **Deskripsi:** dari detail pesanan, pelanggan menambahkan kembali item ke keranjang toko yang sama.
- **Perilaku:** hanya produk yang masih ada, `isActive`, toko `aktif`, dan stok mencukupi yang bisa dipesan; harga memakai harga terbaru; pesanan lama tidak berubah.

### P15 Cari produk lintas toko (Could)

- **Deskripsi:** pencarian produk dari seluruh toko `aktif` tanpa membuka toko satu per satu.
- **Tampilan:** pada storefront, tab "Toko | Produk"; tab Produk menampilkan kartu produk (foto, nama, harga, badge stok, nama toko dengan tautan) dengan pencarian `q`, filter kategori, dan pagination.
- **Aturan:** hanya produk `isActive` dari toko `aktif`; produk stok 0 tampil tetapi tidak dapat ditambahkan; keranjang tetap dikelompokkan per toko.
- **Kasus tepi:** tanpa hasil menampilkan pesan kosong dengan tombol Reset; backend lambat menampilkan kerangka loading.
- **Kondisi implementasi:** belum ada endpoint; perlu `GET /public/products` (query `q`, `category`, `page`, `limit`). Tanpa P15, pencarian produk hanya tersedia di halaman toko (P4).

### P16 Pembayaran online via Midtrans (rencana v3)

> **Status:** belum diimplementasikan dan belum disetup (akun/kredensial Midtrans belum tersedia). Pembayaran manual (tunai/transfer langsung ke toko) tetap menjadi default. Fitur ini diaktifkan hanya bila konfigurasi Midtrans tersedia.

- **Deskripsi:** pelanggan dapat memilih pembayaran online melalui Midtrans Snap saat checkout. Ratis tetap mencatat pesanan, tetapi status pembayaran dikelola melalui transaksi Midtrans dan webhook.
- **Metode pembayaran:** `Tunai` (manual, default), `Transfer Bank` (manual, default), dan `Online` (Midtrans, opsional). Opsi `Online` disembunyikan di UI dan ditolak 400 bila `MIDTRANS_SERVER_KEY` belum dikonfigurasi.
- **Alur sukses:** pelanggan memilih `Online` → backend membuat pesanan `pending` dengan `paymentStatus = menunggu` lalu membuat transaksi Snap dengan `order_id` unik (mis. `RTS-YYYYMMDD-XXXX`), `gross_amount` = total pesanan dari server, `customer_details`, dan `item_details` → backend menyimpan `payments` → mengembalikan `snapToken`/`redirectUrl` → pelanggan membayar di popup/redirect Midtrans → webhook Midtrans masuk → backend memverifikasi signature dan mengubah `paymentStatus` secara idempoten → pelanggan menerima notifikasi.
- **Pemetaan status Midtrans:** `pending` → `menunggu`; `capture`/`settlement` (fraud `accept`) → `dibayar`; `deny`/`cancel` → `gagal`; `expire` → `expired`; `refund`/`partial_refund` → `refund`; fraud `challenge` → `menunggu` (perlu review manual di dashboard Midtrans).
- **Penting:** pembayaran **tidak mengubah status pesanan** (`pending`/`diproses`/`selesai`/`dibatalkan`). Status pesanan tetap dikendalikan pemilik/staf. Pembayaran hanya mengubah `paymentStatus`.
- **Alur gagal:** nominal tidak cocok 400; pesanan bukan milik pelanggan 403/404; pesanan sudah final (`selesai`/`dibatalkan`) 409; Midtrans belum dikonfigurasi 400; webhook dengan signature salah 401; webhook duplikat tidak mengubah apa pun (200 idempoten).
- **Kasus tepi:** pelanggan menutup popup sebelum membayar (pesanan tetap `pending`, `paymentStatus = menunggu`; bisa membuka ulang atau membatalkan pesanan); transaksi `expired` lalu pelanggan memilih online lagi (transaksi baru dibuat dengan `order_id` berbeda); pesanan dibatalkan sebelum dibayar → transaksi Midtrans di-expire/cancel; pesanan dibatalkan/refund setelah dibayar → refund manual lewat dashboard Midtrans, di luar sistem.
- **Keamanan:** `serverKey` hanya di environment variable; webhook publik tanpa JWT tetapi wajib memverifikasi `signature_key = SHA512(order_id + status_code + gross_amount + serverKey)`; nominal dan `order_id` tidak dipercaya dari klien; idempotensi berdasarkan `transaction_id`/status; secret tidak pernah dikirim ke frontend.
- **Data tersimpan:** tabel `payments` (lihat bagian 12) mencatat provider, `orderId`, `midtransOrderId`, `snapToken`, `transactionId`, metode, status, nominal, waktu bayar/kedaluwarsa, dan payload webhook terakhir untuk audit.

### P17 Chat pelanggan–pemilik dengan moderasi privasi (rencana v3)

> **Status:** UI frontend (`/pelanggan/chat`) dan backend dasar (`/customer/chat/...`, `/owner/chat/...`) sudah ada. Yang belum ada adalah moderasi privasi dan larangan lampiran. PRD ini menetapkan aturan targetnya.

- **Deskripsi:** chat berbasis **teks saja** antara pelanggan dan pemilik toko. Tujuan utamanya komunikasi seputar pesanan/produk, bukan bertukar kontak pribadi. Berlaku dua arah (pelanggan dan pemilik).
- **Larangan kontak pribadi:** pesan yang berisi nomor telepon/WhatsApp, tautan kontak pribadi, atau ajakan menghubungi di luar Ratis **diblokir** sebelum disimpan. Deteksi dilakukan setelah normalisasi teks (huruf kecil, hapus spasi/tanda baca/karakter nol-lebar, dan normalisasi ejaan seperti `nol delapan`, `zero eight`, atau angka yang disamarkan). Pesan yang diblokir tidak masuk riwayat percakapan dan tidak boleh dikirim ke lawan bicara.
- **Pesan sistem:** saat pesan diblokir, pelanggan menerima respons 400 dengan kode `CHAT_CONTACT_BLOCKED` beserta pesan: "Demi keamanan, dilarang membagikan nomor telepon/WhatsApp atau kontak pribadi di chat. Transaksi dan komunikasi dilakukan melalui Ratis." Selain itu, UI menampilkan banner peringatan satu kali per percakapan: "Dilarang membagikan kontak pribadi, mengirim gambar/video, atau berkata kasar. Pelanggaran dapat menyebabkan pembatasan akun."
- **Larangan pelecehan dan ujaran kasar:** kata kasar, ancaman, pelecehan, dan konten seksual diblokir/ditandai menggunakan daftar kata (bahasa Indonesia + Inggris) dengan normalisasi (leetspeak, spasi, tanda baca). Pesan diblokir dengan kode `CHAT_ABUSE_BLOCKED` dan pesan sistem yang jelas.
- **Larangan lampiran:** chat hanya menerima `body` teks (1–1000 karakter). Gambar, video, suara, dokumen, stiker, dan tautan unduhan **tidak didukung**: field lampiran ditolak 400 (`CHAT_ATTACHMENT_NOT_ALLOWED`) dan tombol lampiran tidak ditampilkan di UI.
- **Pencatatan pelanggaran:** setiap percobaan pelanggaran dicatat di tabel `chat_moderation_logs` (type `contact`/`abuse`/`attachment`, pelaku, percakapan, potongan pesan yang disamarkan, waktu) untuk audit internal. Data ini tidak ditampilkan ke pengguna lain.
- **Rate limit:** maksimal 20 pesan per menit per pengguna; melebihi batas → 429.
- **Privasi:** admin tidak membaca isi chat secara rutin; akses hanya untuk audit pelanggaran atau laporan penyalahgunaan (Could). Pesan yang diblokir tidak disimpan sebagai `ChatMessage`.
- **Alur sukses:** pelanggan membuka chat dari halaman toko/pesanan → percakapan dibuat/dimuat → kirim teks normal → pesan tersimpan, `lastMessageAt` diperbarui, unread count lawan bicara bertambah → pemilik membalas dengan aturan yang sama.
- **Alur gagal:** percakapan milik pengguna lain 403/404; pesan kosong atau >1000 karakter 400; pelanggaran kontak/abuse/lampiran 400 dengan kode masing-masing; melebihi rate limit 429.
- **Kasus tepi:** pesan yang mengandung nomor tetapi jelas bukan kontak (mis. kode pesanan `RTS-...`, angka stok) tidak boleh salah blokir — validasi harus membedakan pola nomor telepon dari kode pesanan; pesan yang diblokir tetap dihitung untuk rate limit; percakapan dengan toko `nonaktif` tetap dapat dibaca tetapi tidak ada transaksi baru.

## 7. Aturan bisnis dan status

### 7.1 Aturan bisnis

1. Satu akun pelanggan memiliki email unik; email disimpan huruf kecil; password disimpan hash bcrypt; tidak ada verifikasi email pada versi ini.
2. Pelanggan dapat menelusuri toko dan produk tanpa login; login wajib untuk membuat pesanan, membatalkan pesanan, melihat riwayat pesanan, notifikasi, dan profil.
3. `customerId` **selalu diambil dari token**, bukan dari input klien; tidak ada `customerId` yang diterima dari request.
4. Pelanggan hanya dapat melihat, mengubah, membatalkan, dan menandai dibaca data **miliknya sendiri**; akses data pelanggan lain 403 atau 404. `shopId` untuk penyaringan tidak dipercaya dari klien untuk data pribadi.
5. Hanya toko berstatus `aktif` yang tampil di storefront dan menerima pesanan; toko `pending`, `ditolak`, `nonaktif` tidak tampil dan tidak menerima pesanan baru (409).
6. Hanya produk `isActive` yang dapat dipesan; produk nonaktif atau tidak ditemukan 400; stok harus mencukupi saat pesanan dibuat; stok tidak boleh negatif; produk wajib berasal dari toko yang dipesan.
7. Jumlah per produk bilangan bulat 1 sampai 99; minimal satu produk; satu pesanan satu toko; jumlah duplikat produk digabung; keranjang multi-toko menjadi pesanan terpisah per toko.
8. Total pesanan dihitung server-side; nominal bilangan bulat rupiah; harga produk disnapshot saat pesanan dibuat; perubahan harga produk tidak mengubah pesanan lama; total <= 0 ditolak.
9. Stok dikurangi tepat satu kali saat pesanan dibuat (`pending`), bukan saat diproses; dikembalikan tepat satu kali saat `dibatalkan`; tidak berubah saat `diproses`/`selesai`; perubahan stok dalam transaksi database; pembatalan ganda tidak mengembalikan stok dua kali.
10. Kode pesanan unik `RTS-YYYYMMDD-XXXX`; `customerName` dan `customerPhone` disnapshot saat pesanan dibuat; `customerPhone` nullable.
11. Pembayaran dilakukan di luar sistem; tidak ada payment gateway; `paymentMethod` dan `paymentStatus` hanya dicatat; pembatalan pelanggan tidak membuat pemasukan; status `selesai` yang membuat satu pemasukan otomatis untuk toko (wewenang backend, tidak terlihat pelanggan).
12. **Pembatalan pelanggan hanya selagi `pending`.** Setelah `diproses`, pelanggan tidak bisa membatalkan; `selesai` dan `dibatalkan` final. Alasan pembatalan **tidak wajib** untuk pelanggan (wajib untuk pemilik/staf), maksimal 300 karakter; pembatalan mencatat pelaku, waktu, dan `cancelReason`.
13. Transisi status pesanan hanya yang tercantum bagian 7.2; transisi lain 409; pelanggan hanya boleh memicu `pending -> dibatalkan` untuk pesanannya sendiri; pelanggan tidak bisa memicu `pending -> diproses`, `diproses -> selesai`, atau `diproses -> dibatalkan`.
14. Pembatalan oleh toko dengan alasan wajib 10 sampai 300 karakter (aturan pemilik/staf) memberi pelanggan status `dibatalkan` + alasan; pelanggan menerima notifikasi.
15. Kontak pribadi pelanggan (email, nomor HP) tidak ditampilkan ke publik; pemilik dan staf toko hanya melihat nama + nomor HP pelanggan untuk pesanan tokonya; admin hanya melihat nama; alamat pengiriman hanya pada pesanan yang dibuat (dan tidak disertakan ekspor publik).
16. Notifikasi hanya di dalam aplikasi; tidak ada email/WhatsApp otomatis; notifikasi pelanggan terkait pesanannya sendiri.
17. Semua endpoint pelanggan memerlukan role `CUSTOMER` dan token valid; `isActive` diperiksa pada setiap permintaan; endpoint publik storefront tidak memerlukan token; token pelanggan tidak bisa mengakses endpoint admin/owner/staff (403); rate limit login 10 percobaan per menit per alamat IP; token JWT berlaku 8 jam.
18. Semua nominal rupiah tanpa desimal; semua waktu disimpan UTC dan ditampilkan WIB; input divalidasi DTO `whitelist` + `forbidNonWhitelisted`; secret hanya di environment variable.
19. Pesanan bersifat append-only untuk pelanggan: pelanggan tidak bisa mengubah item, harga, total, atau menghapus pesanan; riwayat status dan item snapshot tidak bisa diubah pelanggan.
20. Pada v2, tidak ada pembayaran online, pengembalian dana, promo, komisi, atau pengiriman otomatis. Pembayaran manual tetap default hingga Midtrans dikonfigurasi (rencana v3, P16 di bagian 6).
21. **Pembayaran online (v3):** transaksi Midtrans dibuat server-side dengan nominal dari total pesanan (bukan dari klien); `order_id` unik dan tidak dapat dipakai ulang; status pembayaran hanya berubah melalui webhook Midtrans yang signature-nya valid; webhook bersifat idempoten.
22. **Pembayaran tidak mengubah status pesanan.** `paymentStatus` (`belum`, `menunggu`, `dibayar`, `gagal`, `expired`, `refund`) terpisah dari `status` pesanan. Pembatalan pesanan oleh pelanggan hanya boleh selagi `pending`; transaksi online yang belum dibayar di-expire/cancel, transaksi yang sudah dibayar direfund manual di dashboard Midtrans.
23. **Kredensial Midtrans rahasia.** `MIDTRANS_SERVER_KEY` hanya di backend/environment; webhook tidak memakai JWT tetapi wajib verifikasi signature; opsi pembayaran online disembunyikan bila konfigurasi tidak lengkap.
24. **Chat hanya teks.** Tidak ada gambar, video, suara, dokumen, atau stiker; field lampiran ditolak 400 dan tombol lampiran tidak ditampilkan.
25. **Kontak pribadi diblokir.** Nomor telepon/WhatsApp atau ajakan menghubungi di luar Ratis diblokir sebelum disimpan; pesan yang diblokir tidak masuk riwayat dan pengirim mendapat pesan sistem + kode error.
26. **Pelecehan diblokir.** Kata kasar, ancaman, pelecehan, dan konten seksual diblokir/ditandai; pelanggaran dicatat untuk audit. Pesan yang diblokir tidak diteruskan ke lawan bicara.
27. **Moderasi berlaku dua arah dan tidak diskriminatif.** Aturan yang sama berlaku untuk pelanggan dan pemilik; pelanggaran berulang dapat menyebabkan pembatasan fitur chat (kebijakan tim).

### 7.2 Transisi status pesanan

| Dari | Ke | Pemicu | Syarat |
| --- | --- | --- | --- |
| (baru) | pending | **Pelanggan** menyelesaikan checkout (atau kasir pemilik, PRD pemilik) | Toko `aktif`, produk valid, stok cukup saat pesanan dibuat |
| pending | diproses | Pemilik atau staf | Tidak ada |
| pending | dibatalkan | **Pelanggan** (pesanannya sendiri), pemilik, atau staf | Alasan wajib untuk pemilik atau staf; **tidak wajib untuk pelanggan**; stok dikembalikan |
| diproses | selesai | Pemilik atau staf | Tidak ada |
| diproses | dibatalkan | Pemilik atau staf | Alasan wajib; stok dikembalikan |

Transisi selain yang tercantum ditolak dengan kode 409. Status `selesai` dan `dibatalkan` bersifat final. Pelanggan hanya berada di sisi pemicu `pending -> dibatalkan`.

### 7.3 Transisi status pembayaran (rencana v3)

Status pembayaran terpisah dari status pesanan. Pembayaran manual (`Tunai`/`Transfer Bank`) tetap dicatat sebagai `belum` sampai toko mengubahnya; pembayaran online mengikuti tabel berikut.

| Dari | Ke | Pemicu | Syarat |
| --- | --- | --- | --- |
| belum | menunggu | Pelanggan memilih pembayaran online | Transaksi Midtrans berhasil dibuat |
| menunggu | dibayar | Webhook Midtrans `capture`/`settlement` (fraud `accept`) | Signature valid; nominal cocok |
| menunggu | gagal | Webhook `deny`/`cancel` | Signature valid |
| menunggu | expired | Webhook `expire` | Signature valid |
| dibayar | refund | Webhook `refund`/`partial_refund` atau aksi manual di dashboard | Signature valid |
| gagal/expired | menunggu | Pelanggan membuat transaksi baru | Pesanan belum dibatalkan/selesai |

Transisi status pembayaran tidak memicu otomatis transisi status pesanan. Pesanan `dibatalkan` tidak dapat menerima pembayaran baru.

## 8. Alur utama

### 8.1 Registrasi pelanggan

1. Pelanggan membuka halaman registrasi pelanggan dan mengisi nama, email, nomor HP, password, konfirmasi password.
2. Sistem memvalidasi, memastikan email unik, membuat hash password, menyimpan akun role `CUSTOMER`.
3. Pelanggan menerima token, diarahkan ke storefront, dengan pesan sukses.
4. Tidak ada verifikasi admin; akun pelanggan tidak membuat toko.

### 8.2 Menelusuri toko dan produk (tanpa login)

1. Pelanggan membuka beranda/storefront; sistem menampilkan toko `aktif`.
2. Pelanggan mencari `q`, memfilter kategori, membuka halaman toko `/toko/:slug`.
3. Pelanggan melihat katalog produk aktif, harga, stok; membuka detail produk.
4. Toko yang tidak `aktif` tidak tampil; slug tidak ditemukan 404.

### 8.3 Keranjang dan checkout per toko

1. Pelanggan menambah produk ke keranjang (jumlah 1..99, cek stok).
2. Keranjang dikelompokkan per toko; pelanggan meninjau dan mengubah.
3. Saat checkout satu toko, sistem memastikan login role `CUSTOMER`.
4. Pelanggan mengisi tujuan (`ambil`/`antar`), alamat bila `antar`, catatan, metode pembayaran di luar sistem; meninjau ringkasan; mengonfirmasi.
5. Backend memvalidasi ulang harga, stok, status toko dalam transaksi; membuat pesanan `pending` kode `RTS-...`; mengurangi stok; mencatat riwayat + stok; memberi notifikasi toko.
6. Pelanggan melihat konfirmasi pesanan + instruksi membayar langsung ke toko; grup keranjang toko itu dikosongkan.

### 8.4 Melacak pesanan

1. Pelanggan membuka Pesanan saya; melihat daftar pesanan miliknya dengan status.
2. Pelanggan membuka detail; melihat item, total, tujuan, pembayaran, riwayat status.
3. Status berubah oleh toko (`diproses` -> `selesai`, atau dibatalkan); pelanggan menerima notifikasi dalam aplikasi; detail menampilkan status terbaru + waktu + alasan bila `dibatalkan`.

### 8.5 Membatalkan pesanan pending

1. Pelanggan membuka pesanan miliknya berstatus `pending`.
2. Pelanggan menekan Batalkan, mengonfirmasi, opsional mengisi alasan.
3. Backend memeriksa status `pending` + kepemilikan dalam transaksi; mengubah `dibatalkan`; `cancelledAt` + `cancelReason`; riwayat; **mengembalikan stok tepat satu kali**; tidak membuat pemasukan; memberi notifikasi toko.
4. Status `dibatalkan` final; tombol aksi hilang.

### 8.6 Menerima notifikasi

1. Pelanggan membuat pesanan -> notifikasi konfirmasi + notifikasi toko.
2. Toko memproses/menyelesaikan/membatalkan -> notifikasi pelanggan.
3. Badge lonceng bertambah; menandai dibaca mengurangi; "Tandai semua dibaca".

### 8.7 Pembayaran di luar sistem

1. Setelah pesanan `pending`, pelanggan membayar langsung ke toko (tunai/transfer) sesuai `paymentMethod` yang disepakati.
2. Sistem tidak memproses, memverifikasi, atau menahan pembayaran; `paymentStatus` hanya catatan; status pesanan diatur toko (`diproses` -> `selesai`) bukan oleh bukti pembayaran sistem.
3. Pembatalan pelanggan selagi `pending`; setelah toko `diproses`, pembatalan/pengembalian dana menjadi urusan toko di luar sistem.

## 9. Spesifikasi halaman UI

Area pelanggan ditambahkan di frontend (saat ini hanya ada panel admin, pemilik, dan staf; rute `/` masih mengarah ke login staf). Revisi ini menetapkan **storefront publik di `/`** dan **satu halaman login bersama di `/masuk`**. Login staf, pemilik, dan admin dipindah ke halaman bersama itu dan setelah login diarahkan ke panel masing-masing (mengikuti PRD role tersebut). Halaman di bawah adalah target untuk pekerjaan "membuat halaman UI role pelanggan".

### 9.0 Peta rute dan akses

| Rute | Halaman | Akses |
| --- | --- | --- |
| `/` | Beranda / storefront (9.1) | Publik |
| `/masuk` | Login semua role (9.2) | Publik; yang sudah login dialihkan sesuai role |
| `/daftar` | Registrasi pelanggan (9.3) | Publik; yang sudah login dialihkan |
| `/toko/:slug` | Halaman toko (9.4) | Publik |
| `/toko/:slug/produk/:id` | Detail produk (9.5) | Publik |
| `/keranjang` | Keranjang (9.6) | Publik; checkout butuh login |
| `/pelanggan/checkout/:shopSlug` | Checkout (9.7) | `CUSTOMER` |
| `/pelanggan/pesanan/:id/konfirmasi` | Konfirmasi pesanan (9.8) | `CUSTOMER` |
| `/pelanggan/pesanan` | Pesanan saya (9.9) | `CUSTOMER` |
| `/pelanggan/pesanan/:id` | Detail pesanan (9.10) | `CUSTOMER` |
| `/pelanggan/notifikasi` | Notifikasi (9.11) | `CUSTOMER` |
| `/pelanggan/profil` | Profil (9.12) | `CUSTOMER` |
| `/pelanggan/profil/password` | Ganti kata sandi (9.13, Could) | `CUSTOMER` |
| `/pelanggan/chat` | Chat pelanggan–pemilik (9.14; UI sudah ada) | `CUSTOMER` |
| `/pelanggan/pesanan/:id/pembayaran` | Status pembayaran online (9.15; rencana v3) | `CUSTOMER` |

**Aturan rute:**

- Halaman yang bisa dipakai tanpa login (storefront, toko, produk, keranjang, login, registrasi) **tidak** berada di bawah `/pelanggan`.
- Membuka rute `/pelanggan/...` tanpa token dialihkan ke `/masuk?next=<rute asal>`; setelah login berhasil pengguna kembali ke `next`.
- Token role selain `CUSTOMER` yang membuka rute `/pelanggan/...` dialihkan ke area rolenya. Token pelanggan yang membuka rute panel admin, pemilik, atau staf ditolak (403) atau dialihkan ke beranda.
- Pengguna yang sudah login membuka `/masuk` atau `/daftar` langsung dialihkan sesuai role.
- Penamaan rute boleh disesuaikan tim UI, selama prinsip di atas dipertahankan.

**Ketentuan umum semua halaman:**

- **Layout:** header atas berisi logo Ratis, pencarian toko (pencarian produk lintas toko = Could, P15), ikon keranjang dengan badge jumlah item, lonceng notifikasi dengan badge belum dibaca (hanya saat login), dan nama pelanggan dengan menu profil dan logout (atau tombol Masuk dan Daftar bila belum login). Tanpa sidebar panel toko; menu panel toko tidak ditampilkan.
- **Mobile-first / responsif:** layar 390 px wajib; tabel berubah menjadi kartu atau digeser horizontal; aksi utama mudah dijangkau satu tangan; keranjang dan checkout nyaman di ponsel.
- **State tampilan:** setiap halaman punya loading (kerangka atau spinner), kosong (pesan dan ajakan aksi), dan error (pesan jelas dan tombol Coba lagi). Saat backend gratis sedang bangun (cold start): kerangka dan teks "Menyiapkan data, mohon tunggu".
- **Umpan balik:** setiap aksi menampilkan toast sukses atau gagal; aksi berisiko (batalkan pesanan, hapus dari keranjang, ganti password) lewat dialog konfirmasi; tombol submit berstatus loading dan nonaktif.
- **Format:** nominal Rupiah tanpa desimal, tanggal dan waktu WIB, label form selalu terlihat, pesan error bahasa Indonesia, kontras cukup, warna dan tipografi konsisten dengan panel lain.
- **Aturan desain rulebook:** UI dibuat sendiri tanpa template, dan tidak memuat banner iklan atau materi promosi; teks bersifat informatif.
- **Proteksi rute:** mengikuti 9.0. Keranjang lokal bertahan tanpa login sampai checkout dan tidak dihapus saat login atau logout.

### 9.1 Beranda / storefront (publik)

**Tujuan:** pintu masuk pelanggan untuk menemukan toko.

**Rute:** `/`

**Komponen dan fitur:**

1. Judul singkat dan kolom pencarian toko `q` (tidak peka huruf besar kecil, dengan jeda sekitar 400 ms sebelum mencari).
2. Grid kartu toko: foto (placeholder bila kosong), nama, deskripsi singkat yang dipotong, jumlah produk, dan tombol "Lihat toko".
3. Pengurutan terbaru, jumlah hasil, pagination 10 per halaman, dan tombol Reset pencarian.
4. Daftar kategori aktif dari `GET /public/categories`; filter kategori pada daftar toko tampil hanya bila backend mendukung, jika belum kategori dipakai di halaman toko (9.4).
5. Tautan Masuk dan Daftar (bila belum login) serta akses keranjang di header.
6. (Could, P15) Tab "Toko | Produk" untuk pencarian produk lintas toko.

**Perilaku:** kata kunci dan halaman tercermin di URL (`?q=&page=`) agar bisa dimuat ulang atau dibagikan; klik kartu membuka `/toko/:slug`; hanya toko `aktif` yang tampil.

**State khusus:** kosong "Belum ada toko yang cocok" dengan tombol Reset; saat tidak ada toko aktif sama sekali tampil pesan kosong, bukan error.

### 9.2 Login (semua role)

**Tujuan:** pintu masuk aman untuk semua role dengan satu halaman.

**Rute:** `/masuk`

**Komponen dan fitur:**

1. Form email dan password dengan validasi langsung (format email, kolom wajib).
2. Tombol tampilkan atau sembunyikan password; tombol Masuk berstatus loading dan nonaktif saat permintaan berjalan.
3. Pesan error di atas form: "Email atau password salah", "Akun dinonaktifkan", "Terlalu banyak percobaan, coba lagi nanti" (429).
4. Tautan ke registrasi pelanggan (`/daftar`).
5. Pengalihan setelah login: pelanggan ke `next` (mis. checkout yang tertunda) atau `/`; owner, staf, dan admin ke area masing-masing.
6. Pengguna yang sudah login membuka halaman ini langsung dialihkan; identitas visual Ratis (logo dan nama).

**Perilaku:** Enter mengirim form; fokus awal pada email; pesan error hilang saat pengguna mulai mengetik ulang; pesan "Sesi berakhir, silakan masuk lagi" tampil bila datang dari token kedaluwarsa.

### 9.3 Registrasi pelanggan

**Tujuan:** membuat akun pelanggan tanpa bantuan siapa pun.

**Rute:** `/daftar`

**Komponen dan fitur:**

1. Form lima kolom dengan label selalu terlihat: nama (2 sampai 100 karakter), email, nomor HP (8 sampai 20 karakter, boleh `+62`), password (8 sampai 72 karakter), dan konfirmasi password; validasi langsung per kolom.
2. Penunjuk syarat password yang berubah saat mengetik (panjang minimal terpenuhi atau belum).
3. Tombol tampilkan atau sembunyikan untuk kedua kolom password.
4. Tombol Daftar berstatus loading dan nonaktif agar tidak terkirim ganda.
5. Pesan error per kolom dari server: 409 email sudah terdaftar tampil di bawah kolom email; 400 tampil di kolom terkait.
6. Tautan "Sudah punya akun? Masuk" dan catatan singkat bahwa akun pelanggan tidak membuat toko.
7. Setelah sukses: masuk otomatis, toast sukses, lalu dialihkan ke `next` atau `/`.

**Perilaku:** email diubah menjadi huruf kecil saat dikirim; fokus awal pada kolom nama; Enter mengirim form; pelanggan yang sudah login dialihkan.

**State khusus:** gangguan jaringan menampilkan pesan umum dengan tombol Coba lagi, dan isi form tidak hilang.

### 9.4 Halaman toko (detail toko)

**Tujuan:** melihat profil toko dan katalog produknya.

**Rute:** `/toko/:slug`

**Komponen dan fitur:**

1. Header toko: foto, nama, deskripsi, alamat, nomor HP publik toko, dan badge `aktif`.
2. Pencarian nama produk (di sisi klien dari data toko), filter kategori berupa chip, dan pengurutan (nama atau harga).
3. Kartu produk: foto, nama, kategori, harga, stok dan satuan, serta badge "Stok menipis" atau "Stok habis".
4. Tombol "Tambah ke keranjang" dengan toast dan badge keranjang yang langsung bertambah; nonaktif bila stok habis atau toko tidak aktif.
5. Tautan ke detail produk pada kartu.
6. Tautan kembali ke storefront.

**Perilaku:** produk nonaktif tidak tampil; produk stok 0 tetap tampil tetapi tidak dapat ditambahkan; kontak pribadi pemilik tidak tampil.

**State khusus:** 404 ramah bila toko tidak ditemukan atau tidak `aktif`; katalog kosong; pencarian tanpa hasil dengan tombol Reset.

### 9.5 Detail produk

**Tujuan:** memutuskan membeli.

**Rute:** `/toko/:slug/produk/:id`

**Komponen dan fitur:**

1. Foto, nama, kategori, harga, stok, satuan, `minStock` bila ada, dan deskripsi.
2. Nama toko dengan tautan ke halaman toko, dan breadcrumb (Beranda, Toko, Produk).
3. Badge "Stok menipis" atau "Stok habis".
4. Pemilih jumlah (tombol plus dan minus, bilangan bulat 1 sampai min(99, stok)); tidak bisa melebihi stok.
5. Tombol "Tambah ke keranjang" dan "Pesan sekarang" (tambah ke keranjang lalu ke checkout; bila belum login ke `/masuk?next=...`).
6. Tautan kembali ke toko.

**Perilaku:** data produk diambil dari `GET /public/shops/:slug` lalu dipilih berdasarkan `id`, sehingga halaman tetap bisa dimuat ulang langsung.

**State khusus:** produk nonaktif, toko tidak aktif, atau produk tidak ditemukan menampilkan 404 ramah; stok habis menonaktifkan tombol tambah.

### 9.6 Keranjang

**Tujuan:** meninjau belanjaan sebelum checkout.

**Rute:** `/keranjang`

**Komponen dan fitur:**

1. Grup per toko; setiap item menampilkan foto, nama, harga, stok, jumlah (plus dan minus), subtotal, dan tombol hapus.
2. Peringatan bila stok berubah, harga berubah, atau produk tidak lagi dijual; item bermasalah ditandai dan tidak bisa dipesan.
3. Total per toko dan tombol "Checkout" per toko.
4. Tombol hapus per item (dengan konfirmasi) dan "Kosongkan toko ini" untuk seluruh grup.
5. Badge jumlah item di header yang sinkron dengan isi keranjang.
6. Keranjang kosong menampilkan ajakan belanja dan tombol ke storefront.

**Perilaku:** saat halaman dibuka, frontend memuat ulang `GET /public/shops/:slug` untuk tiap toko di keranjang agar stok dan harga terbaru; checkout tanpa login dialihkan ke `/masuk?next=/pelanggan/checkout/:shopSlug`.

**Penyimpanan lokal (saran struktur):** kunci `ratis_cart_v1` berisi objek per `shopSlug`, tiap toko memuat `shopName` dan `items` (`productId`, `name`, `price`, `quantity`, `photoUrl`, `stock`, `stockUnit`). Keranjang bertahan saat reload, tidak tersinkron antar perangkat, dan grup toko dikosongkan setelah checkout toko itu sukses.

### 9.7 Checkout

**Tujuan:** membuat pesanan untuk satu toko.

**Rute:** `/pelanggan/checkout/:shopSlug`

**Komponen dan fitur:**

1. Ringkasan item dan total toko tersebut, dengan harga dan stok divalidasi ulang sebelum ditampilkan.
2. Pilihan tujuan `ambil` atau `antar` (radio); kolom alamat muncul dan wajib (10 sampai 300 karakter) bila `antar`.
3. Catatan opsional (usulan maksimal 300 karakter) dengan penghitung karakter.
4. Metode pembayaran di luar sistem (mis. Tunai atau Transfer Bank; daftar nilai final ditetapkan tim) disertai kotak info "Bayar langsung ke toko; Ratis tidak memproses pembayaran".
5. Data penerima (nama dan nomor HP dari akun) tampil dan tidak bisa diubah di sini.
6. Tombol "Buat pesanan" dengan dialog konfirmasi akhir, berstatus loading dan nonaktif agar tidak terkirim ganda.
7. Error dari server (409 stok kurang, 409 toko tidak aktif, 400 validasi) tampil jelas, dan keranjang diperbarui.

**Perilaku:** pelanggan yang belum login dialihkan ke `/masuk?next=...` lalu kembali ke halaman ini; isi form dipertahankan saat terjadi error; `paymentStatus` tidak dikirim dari klien. Setelah sukses, grup keranjang toko itu dikosongkan dan pengguna dialihkan ke halaman konfirmasi.

### 9.8 Konfirmasi pesanan

**Tujuan:** memastikan pelanggan tahu pesanannya sudah dibuat dan apa langkah berikutnya.

**Rute:** `/pelanggan/pesanan/:id/konfirmasi`

**Komponen dan fitur:**

1. Banner sukses dengan kode pesanan `RTS-...` dan tombol Salin kode.
2. Status `pending` (badge), nama toko dengan tautan, dan waktu dibuat (WIB).
3. Daftar item (nama, jumlah, harga satuan, subtotal) dan total.
4. Tujuan, alamat, catatan, dan metode pembayaran yang dipilih.
5. Kotak **instruksi membayar langsung ke toko di luar sistem**, dengan kontak toko (nomor HP dengan tautan telepon, dan alamat) bila tersedia.
6. Tombol "Lihat pesanan" (ke detail) dan "Kembali belanja".

**Perilaku:** halaman hanya bisa dibuka pemilik pesanan (data dari `GET /orders/me/:id`); tetap tampil setelah dimuat ulang; bila status pesanan sudah berubah dari `pending`, tampil banner status terkini.

**State khusus:** pesanan tidak ditemukan atau milik orang lain tampil 404 ramah; loading dan error mengikuti ketentuan umum.

### 9.9 Pesanan saya (riwayat pelanggan)

**Tujuan:** melihat semua pesanan milik pelanggan.

**Rute:** `/pelanggan/pesanan`

**Komponen dan fitur:**

1. Filter status (chip: semua, `pending`, `diproses`, `selesai`, `dibatalkan`).
2. Filter rentang tanggal dan pencarian kode pesanan.
3. Daftar (tabel di desktop, kartu di ponsel): kode, tanggal WIB, nama toko, jumlah item, total, badge status berwarna, dan tautan "Lihat detail".
4. Urutan terbaru di atas, pagination 10 per halaman, dan jumlah hasil sesuai filter.
5. Tombol Reset filter.
6. Hanya pesanan milik pelanggan yang login.

**Perilaku:** filter dan halaman tercermin di URL; klik baris membuka detail.

**State khusus:** kosong "Belum ada pesanan" dengan tombol "Mulai belanja"; filter tanpa hasil menampilkan Reset.

### 9.10 Detail pesanan pelanggan

**Tujuan:** melihat detail pesanan, status, dan riwayatnya.

**Rute:** `/pelanggan/pesanan/:id`

**Komponen dan fitur:**

1. Header: kode pesanan, badge status, tanggal dibuat, dan nama toko dengan tautan.
2. Rincian: tujuan, alamat, catatan, metode pembayaran, status pembayaran, dan total.
3. Daftar item snapshot (nama produk, jumlah, harga satuan, subtotal).
4. Timeline riwayat status (dari, ke, waktu, catatan atau alasan, pelaku), serta `completedAt` atau `cancelledAt` dan alasan bila `dibatalkan`.
5. Banner penjelasan status: `pending` ("Menunggu toko memproses"), `diproses`, `selesai`, dan `dibatalkan` beserta alasan.
6. Tombol **Batalkan** hanya saat `pending` (dialog konfirmasi dengan alasan opsional dan penghitung 300 karakter); "Pesan ulang" (Could); tombol Kembali; tidak ada tombol edit.

**Perilaku:** status dimuat ulang berkala dan saat tab kembali aktif; konflik status (409) menampilkan pesan lalu memuat ulang; pesanan orang lain menampilkan 403 atau 404 tanpa data.

### 9.11 Notifikasi pelanggan

**Tujuan:** memberi informasi pesanan tanpa meninggalkan aplikasi.

**Rute:** `/pelanggan/notifikasi`

**Komponen dan fitur:**

1. Ikon lonceng di header dengan badge jumlah belum dibaca (maksimal tampil "99+").
2. Dropdown berisi 5 notifikasi terbaru dan tautan "Lihat semua".
3. Halaman daftar lengkap: judul, pesan singkat, waktu WIB, status baca, dan ikon sesuai jenis (dibuat, diproses, selesai, dibatalkan).
4. Filter Semua dan Belum dibaca.
5. Klik item menandainya dibaca dan membuka detail pesanan terkait.
6. Tombol "Tandai semua dibaca".

**Perilaku:** polling sekitar 30 detik dan saat tab kembali aktif; menandai dibaca langsung mengurangi badge; bila pesanan terkait sudah tidak ada, tautan mengarah ke daftar pesanan.

**State khusus:** kosong "Belum ada notifikasi"; loading dan error mengikuti ketentuan umum.

### 9.12 Profil pelanggan

**Tujuan:** mengelola data akun sendiri.

**Rute:** `/pelanggan/profil`

**Komponen dan fitur:**

1. Kartu identitas: nama, email, nomor HP, role, status akun, dan tanggal daftar.
2. Form ubah nama dan nomor HP dengan validasi, tombol Simpan berstatus loading, dan toast sukses.
3. Email tampil hanya baca (mengikuti kebijakan tim), dengan keterangan singkat.
4. Pintasan ke "Pesanan saya" dan "Notifikasi".
5. Tombol Logout (token dihapus, keranjang lokal tetap ada).
6. (Could) Tautan ke ganti kata sandi dan bagian alamat tersimpan (P13).

**Perilaku:** perubahan nama dan nomor HP tidak mengubah snapshot pada pesanan lama; error validasi tampil per kolom; email duplikat atau input tidak valid ditangani sesuai kode 400 atau 409.

### 9.13 Ganti kata sandi pelanggan (Could)

**Tujuan:** mengganti password sendiri dengan aman.

**Rute:** `/pelanggan/profil/password`

**Komponen dan fitur:**

1. Tiga kolom: password lama, password baru (8 sampai 72 karakter), dan konfirmasi password baru.
2. Tombol tampilkan atau sembunyikan pada tiap kolom.
3. Validasi langsung: kolom wajib, konfirmasi sama, dan password baru tidak boleh sama dengan password lama.
4. Dialog konfirmasi sebelum menyimpan; tombol berstatus loading dan nonaktif.
5. Pesan error bila password lama salah (400); setelah sukses form dikosongkan dan muncul toast.

**Perilaku:** tidak ada reset password lewat email pada versi ini; kebijakan sesi setelah ganti password mengikuti implementasi auth.

### 9.14 Chat pelanggan–pemilik (UI sudah ada, moderasi rencana v3)

**Tujuan:** berkomunikasi dengan pemilik toko seputar produk/pesanan tanpa membagikan kontak pribadi.

**Rute:** `/pelanggan/chat` (opsional: `/pelanggan/chat/:shopSlug` untuk membuka percakapan toko tertentu).

**Komponen dan fitur:**

1. Daftar percakapan per toko: foto/nama toko, pesan terakhir, waktu WIB, badge belum dibaca.
2. Jendela chat teks: riwayat pesan, waktu, pengirim, indikator baca, dan input teks (1–1000 karakter) dengan penghitung.
3. Tombol kirim berstatus loading; pesan yang gagal tidak mengosongkan isian.
4. Banner peringatan moderasi (sekali per percakapan): "Dilarang membagikan kontak pribadi, mengirim gambar/video, atau berkata kasar."
5. Tidak ada tombol lampiran gambar/video/suara/dokumen. Hanya teks.
6. State kosong "Belum ada percakapan" dan tautan ke storefront untuk memulai chat dari halaman toko.
7. Polling ringan (mis. 15–30 detik) dan saat tab kembali aktif.

**Perilaku:** pesan yang mengandung nomor HP/WA atau kata kasar ditolak server dan ditampilkan sebagai toast/inline error berisi pesan sistem; pesan tidak muncul di riwayat. Klik percakapan menandai pesan lawan bicara sudah dibaca.

**State khusus:** 400 `CHAT_CONTACT_BLOCKED`/`CHAT_ABUSE_BLOCKED`/`CHAT_ATTACHMENT_NOT_ALLOWED` menampilkan pesan jelas; 429 menampilkan "Terlalu banyak pesan, coba lagi sebentar"; 403/404 untuk percakapan yang bukan miliknya.

### 9.15 Status pembayaran online Midtrans (rencana v3)

**Tujuan:** memberi kepastian status pembayaran online tanpa mengubah alur status pesanan.

**Rute:** `/pelanggan/pesanan/:id/pembayaran` (bisa juga tampil sebagai panel di detail pesanan).

**Komponen dan fitur:**

1. Ringkasan tagihan: kode pesanan, toko, total, metode pembayaran, dan `paymentStatus` dengan badge warna.
2. Tombol "Bayar sekarang" yang membuka Snap Midtrans (popup/redirect) bila `paymentStatus` masih `belum`/`menunggu`/`gagal`/`expired`.
3. Tombol "Cek status pembayaran" untuk memuat ulang status dari server (polling bertahap).
4. Instruksi bahwa pembayaran online bersifat opsional dan pembayaran manual tetap tersedia sebelum transaksi dibuat.
5. Riwayat singkat status pembayaran (dibuat, menunggu, dibayar/gagal/expired) dengan waktu WIB.
6. Jika Midtrans belum dikonfigurasi, tombol dan opsi online tidak ditampilkan; halaman menjelaskan bahwa pembayaran dilakukan langsung ke toko.

**Perilaku:** setelah pembayaran berhasil, `paymentStatus` menjadi `dibayar` dan pelanggan menerima notifikasi; status pesanan tetap sampai toko memproses. Menutup popup tidak membatalkan pesanan; pelanggan dapat membuka kembali atau membatalkan pesanan selagi `pending`.

**State khusus:** transaksi `expired` menampilkan ajakan membuat transaksi baru; `gagal` menampilkan sebab umum dan tombol coba lagi; pesanan `dibatalkan`/`selesai` tidak menampilkan aksi bayar.

## 10. Kriteria penerimaan dan skenario uji

Fitur dianggap selesai jika seluruh skenario Must di bawah lulus pada **versi yang sudah di-hosting**, bukan hanya di komputer lokal.

| ID | Fitur | Skenario | Hasil yang diharapkan |
| --- | --- | --- | --- |
| T1 | P1 | Registrasi pelanggan dengan data valid | Akun `CUSTOMER` dibuat, token diterbitkan, tidak ada toko, tidak ada verifikasi admin |
| T2 | P1 | Registrasi dengan email yang sudah terdaftar | Respons 409, akun baru tidak dibuat |
| T3 | P1 | Konfirmasi password tidak sama | 400, data tidak tersimpan |
| T4 | P1 | Password kurang dari 8 karakter / format email salah | 400 per kolom |
| T5 | P2 | Login pelanggan dengan data benar | Masuk area pelanggan, token tersimpan |
| T6 | P2 | Login password salah | "Email atau password salah", tidak masuk |
| T7 | P2 | Login akun dinonaktifkan admin | Pesan khusus, tidak masuk; token lama ditolak |
| T8 | P2 | Token pelanggan dipakai endpoint admin/owner/staff | 403 |
| T9 | P2 | Token pelanggan dihapus lalu membuka `/pelanggan/pesanan` | Dialihkan ke `/masuk?next=...`; setelah login kembali ke halaman semula |
| T10 | P2 | Halaman publik tanpa token | `/`, `/toko/:slug`, `/keranjang`, `/masuk`, `/daftar` tetap bisa dibuka |
| T11 | P3 | Membuka beranda tanpa login | Hanya toko `aktif` tampil |
| T12 | P3 | Mencari `q` + halaman 2 | Hanya hasil cocok; meta `page/limit/total` benar |
| T13 | P3 | Toko `nonaktif` dicari | Tidak tampil |
| T14 | P4 | Membuka `/toko/:slug` toko `aktif` | Profil + produk aktif tampil |
| T15 | P4 | Slug tidak ada / toko tidak `aktif` | 404 ramah |
| T16 | P4 | Produk nonaktif / stok habis | Produk nonaktif tidak tampil; stok habis tidak bisa dipesan |
| T17 | P5 | Buka detail produk | Harga, stok, kategori, deskripsi benar; jumlah maks = stok/99 |
| T18 | P6 | Tambah produk ke keranjang tanpa login | Berhasil; `/keranjang` dapat dibuka tanpa login; keranjang grup per toko |
| T19 | P6 | Jumlah > stok / > 99 | Ditolak/dibatasi + peringatan |
| T20 | P6 | Keranjang multi-toko | Checkout per toko terpisah |
| T21 | P7 | Checkout tanpa login | Diarahkan login lalu kembali ke checkout |
| T22 | P7 | Checkout produk stok tidak cukup | 409 + nama produk; keranjang diperbarui; pesanan tidak dibuat |
| T23 | P7 | Checkout toko tidak `aktif` | 409; pesanan tidak dibuat |
| T24 | P7 | Total dimanipulasi dari klien | Server menghitung ulang; total benar |
| T25 | P7 | `fulfillment=antar` tanpa alamat | 400; `ambil` tanpa alamat ok |
| T26 | P7 | Field tambahan tidak dikenal dikirim, termasuk `paymentStatus` atau `customerId` | 400 (`forbidNonWhitelisted`); field checkout resmi harus terdeklarasi DTO |
| T27 | P7 | Checkout sukses | Pesanan `pending` kode `RTS-...`; stok berkurang sekali; riwayat `pending`; notifikasi toko; keranjang grup dikosongkan; snapshot produk/harga |
| T28 | P7 | Klik kirim dua kali | Tidak membuat pesanan ganda |
| T29 | P7 | Halaman konfirmasi pesanan | Kode, total, instruksi bayar di luar sistem tampil |
| T30 | P8 | Pesanan saya | Hanya pesanan milik pelanggan; filter/pencarian/pagination benar; status benar |
| T31 | P8 | Detail pesanan | Item snapshot, total, tujuan, pembayaran, timeline benar |
| T32 | P8 | Mengubah ID pesanan di URL ke pesanan orang lain | 403/404; data tidak tampil |
| T33 | P9 | Batalkan pesanan `pending` miliknya | `dibatalkan`; `cancelledAt`; riwayat; **stok kembali sekali**; tidak ada pemasukan; notifikasi toko |
| T34 | P9 | Batalkan pesanan `diproses`/`selesai`/`dibatalkan` | 409; status tidak berubah; stok tidak berubah |
| T35 | P9 | Batalkan pesanan orang lain | 403/404 |
| T36 | P9 | Klik batalkan dua kali | Tidak mengembalikan stok dua kali |
| T37 | P10 | Pesanan dibuat | Notifikasi pelanggan (konfirmasi) + notifikasi toko |
| T38 | P10 | Toko `diproses`/`selesai`/`dibatalkan` | Notifikasi pelanggan muncul; badge; tandai dibaca; tautan pesanan |
| T39 | P11 | Ubah nama/HP profil | Tersimpan; pesanan lama tidak berubah |
| T40 | P11 | Ubah profil orang lain / role | 403/404; role tidak bisa diubah pelanggan |
| T41 | Semua | Buka semua halaman pada layar ponsel 390 px | Aksi Must tetap dapat dilakukan; layout rapi |
| T42 | Semua | Pelanggan membuka rute panel toko/admin langsung | Ditolak/dialihkan; data tidak tampil |
| T43 | Semua | Logout lalu token lama dipakai | 401; tidak ada akses |
| T44 | P16 | Checkout memilih pembayaran online saat Midtrans belum dikonfigurasi | Opsi online tidak tampil/400; tidak ada transaksi; pembayaran manual tetap bisa |
| T45 | P16 | Membuat transaksi online dengan pesanan valid | `snapToken`/`redirectUrl` dikembalikan; nominal = total server; `paymentStatus = menunggu` |
| T46 | P16 | Webhook Midtrans `settlement` valid dikirim dua kali | `paymentStatus = dibayar`; pengiriman kedua tidak menggandakan efek (idempoten) |
| T47 | P16 | Webhook dengan signature salah atau nominal tidak cocok | 400/401; status pembayaran tidak berubah |
| T48 | P16 | Pesanan dibatalkan sebelum/sesudah dibayar online | Sebelum bayar: transaksi di-expire/cancel. Sesudah bayar: refund manual di dashboard; status pesanan sesuai aturan batal |
| T49 | P17 | Kirim pesan teks normal di chat | Tersimpan, tampil di kedua sisi, unread count benar |
| T50 | P17 | Kirim nomor HP/WA dalam berbagai format (spasi, `+62`, `nol delapan`) | 400 `CHAT_CONTACT_BLOCKED`; pesan tidak tersimpan; pesan sistem tampil |
| T51 | P17 | Kirim kata kasar/ancaman/pelecehan | 400 `CHAT_ABUSE_BLOCKED`; pesan tidak diteruskan; tercatat di log moderasi |
| T52 | P17 | Kirim field lampiran gambar/video/dokumen atau tombol lampiran | 400 `CHAT_ATTACHMENT_NOT_ALLOWED`; tidak ada tombol lampiran |
| T53 | P17 | Membuka/mengirim ke percakapan milik pelanggan lain | 403/404; data tidak tampil |
| T54 | P17 | Kode pesanan `RTS-...` atau angka stok dikirim di chat | Tidak salah diblokir sebagai nomor telepon |
| T55 | P17 | Kirim pesan melebihi rate limit | 429; pesan tidak tersimpan |
| T56 | P16/P17 | Token pelanggan dipakai webhook/endpoint pemilik, atau sebaliknya | 401/403 sesuai peran |

## 11. Spesifikasi API

### 11.1 Konvensi

- Backend NestJS memakai global prefix **`/api`**; path di bawah ditulis relatif (mis. `POST /orders` = `POST /api/orders`).
- Endpoint publik storefront tidak memerlukan token; endpoint pelanggan memerlukan header `Authorization: Bearer <token>` dengan **role `CUSTOMER`**; `customerId` selalu dari token.
- Endpoint auth publik pelanggan: `POST /auth/register-customer`, `POST /auth/login`; endpoint pengguna: `GET /auth/me`. `POST /auth/login` target mengizinkan role `CUSTOMER`.
- Endpoint admin/owner/staff tidak dapat diakses token pelanggan (403).
- Format respons sukses `{ "data": ..., "meta": ... }`; daftar `meta` berisi `page`, `limit`, `total`.
- Format respons error `{ "statusCode": 400, "message": "...", "errors": [...] }`.
- Kode error: 400 data tidak valid; 401 belum login/token tidak valid/sesi berakhir; 403 role tidak diizinkan/akun nonaktif; 404 tidak ditemukan atau di luar cakupan; 409 konflik (status pesanan tidak valid, stok tidak mencukupi, email duplikat, toko tidak `aktif`, kode pesanan, aksi pada pesanan final); 429 rate limit login.
- Parameter daftar umum: `page` (default 1), `limit` (default 10, maksimal 50), `q`.
- ValidationPipe global `whitelist` + `forbidNonWhitelisted` + `transform`: field request harus terdeklarasi di DTO; field tak dikenal -> 400.
- Semua nominal bilangan bulat rupiah; semua waktu UTC di database, output WIB; `shopSlug`, `productId`, `orderId` dipakai sesuai kontrak; `customerId` tidak diterima dari klien.

### 11.2 Daftar endpoint

**Status kolom:** `Ada` = sudah tersedia di backend saat ini; `Target` = perlu ditambahkan/disesuaikan sesuai PRD.

| Status | Metode | Path | Fungsi | Request utama | Respons sukses | Error |
| --- | --- | --- | --- | --- | --- | --- |
| Ada | POST | `/auth/login` | Login (target: izinkan `CUSTOMER`) | body: email, password | 200: accessToken, user | 400, 401, 403, 429 |
| Ada | GET | `/auth/me` | Data pengguna login | token | 200: user | 401, 403 |
| Target | POST | `/auth/register-customer` | Registrasi pelanggan | body: name, email, phone, password, confirmPassword | 201: accessToken, user | 400, 409 |
| Target | PATCH | `/auth/me` | Ubah profil pelanggan (nama/HP; kebijakan email) | token + body | 200: user | 400, 401, 403, 409 |
| Target | PATCH | `/auth/me/password` | Ganti kata sandi pelanggan (Could) | token + body: currentPassword, newPassword, confirmPassword | 200 | 400, 401, 403 |
| Ada | GET | `/public/shops` | Daftar toko `aktif` | query: q, page, limit | 200: data + meta | - |
| Ada | GET | `/public/shops/:slug` | Detail toko + produk aktif | path: slug | 200: shop | 404 |
| Ada | GET | `/public/categories` | Kategori aktif global | - | 200: data | - |
| Target | GET | `/public/shops/:slug/products/:id` | Detail produk publik (opsional) | path | 200: product | 404 |
| Target | GET | `/public/products` | Cari produk lintas toko (Could, P15) | query: q, category, page, limit | 200: data + meta | 400 |
| Ada | POST | `/orders` | Buat pesanan `pending` (role `CUSTOMER`) | body: shopSlug, items[]{productId, quantity}, **target** + fulfillment, address, note, paymentMethod | 201: pesanan + item + kode | 400, 401, 403, 409 |
| Target | GET | `/orders/me` | Daftar pesanan pelanggan | query: status, from, to, q, page, limit | 200: data + meta | 401, 403 |
| Target | GET | `/orders/me/:id` | Detail pesanan pelanggan | path: id | 200: pesanan, item, riwayat | 401, 403, 404 |
| Target | PATCH | `/orders/me/:id/cancel` | Batalkan pesanan pelanggan selagi `pending` | body: cancelReason (opsional, <=300) | 200: pesanan `dibatalkan` | 401, 403, 404, 409 |
| Target | POST | `/orders/me/:id/reorder` | Pesan ulang ke keranjang (Could) | path: id | 200 | 400, 404, 409 |
| Target | GET | `/notifications` | Notifikasi pelanggan | query: unreadOnly, page, limit | 200: data + meta | 401, 403 |
| Target | PATCH | `/notifications/:id/read` | Tandai satu dibaca | path: id | 200 | 403, 404 |
| Target | PATCH | `/notifications/read-all` | Tandai semua dibaca | - | 200 | 401, 403 |
| Target | GET/POST/PATCH/DELETE | `/me/addresses...` | Alamat tersimpan (Could) | - | - | 400, 401, 403, 404 |
| Ada (dasar) | GET/POST | `/customer/chat/conversations`, `/customer/chat/shops/:slug/conversation`, `/customer/chat/conversations/:id/messages` | Chat pelanggan (teks) | token; body teks | 200/201: percakapan/pesan | 400, 401, 403, 404, 429 |
| Ada (dasar) | GET/POST | `/owner/chat/conversations`, `/owner/chat/conversations/:id/messages` | Chat pemilik (teks) | token; body teks | 200/201: percakapan/pesan | 400, 401, 403, 404, 429 |
| Target (v3) | POST | `/orders/me/:id/payment` | Buat transaksi Midtrans Snap | token | 201: `snapToken`, `redirectUrl`, `paymentStatus` | 400, 401, 403, 404, 409 |
| Target (v3) | GET | `/orders/me/:id/payment` | Status pembayaran pesanan | token | 200: payment | 401, 403, 404 |
| Publik (v3) | POST | `/payments/midtrans/notification` | Webhook notifikasi Midtrans | body notifikasi + signature | 200 | 400, 401 |

**Catatan `POST /orders`:**

- `CreateOrderDto` saat ini sudah mendeklarasikan `shopSlug`, `items[{productId, quantity}]`, `fulfillment`, `address`, `note`, dan `paymentMethod`. Sisa target: `address` wajib (10–300 karakter) saat `fulfillment = antar`, `paymentMethod` dibatasi nilai yang disepakati, dan `paymentStatus` tetap tidak diterima dari klien (400).
- Service masih membaca `(dto as any).paymentStatus`; ini harus dihapus agar `paymentStatus` selalu diisi server `belum` (hanya toko yang boleh mengubahnya). Default lain: `fulfillment = 'ambil'`, `paymentMethod = 'Transfer Bank'`, `address`/`note` null.
- `quantity` bilangan bulat 1 sampai 99 per produk (`ArrayMinSize(1)`).
- Pembuatan pesanan dalam satu transaksi; stok diperiksa ulang; kode `RTS-YYYYMMDD-XXXX`; snapshot `customerName`, `customerPhone`, `productName`, `unitPrice`; notifikasi `order_new` ke pemilik + staf aktif toko; `customerId` dari token.

**Catatan pembayaran Midtrans (v3, rencana):**

- Endpoint pembuatan transaksi dan webhook hanya aktif bila `MIDTRANS_SERVER_KEY` (dan kredensial terkait) tersedia; tanpa konfigurasi, opsi online ditolak 400 dan disembunyikan di UI.
- `order_id` Midtrans harus unik per percobaan transaksi; gunakan kode pesanan atau kode pesanan + suffix (mis. `RTS-20261208-AB12-1`). Nominal `gross_amount` diambil dari `orders.total` (integer rupiah).
- Webhook memverifikasi `signature_key = SHA512(order_id + status_code + gross_amount + serverKey)`; payload mentah disimpan untuk audit; pengiriman ulang Midtrans harus aman (idempotensi berdasarkan `transaction_id` dan status).
- Status pembayaran tidak mengubah status pesanan; transisi status pesanan tetap mengikuti bagian 7.2.

**Catatan chat dan moderasi (rencana v3):**

- Endpoint chat yang ada hanya menerima `{ body: string }`; global `whitelist` + `forbidNonWhitelisted` membuat field `image`, `video`, `file`, `attachment`, dan sejenisnya otomatis 400.
- Sebelum pesan disimpan, backend menjalankan normalisasi teks lalu deteksi kontak pribadi (pola nomor HP/WA, kata kunci `wa`/`whatsapp`/`hubungi`, dan variasi angka) serta daftar kata kasar. Pesan yang melanggar tidak dibuat sebagai `ChatMessage`.
- Balasan error pelanggaran: `400` dengan `message` dan `code` `CHAT_CONTACT_BLOCKED`, `CHAT_ABUSE_BLOCKED`, atau `CHAT_ATTACHMENT_NOT_ALLOWED`. Pesan sistem ditampilkan sebagai toast/inline.
- Setiap pelanggaran dicatat ke `chat_moderation_logs`; potongan pesan di-log dalam bentuk tersamarkan. Rate limit pesan 20/menit/pengguna.

## 12. Model data yang dipakai pelanggan

Pelanggan memakai model yang sudah ada; tidak perlu tabel baru untuk versi Must (tabel tambahan hanya untuk Could).

| Tabel | Kolom utama | Dipakai untuk |
| --- | --- | --- |
| `users` | id, name, email (unik), passwordHash, phone, avatarColor, role (`CUSTOMER` default), isActive, createdAt, updatedAt | Akun pelanggan, profil, login |
| `shops` | id, name, slug (unik), description, address, phone, photoUrl, status (`aktif`...), ... | Storefront; hanya `aktif` tampil/dipesan |
| `categories` | id, name, slug, isActive | Filter kategori |
| `products` | id, shopId, categoryId, name, description, price, stock, stockUnit, minStock, isActive, ... | Katalog, harga, stok, validasi checkout |
| `orders` | id, code, shopId, customerId, customerName, customerPhone, fulfillment, address, note, paymentMethod, paymentStatus, total, status, cancelReason, completedAt, cancelledAt, source, createdAt, updatedAt | Pesanan pelanggan, detail, pembatalan; `source = 'storefront'`; indeks `orders(customerId)`, `orders(customerId, createdAt)`... |
| `order_items` | id, orderId, productId, productName, quantity, unitPrice, note | Snapshot item; produk yang dihapus tidak menghapus riwayat |
| `order_status_histories` | id, orderId, fromStatus, toStatus, note, changedById, createdAt | Timeline; `changedById` pelanggan saat `pending -> dibatalkan` oleh pelanggan |
| `stock_movements` | id, shopId, productId, orderId, type, delta, stockBefore, stockAfter, reason, actorId, createdAt | `OUT` saat pesanan dibuat; pengembalian saat dibatalkan; `actorId` = customerId saat pelanggan membatalkan |
| `notifications` | id, userId, shopId, type, title, message, data, isRead, createdAt | Notifikasi pelanggan; `userId` = customerId |
| `payments` (rencana v3) | id, orderId (unik), provider, midtransOrderId, snapToken, transactionId, method, status, grossAmount, paidAt, expiredAt, rawPayload, createdAt, updatedAt | Transaksi Midtrans; dipakai halaman status pembayaran |
| `chat_conversations`, `chat_messages` (Ada) | Conversation: id, shopId, customerId, customerLastReadAt, ownerLastReadAt, lastMessageAt; ChatMessage: id, conversationId, senderId, body, createdAt | Chat pelanggan–pemilik; hanya teks |
| `chat_moderation_logs` (rencana v3) | id, conversationId, senderId, type, excerpt, createdAt | Audit pelanggaran kontak/kata kasar/lampiran |

**Catatan model:**

- Role `CUSTOMER` sudah ada di enum `UserRole` dan default `@default(CUSTOMER)`, tetapi tidak ada endpoint membuatnya / mengizinkan login.
- `orders.customerId` nullable di schema, tetapi untuk pelanggan selalu diisi dari token; snapshot `customerName`/`customerPhone` melindungi riwayat.
- `fulfillment`, `paymentMethod`, `paymentStatus` saat ini `String`; konstrain nilai (`ambil`/`antar`, `tunai`/`transfer`, `belum`/...) di DTO/aplikasi sesuai keputusan tim.
- Order status enum `pending`, `diproses`, `selesai`, `dibatalkan`; kolom `cancelReason`, `cancelledAt`, `completedAt`.
- Indeks yang sudah ada: `orders(customerId)`, `orders(customerId, createdAt)`, `orders(shopId, status, createdAt)`, `notifications(userId, isRead, createdAt)`, `users(email)` unik, `shops(slug)` unik, `products(shopId, isActive)`, `order_status_histories(orderId, createdAt)`, `stock_movements(productId, createdAt)`.
- P13 alamat tersimpan (Could) memerlukan tabel baru `customer_addresses`.
- Pemasukan otomatis `FinanceTransaction` saat `selesai` adalah wewenang toko, tidak ditampilkan pelanggan.
- **Pembayaran (v3):** `orders.paymentStatus` tetap `String`; nilai yang disepakati: `belum`, `menunggu`, `dibayar`, `gagal`, `expired`, `refund`. Tabel `payments` menyimpan detail transaksi Midtrans dan payload webhook terakhir; `orderId` unik mencegah dua transaksi aktif untuk satu pesanan (transaksi lama di-expire saat membuat yang baru).
- **Chat (v3):** model `Conversation` dan `ChatMessage` sudah ada (teks). Tambahan `chat_moderation_logs` bersifat audit dan tidak diakses pelanggan. `ChatMessage` tidak menyimpan pesan yang diblokir. Lampiran tidak memiliki kolom karena tidak didukung.
- `Payment` (v3) dan `ChatModerationLog` (v3) memerlukan migrasi Prisma baru; belum ada di schema saat ini.

## 13. Kebutuhan non-fungsional

| Aspek | Kebutuhan |
| --- | --- |
| Keamanan | Password hash bcrypt. JWT 8 jam. Rate limit login 10/menit/IP. `helmet`. CORS hanya domain frontend. Semua input DTO `whitelist` + `forbidNonWhitelisted`. Secret hanya env. Tidak ada secret di repo. |
| Isolasi data | `customerId` dari token; pelanggan hanya baca/ubah data sendiri; pesanan orang lain 403/404; tidak ada bocor kontak pelanggan lain; admin hanya nama. |
| Otorisasi | Role `CUSTOMER` + `isActive` diperiksa backend setiap permintaan, bukan hanya menyembunyikan menu; endpoint publik terpisah. |
| Konsistensi data | Pembuatan pesanan, pengecekan stok, pengurangan stok, pembatalan + pengembalian stok, riwayat status dalam transaksi database; anti double-submit; tidak ada pesanan setengah jadi; kode pesanan unik. |
| Performa | Halaman < 3 detik saat backend aktif; pagination; query terindeks; polling notifikasi ringan; kerangka loading; ping `GET /health`. |
| Ketersediaan | Backend gratis bisa tertidur; `GET /health`; state loading jelas; catatan README. |
| Kegunaan | Bahasa Indonesia; pesan error jelas; konfirmasi aksi berisiko; format Rupiah + WIB; label form; klik minimal; mobile 390 px. |
| Tampilan | Konsisten dengan panel lain; responsif mobile/tablet/desktop; kontras cukup; placeholder foto; aksesibilitas dasar (label, fokus, keyboard). |
| Kompatibilitas | Chrome, Edge, Firefox, Safari terbaru + browser ponsel Android/iOS. |
| Privasi | Data minimum; kontak pelanggan hanya untuk pesanan; tidak ada ekspor data pribadi pelanggan ke publik; notifikasi tidak membocorkan data orang lain. |
| Pemeliharaan | Struktur modul NestJS (auth, storefront, orders, notifications); Swagger; seeding idempoten; frontend halaman pelanggan modular. |
| Keamanan pembayaran (rencana v3) | `serverKey` Midtrans hanya di backend; webhook diverifikasi signature; nominal dari server; idempotensi webhook; tidak ada kredensial di repo/frontend. |
| Moderasi chat (rencana v3) | Blokir kontak pribadi, kata kasar, dan lampiran sebelum disimpan; log audit; rate limit; pesan blokir tidak diteruskan; berlaku dua arah. |

## 14. Data seeding untuk demo

Juri harus bisa mencoba semua alur pelanggan tanpa menyiapkan data sendiri. Seeding mencakup:

| Data | Jumlah | Keterangan |
| --- | --- | --- |
| Akun pelanggan | 2 | Role `CUSTOMER`, aktif; satu dengan pesanan, satu kosong; kredensial demo di README |
| Akun pelanggan nonaktif | 1 | Uji login ditolak |
| Toko `aktif` | >= 3 | Dengan produk, foto, kategori; untuk menelusuri + checkout |
| Toko `nonaktif`/`pending` | 1 | Tidak tampil di storefront |
| Kategori | 6 | Mengikuti seeding admin |
| Produk | Sekitar 20 | Harga/stok valid; termasuk stok menipis + stok habis; produk nonaktif |
| Pesanan milik pelanggan demo | 4 | Satu tiap status `pending`, `diproses`, `selesai`, `dibatalkan`; item snapshot; riwayat; satu `pending` untuk uji pembatalan |
| Notifikasi pelanggan | 4 | Campuran belum/sudah dibaca |
| Riwayat stok | - | `OUT` pesanan + pengembalian pembatalan + pesanan `selesai` |
| Percakapan chat demo (rencana v3) | 1–2 | Satu percakapan pelanggan demo dengan toko `aktif`, berisi pesan dua arah; satu contoh pesan yang diblokir tidak masuk riwayat |
| Log moderasi chat demo (rencana v3) | 1–2 | Contoh pelanggaran `contact`/`abuse` untuk audit |
| Transaksi Midtrans sandbox (rencana v3) | 1 | Hanya jika kredensial sandbox tersedia; tidak wajib untuk demo manual |

Kredensial akun demo dicantumkan di README; seeding idempoten dan dijalankan otomatis saat deploy awal; data toko hanya `aktif` yang bisa dipesan.

## 15. Rencana pengerjaan, risiko, dan keputusan tim

### 15.1 Urutan pengerjaan yang disarankan

**Backend dulu (menutup kesenjangan bagian 1.3):**

| Tahap | Pekerjaan | Bergantung pada |
| --- | --- | --- |
| B1 | Izinkan role `CUSTOMER` login + `POST /auth/register-customer` | Modul auth, RBAC, schema |
| B2 | Lengkapi `CreateOrderDto` (fulfillment, address, note, paymentMethod; `paymentStatus` diisi server, bukan dari klien) sesuai `whitelist` | `POST /orders` |
| B3 | `GET /orders/me`, `GET /orders/me/:id` | Order model |
| B4 | `PATCH /orders/me/:id/cancel` (`pending -> dibatalkan`, stok sekali, tidak ada pemasukan, notifikasi) | Transaksi + stok + notifikasi |
| B5 | Notifikasi pelanggan + endpoint `/notifications...` | Modul notifikasi |
| B6 | Profil pelanggan `PATCH /auth/me`, ganti password (Could) | Auth |
| B7 | `GET /public/products` pencarian produk lintas toko (Could) | Modul storefront |
| B8 | Pembayaran online Midtrans: tabel `payments`, pembuatan transaksi Snap, webhook + signature, status pembayaran (rencana v3) | B2, kredensial Midtrans |
| B9 | Moderasi chat: normalisasi teks, deteksi kontak/abuse, larangan lampiran, log moderasi, rate limit (rencana v3) | Modul chat |

**Frontend (membuat halaman UI role pelanggan — tahap berikutnya):**

| Tahap | Pekerjaan | Bergantung pada |
| --- | --- | --- |
| F1 | Area `/pelanggan`, routing, proteksi rute role `CUSTOMER`, shared login redirect | B1 |
| F2 | Beranda/storefront, halaman toko, detail produk (publik) | `/public/*` |
| F3 | Keranjang lokal per toko | F2 |
| F4 | Checkout + konfirmasi pesanan | B2, B3 |
| F5 | Pesanan saya + detail + pembatalan | B3, B4 |
| F6 | Notifikasi | B5 |
| F7 | Profil, ganti password, alamat tersimpan (Could) | B6 |
| F7b | Pencarian produk lintas toko (Could) | B7 |
| F10 | Opsi dan status pembayaran online Midtrans (rencana v3) | B8 |
| F11 | Chat dengan banner/peringatan moderasi dan tanpa lampiran (rencana v3) | B9 |
| F8 | State, responsif 390 px, aksesibilitas, konsistensi visual | Semua |
| F9 | Uji skenario T1-T56 pada versi hosting | Semua |

### 15.2 Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Customer tidak bisa login (kondisi saat ini) | Fitur pelanggan tidak bisa diuji | Ubah `POST /auth/login` mengizinkan `CUSTOMER`; tambah registrasi pelanggan |
| Field checkout ditolak `forbidNonWhitelisted` | Checkout tujuan/alamat gagal | Lengkapi `CreateOrderDto`; sinkronkan DTO dan service |
| Stok tidak sinkron konkuren | Stok negatif / overselling | Transaksi DB, cek stok saat create + cancel, uji konkuren |
| Pembatalan ganda mengembalikan stok dua kali | Stok salah | Cek status dalam transaksi; 409; idempotensi |
| Total dimanipulasi klien | Kerugian toko/pelanggan | Hitung server; snapshot harga |
| Data pelanggan bocor | Privasi | `customerId` dari token; scope query; 403/404; data minimum |
| Keranjang hilang | Pengalaman buruk | `localStorage`; validasi ulang saat checkout |
| Backend tertidur | Halaman lambat | `/health`, ping, loading state, README |
| Scope terlalu besar | Fitur Must tidak selesai | Kerjakan Must dulu; tunda Could (P12-P15, notifikasi reminder) |
| Tidak ada pembayaran sistem disalahpahami | Ekspektasi salah | UI + PRD tegas: bayar langsung ke toko; `paymentStatus` hanya catatan |
| Tampilan hanya desktop | Pelanggan ponsel tidak nyaman | Mobile-first; uji 390 px |
| Pelanggan menandai pesanan sendiri sebagai lunas | Data pembayaran tidak tepercaya | `paymentStatus` tidak ada di DTO pelanggan; server mengisi `belum`; hanya toko yang mengubahnya |
| UI memakai template atau bernuansa promosi | Melanggar rulebook (larangan template dan promosi), nilai berkurang | UI dibuat sendiri; tanpa banner iklan; teks bersifat informatif |
| Rute publik tercampur dengan area login | Keranjang atau login tidak bisa dibuka tanpa token | Ikuti peta rute 9.0; uji T9, T10, T18 |
| Pencarian produk lintas toko tidak tersedia | Pelanggan harus membuka toko satu per satu | Metrik dibatasi pada pencarian di dalam toko; P15 sebagai Could |
| Midtrans belum disetup/kredensial salah | Opsi pembayaran online gagal dipakai | Sembunyikan opsi online bila env kosong; manual tetap default; aktifkan setelah sandbox siap |
| Webhook tidak terkirim/duplikat | Status pembayaran tidak sinkron | Verifikasi signature, idempotensi, endpoint cek status, rekonsiliasi manual di dashboard |
| Moderasi salah blokir (false positive) | Pesan wajar ikut diblokir | Normalisasi teks + pengecualian kode pesanan; pesan error jelas; log untuk evaluasi |
| Pengguna mengakali filter kontak | Kontak pribadi tetap lolos | Normalisasi berlapis (leetspeak, spasi, angka tersamar), kata kunci, dan review log |
| Lampiran/gambar disalahgunakan | Konten tidak pantas tersebar | Tolak field lampiran di DTO dan sembunyikan tombol lampiran di UI |

### 15.3 Keputusan tim

1. **Pembayaran di luar sistem.** Tidak ada payment gateway, escrow, verifikasi pembayaran otomatis, atau pengembalian dana. `paymentMethod` + `paymentStatus` hanya catatan; pembayaran langsung pelanggan-ke-toko.
2. **Satu pesanan satu toko.** Keranjang multi-toko dipisah menjadi pesanan `pending` terpisah per toko; kode `RTS-YYYYMMDD-XXXX`.
3. **Pembatalan pelanggan hanya selagi `pending`.** Setelah `diproses`, pelanggan tidak bisa membatalkan; `selesai`/`dibatalkan` final. Alasan tidak wajib untuk pelanggan (wajib pemilik/staf).
4. **Stok dikurangi saat pesanan dibuat, dikembalikan sekali saat dibatalkan.** Tidak boleh negatif; transaksi DB; snapshot produk/harga.
5. **Total dihitung server.** Nominal integer rupiah; harga saat pesanan dibuat; WIB.
6. **Notifikasi hanya di dalam aplikasi.** Pelanggan diberi tahu perubahan pesanannya; tidak ada email/WhatsApp.
7. **Registrasi pelanggan publik, tanpa verifikasi admin.** Role `CUSTOMER`; email unik; bcrypt; tidak membuat toko.
8. **Isolasi data pelanggan.** `customerId` dari token; hanya data sendiri; kontak tidak tampil ke publik.
9. **Halaman publik vs area pelanggan.** Storefront bisa dibuka tanpa login; login wajib untuk checkout, pesanan, notifikasi, profil. Shared login mengarahkan sesuai role.
10. **Tidak ada ulasan/rating, promo/voucher, wishlist, chat, kurir, pembayaran online, aplikasi native** pada versi ini.
11. **Keranjang disimpan lokal** di perangkat; tidak ada keranjang server; validasi ulang saat checkout.
12. **Konsistensi dengan PRD lain.** Aturan status pesanan, stok, keuangan, token 8 jam, rate limit, format respons, dan bahasa Indonesia sama dengan PRD Admin, Pemilik UMKM, dan Staf/Kasir.
13. **Rute dan login.** Storefront publik di `/`, satu halaman login bersama di `/masuk`, dan halaman yang bisa dipakai tanpa login tidak berada di bawah `/pelanggan` (peta rute di bagian 9.0).
14. **Pencarian produk.** Pencarian produk pada versi ini hanya di dalam halaman toko; pencarian lintas toko menjadi fitur Could (P15) dan memerlukan endpoint baru.
15. **Status pembayaran.** `paymentStatus` tidak dikirim oleh pelanggan; server mengisinya `belum` dan hanya toko yang dapat mengubahnya.
16. **Pembayaran online opsional (rencana v3).** Pembayaran manual tetap default. Midtrans Snap dipakai untuk pembayaran online; status pembayaran terpisah dari status pesanan dan perubahan status pesanan tetap wewenang toko.
17. **Pembayaran tidak mengubah status pesanan.** Kesuksesan pembayaran hanya mengubah `paymentStatus` menjadi `dibayar` dan mengirim notifikasi; pemrosesan tetap mengikuti alur pemilik/staf.
18. **Chat hanya teks dengan moderasi.** Kontak pribadi (HP/WA), kata kasar/pelecehan, serta gambar/video/dokumen diblokir; pesan yang diblokir tidak disimpan/diteruskan dan dicatat untuk audit.

## Catatan revisi (versi 2)

- Ejaan "menelusari" diperbaiki menjadi "menelusuri" di seluruh dokumen.
- Bagian 1.3 ditandai sebagai catatan sementara dan perlu diperbarui setelah backend B1 sampai B6 selesai.
- Bagian 9 ditulis ulang: ditambah peta rute dan aturan akses (9.0), rute publik dipisah dari area `/pelanggan`, satu halaman login bersama `/masuk`, dan setiap halaman memiliki minimal 5 fitur beserta perilaku dan state.
- `paymentStatus` dikeluarkan dari DTO pelanggan; server mengisinya `belum` (bagian 1.3, P7, 11.2, 15, T26).
- Pencarian produk lintas toko ditambahkan sebagai fitur Could (P15, endpoint `GET /public/products`, tahap B7 dan F7b); metrik "Menemukan produk" disesuaikan.
- Nomor skenario uji dirapikan menjadi berurutan T1 sampai T43; T9, T10, T18, dan T26 diperbarui.
- Ditambahkan catatan sinkronisasi token 8 jam dan rate limit 10 per menit dengan PRD Admin.
- Ditambahkan risiko rulebook (template dan promosi), rute, dan pencarian produk; keputusan tim 13 sampai 15.
- Kalimat hak akses "Membuat pesanan" dan lingkup "pesanan manual" diperjelas.

## Catatan revisi (versi 3, rencana)

- Menambahkan **P16 Pembayaran online via Midtrans** (rencana v3): metode pembayaran online opsional, tabel `payments`, pembuatan transaksi Snap, webhook dengan verifikasi signature, idempotensi, dan pemisahan `paymentStatus` dari status pesanan. Pembayaran manual tetap default dan opsi online disembunyikan sampai Midtrans dikonfigurasi.
- Menambahkan **P17 Chat pelanggan–pemilik dengan moderasi privasi** (rencana v3): chat hanya teks, blokir nomor HP/WhatsApp/kontak pribadi, blokir kata kasar/pelecehan, larangan lampiran gambar/video/dokumen, pesan sistem, log moderasi, dan rate limit. Endpoint chat dasar dan UI `/pelanggan/chat` yang sudah ada tetap dipakai.
- Memperbarui bagian 2 (metrik), 4.1/4.2 (lingkup), 5 (fitur P16–P17), 6 (spesifikasi P16–P17), 7 (aturan bisnis 21–27 dan 7.3 transisi status pembayaran), 9.0 (rute chat dan status pembayaran), 9.14–9.15 (UI), 10 (T44–T56), 11.2 (endpoint chat/Midtrans), 12 (model `payments` dan `chat_moderation_logs`), 13 (keamanan/moderasi), 14 (seed chat/payment), dan 15 (tahap B8–B9, F10–F11, risiko, keputusan 16–18).
- Kedua fitur ditandai **rencana v3** karena Midtrans belum disetup dan moderasi chat belum diimplementasikan; PRD v2 tetap menjadi acuan fitur Must yang sedang dikerjakan.
