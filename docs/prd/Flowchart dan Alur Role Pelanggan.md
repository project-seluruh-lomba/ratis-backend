# Flowchart dan Alur Role Pelanggan

Dokumen pendamping `PRD_Ratis_Role_Pelanggan_v2.md`. Semua diagram ditulis dengan **Mermaid** sehingga bisa dirender di GitHub, VS Code (ekstensi Mermaid), atau mermaid.live. Alur mengikuti keputusan tim pada bagian 15.3 PRD Role Pelanggan.

Dokumen ini fokus pada apa yang dilakukan pelanggan. Keputusan admin, pemilik UMKM, dan staf hanya ditampilkan sebagai batas alur, bukan sebagai aksi yang bisa dilakukan pelanggan. Batas tanggung jawab antar role dijelaskan di bagian 2. Fitur berlabel **Could** bersifat opsional; **target** berarti backend perlu ditambah sesuai bagian 1.3 dan 11 PRD Role Pelanggan.

## Daftar diagram

| No | Diagram | Fitur PRD |
| --- | --- | --- |
| 1 | Peta navigasi halaman pelanggan | Semua |
| 2 | Batas tanggung jawab pelanggan, pemilik, staf, dan admin | Semua |
| 3 | Registrasi pelanggan | P1 |
| 4 | Login dan logout | P2 |
| 5 | Status akun pelanggan | P2, bagian 7.1 |
| 6 | Jelajah toko publik | P3 |
| 7 | Halaman toko dan detail produk | P4, P5 |
| 8 | Keranjang | P6 |
| 9 | Checkout per toko | P7 |
| 10 | Urutan interaksi pembuatan pesanan | P7 |
| 11 | Konfirmasi pesanan | P7, P8 |
| 12 | Riwayat pesanan pelanggan | P8 |
| 13 | Detail pesanan pelanggan | P8 |
| 14 | Transisi status pesanan | P8, P9, bagian 7.2 |
| 15 | Pembatalan pesanan pelanggan dan pengembalian stok | P9 |
| 16 | Pembayaran di luar sistem | P7, bagian 8.7 |
| 17 | Notifikasi pelanggan | P10 |
| 18 | Profil pelanggan, ganti kata sandi, alamat tersimpan | P11, P12, P13 (Could) |
| 19 | Pesan ulang | P14 (Could) |
| 20 | Aturan lintas alur | Semua |

## 1. Peta navigasi halaman pelanggan

```mermaid
flowchart TD
    PUB(["Halaman publik tanpa login"]) --> BER["Beranda / Storefront"]
    PUB --> LOGIN["Login pelanggan"]
    PUB --> REG["Registrasi pelanggan"]
    BER --> TOKO["Halaman toko"]
    TOKO --> PROD["Detail produk"]
    PROD --> KER["Keranjang"]
    BER --> KER
    KER --> CO["Checkout per toko"]
    CO --> KONF["Konfirmasi pesanan"]
    LOGIN --> AREA(["Area pelanggan"])
    REG --> AREA
    KONF --> AREA
    AREA --> PES["Pesanan saya"]
    PES --> PD["Detail pesanan"]
    AREA --> NOT["Notifikasi"]
    AREA --> PR["Profil saya"]
    AREA --> KER
    PD --> KER
```

Catatan:

- **Halaman publik** (tanpa login): beranda/storefront `/`, halaman toko, detail produk, kategori, keranjang, login, registrasi. Storefront hanya menampilkan toko `aktif`. **Halaman publik tidak berada di bawah `/pelanggan`.**
- **Rute** mengikuti peta rute PRD bagian 9.0: `/` storefront; `/masuk` **satu halaman login bersama untuk semua role**; `/daftar` registrasi pelanggan; `/toko/:slug`; `/toko/:slug/produk/:id`; `/keranjang`; `/pelanggan/checkout/:shopSlug`; `/pelanggan/pesanan/:id/konfirmasi`; `/pelanggan/pesanan`; `/pelanggan/pesanan/:id`; `/pelanggan/notifikasi`; `/pelanggan/profil`; `/pelanggan/profil/password` (Could).
- **Area pelanggan** `/pelanggan/...` proteksi rute role `CUSTOMER`. Membuka rute `/pelanggan/...` tanpa token dialihkan ke `/masuk?next=<rute asal>`; setelah login kembali ke `next`. Token role lain dialihkan ke area rolenya; token pelanggan tidak bisa membuka panel admin/pemilik/staf. Menu panel toko tidak pernah muncul di area pelanggan.
- Frontend saat ini belum memiliki halaman pelanggan; saat ini rute `/` mengarah ke login staf. Diagram ini adalah target pembuatan UI role pelanggan; revisi PRD menetapkan storefront publik di `/` dan login bersama `/masuk` (login staf, pemilik, admin dipindah ke `/masuk`).
- Saat sesi berakhir (401) atau akun dinonaktifkan, pelanggan diarahkan ke `/masuk`.

## 2. Batas tanggung jawab pelanggan, pemilik, staf, dan admin

| Aspek | Pelanggan | Pemilik UMKM | Staf/kasir | Admin |
| --- | --- | --- | --- | --- |
| Tujuan utama | Menemukan produk, memesan, memantau pesanan sendiri | Menjalankan usaha sendiri | Membantu operasional toko | Menjaga kualitas platform |
| Cakupan data | Hanya data sendiri + data publik toko `aktif` | Tokonya sendiri | Tokonya sendiri | Lintas toko (baca) |
| Asal akun | Registrasi publik pelanggan | Registrasi publik pemilik | Dibuat pemilik | Seeding |
| Status toko | Hanya melihat; toko `aktif` yang tampil/dipesan | Mengajukan ulang bila `ditolak` | Melihat; tidak mengubah | Menyetujui, menolak, menonaktifkan, mengaktifkan |
| Produk | Melihat produk `isActive` di toko `aktif`; memasukkan keranjang | Mengelola produk | Hanya melihat + sesuaikan stok | Tidak boleh mengubah |
| Stok | Melihat stok; tidak mengubah; diperiksa server saat checkout | Menyesuaikan stok | Menyesuaikan stok | Tidak boleh mengubah |
| Pesanan | Membuat; melihat miliknya; membatalkan sendiri selagi `pending` | Memproses, menyelesaikan, membatalkan | Memproses, menyelesaikan, membatalkan | Hanya membaca |
| Keuangan | Tidak mengakses keuangan toko | Pemasukan otomatis + pengeluaran manual | Tidak mengakses | Tidak mengakses |
| Pembayaran | Membayar **di luar sistem** langsung ke toko; tidak ada pembayaran di sistem | Mencatat `paymentMethod`/`paymentStatus`; menerima pembayaran di luar | Sama | Tidak berhubungan |
| Kontak pribadi | Data sendiri; tidak melihat data pelanggan lain | Nama + HP + alamat untuk pesanan tokonya | Nama + HP + alamat untuk pesanan tokonya | Hanya nama |
| Notifikasi | Notifikasi pesanannya sendiri | Pesanan baru, dibatalkan, stok menipis, status toko | Pesanan baru tokonya | Log + monitoring |
| Endpoint | `/public/*` tanpa token; `/orders`, `/orders/me`, `/notifications`, `/auth/me` dengan role `CUSTOMER` | `/owner` role `OWNER` | `/staff` role `STAFF` | `/admin` role `ADMIN` |

```mermaid
flowchart LR
    C["Pelanggan"] -->|"checkout"| ORD["Pesanan pending"]
    C -->|"batalkan selagi pending"| CAN["Pesanan dibatalkan<br/>stok kembali"]
    ORD -->|"proses / selesai / batalkan"| SH["Pemilik / Staf toko"]
    SH -.->|"notifikasi"| C
    ORD -->|"notifikasi order_new"| SH
    AD["Admin"] -->|"aktif / nonaktif toko"| SHOP["Status Toko"]
    SHOP -->|"hanya aktif bisa dipesan"| C
    C -.->|"403 akses ditolak"| FORBID["Panel admin / owner / staff<br/>data pelanggan lain"]
```

Batas tanggung jawab:

- Pelanggan tidak dapat membuat toko, mengelola produk, mengubah stok, melihat keuangan, atau memproses pesanan orang lain; backend menolak dengan 403/404.
- `customerId` selalu diambil dari token, bukan input klien; pelanggan hanya melihat/mengubah data miliknya.
- Pelanggan hanya memicu `pending -> dibatalkan` untuk pesanannya sendiri; transisi lain hanya pemilik/staf; admin tidak mengubah pesanan.
- Pembayaran tidak diproses sistem; `paymentStatus` tidak dikirim pelanggan, diisi server `belum`, hanya toko mengubahnya; pengembalian dana bukan fitur sistem.

## 3. Registrasi pelanggan (P1)

```mermaid
flowchart TD
    A(["Buka /daftar"]) --> B["Isi nama, email, nomor HP,<br/>password, konfirmasi password"]
    B --> C{"Validasi form?"}
    C -->|Tidak| C1["Error per kolom"] --> B
    C -->|Ya| D{"Konfirmasi password sama?"}
    D -->|Tidak| C1
    D -->|Ya| E["POST /auth/register-customer"]
    E --> F{"Email sudah terdaftar?"}
    F -->|Ya| F1["409: email sudah digunakan"] --> B
    F -->|Tidak| G["Transaksi: buat user CUSTOMER<br/>password hash bcrypt<br/>isActive = true"]
    G --> H["Tidak membuat toko<br/>tidak perlu verifikasi admin"]
    H --> I["Menerbitkan token JWT 8 jam"]
    I --> J(["Auto-login -> next atau storefront /"])
```

Catatan:

- Role `CUSTOMER`, email unik huruf kecil, tidak ada verifikasi email, tidak ada verifikasi admin, tidak ada pemulihan kata sandi lewat email pada versi ini.
- Tidak ada registrasi pelanggan oleh admin/pemilik/staf.
- **Kondisi implementasi:** backend saat ini hanya punya `POST /auth/register-owner`; `POST /auth/register-customer` adalah target.

## 4. Login dan logout (P2)

```mermaid
flowchart TD
    A(["Buka /masuk"]) --> B["Isi email dan password"]
    B --> C{"Validasi form?"}
    C -->|Tidak| C1["Tampilkan error validasi"] --> B
    C -->|Ya| D["POST /auth/login"]
    D --> E{"Kredensial benar?"}
    E -->|Tidak| E1["Pesan umum:<br/>Email atau password salah"]
    E1 --> E2{"Rate limit terlampaui?"}
    E2 -->|Ya| E3["Tahan sementara:<br/>terlalu banyak percobaan"]
    E2 -->|Tidak| B
    E -->|Ya| F{"Akun aktif?"}
    F -->|Tidak| F1["Pesan akun dinonaktifkan"] --> B
    F -->|Ya| G{"Role akun?"}
    G -->|CUSTOMER| H["Simpan token JWT<br/>berlaku 8 jam"]
    G -->|OWNER| H1["Arahkan ke panel pemilik"]
    G -->|STAFF| H2["Arahkan ke panel staf"]
    G -->|ADMIN| H3["Arahkan ke login admin"]
    H --> I{"Tujuan setelah login?"}
    I -->|Checkout tertunda| J(["Kembali ke next / checkout"])
    I -->|Lainnya| K(["next atau beranda /"])
    K --> L["Klik Logout"]
    J --> L
    L --> M["Hapus token dari frontend<br/>keranjang lokal tidak dihapus"] --> A
    K --> T{"Token kedaluwarsa<br/>atau respons 401?"}
    T -->|Ya| T1["Arahkan ke login<br/>pesan sesi berakhir"] --> A
    K --> U{"Akun dinonaktifkan admin<br/>saat sesi berjalan?"}
    U -->|Ya| U1["401/403 pada permintaan berikutnya<br/>arahkan ke login"] --> A
```

Catatan:

- **Satu halaman login bersama `/masuk` untuk semua role**; tujuan panel ditentukan role (pelanggan ke `next` atau `/`, role lain ke area rolenya). Pengguna yang sudah login membuka `/masuk` dialihkan. Bila datang dari rute `/pelanggan/...`, dialihkan `/masuk?next=<rute asal>`. Pendaftaran pelanggan di `/daftar`.
- Pelanggan yang belum login tetap bisa menelusuri toko; login wajib untuk checkout, pesanan, notifikasi, profil.
- **Kondisi implementasi:** `POST /auth/login` saat ini menolak role `CUSTOMER` ("Role ini belum didukung untuk login web"); perlu diubah agar pelanggan dapat login.
- Rate limit login 10 percobaan per menit per alamat IP; token JWT 8 jam; status akun diperiksa pada setiap permintaan; token pelanggan tidak bisa membuka panel lain.

## 5. Status akun pelanggan

```mermaid
stateDiagram-v2
    [*] --> aktif: Registrasi pelanggan
    aktif --> nonaktif: Admin menonaktifkan
    nonaktif --> aktif: Admin mengaktifkan kembali
```

| Status akun | Dampak |
| --- | --- |
| `aktif` | Pelanggan dapat login, checkout, membatalkan, melihat pesanan, notifikasi, profil. |
| `nonaktif` | Tidak dapat login; token lama ditolak pada permintaan berikutnya; data pesanan tetap tersimpan; menelusuri toko publik tetap bisa tanpa token. |

Catatan:

- Hanya admin yang dapat menonaktifkan/mengaktifkan akun pelanggan; pelanggan tidak bisa mengaktifkan dirinya sendiri.
- Akun tidak dihapus permanen; riwayat pesanan dan snapshot tetap utuh.
- Menonaktifkan akun pelanggan tidak otomatis membatalkan pesanan `pending` atau mengubah status toko.

## 6. Jelajah toko publik (P3)

```mermaid
flowchart TD
    A(["Buka beranda / storefront"]) --> B["GET /public/shops<br/>q, page, limit"]
    B --> C{"Ada hasil?"}
    C -->|Tidak| C1["Pesan kosong + reset filter"]
    C -->|Ya| D["Grid kartu toko<br/>foto, nama, deskripsi,<br/>jumlah produk"]
    D --> E["Pencarian q nama toko / deskripsi<br/>tidak peka huruf"]
    E --> B
    D --> F["Pagination default 10, maksimal 50<br/>urut terbaru + jumlah hasil"]
    F --> B
    D --> G["GET /public/categories<br/>kategori aktif -> filter produk"]
    G --> B
    D --> H["Klik Lihat toko"]
    H --> I(["Halaman toko /toko/:slug"])
    B --> SHOP{"Status toko"}
    SHOP -->|aktif| D
    SHOP -->|pending / ditolak / nonaktif| C1
```

Catatan:

- Tidak perlu login. Hanya toko `aktif` tampil; slug toko tidak `aktif` -> 404.
- State loading, kosong, error + Coba lagi; saat backend cold start tampilkan kerangka + "Menyiapkan data, mohon tunggu".
- Filter kategori pada daftar toko memerlukan dukungan backend tambahan; filter kategori produk sudah ada di halaman toko (P4).
- **(Could, P15)** Pencarian produk lintas toko: tab "Toko | Produk"; hanya produk `isActive` dari toko `aktif`; keranjang tetap per toko; memerlukan endpoint baru `GET /public/products` (`q`, `category`, `page`, `limit`); tanpa P15 pencarian hanya di dalam toko.

## 7. Halaman toko dan detail produk (P4, P5)

```mermaid
flowchart TD
    A(["Buka /toko/:slug"]) --> B["GET /public/shops/:slug"]
    B --> C{"Toko ditemukan dan aktif?"}
    C -->|Tidak| C1["404 ramah"]
    C -->|Ya| D["Header toko: foto, nama, slug,<br/>deskripsi, alamat, HP publik toko"]
    D --> E["Katalog produk isActive<br/>kategori, harga Rupiah, stok, satuan"]
    E --> F["Pencarian nama + filter kategori + urutan<br/>di UI"]
    E --> G{"Stok?"}
    G -->|stok <= minStock| G1["Badge Stok menipis"]
    G -->|stok = 0| G2["Badge Stok habis<br/>tidak bisa dipesan"]
    G -->|cukup| G3["Tambah ke keranjang"]
    G1 --> G3
    E --> H["Buka detail produk"]
    H --> I(["Detail produk: foto, nama, kategori,<br/>harga, stok, minStock, deskripsi, toko"])
    I --> J["Pilih jumlah 1..min(99, stok)"]
    J --> G3
    I --> K["Pesan sekarang<br/>tambah ke keranjang -> checkout"]
    K --> G3
```

Catatan:

- Produk nonaktif tidak tampil; produk stok 0 tetap tampil dengan badge tetapi tidak bisa ditambahkan; toko tidak `aktif` tidak menerima pesanan.
- Kontak pemilik pribadi dan data keuangan tidak tampil; yang tampil hanya data publik toko.
- Harga adalah harga saat ditampilkan; checkout menghitung ulang harga dan stok server-side.

## 8. Keranjang (P6)

```mermaid
flowchart TD
    A(["Tambah produk ke keranjang"]) --> B["Simpan lokal perangkat<br/>localStorage; tanpa login"]
    B --> C["Validasi jumlah 1..99 per produk<br/>tidak melebihi stok terakhir diketahui"]
    C --> D["Kelompokkan per toko"]
    D --> E["Keranjang"]
    E --> F["Ubah jumlah +/- / hapus / kosongkan"]
    F --> E
    E --> G{"Produk masih dijual?<br/>stok cukup? toko aktif?"}
    G -->|Tidak| G1["Tandai + tidak bisa dipesan"]
    G -->|Ya| H["Total per toko = Σ jumlah x harga"]
    H --> I["Checkout per toko"]
    I --> J{"Sudah login CUSTOMER?"}
    J -->|Tidak| K["Login / registrasi -> kembali ke checkout"] --> I
    J -->|Ya| L(["Checkout P7"])
    E --> M{"Keranjang kosong?"}
    M -->|Ya| M1["Ajakan belanja"]
    E --> N["Badge jumlah item di header"]
    N --> E
```

Catatan:

- Satu pesanan satu toko; keranjang multi-toko menjadi pesanan terpisah per toko.
- Produk duplikat menambah jumlah pada entri yang sama; total **dihitung ulang server** saat checkout; harga terbaru dipakai; tidak ada ongkir/promo pada versi ini.
- Perubahan harga setelah masuk keranjang tidak mengikat; validasi ulang saat checkout.
- Grup keranjang toko dikosongkan setelah checkout toko itu sukses; keranjang bertahan saat reload; tidak tersinkron antar perangkat.
- Rute `/keranjang`, bisa dibuka tanpa login; login wajib checkout; keranjang lokal tidak dihapus saat login/logout. Saran penyimpanan: kunci `ratis_cart_v1`, objek per `shopSlug` berisi `shopName` + `items` (`productId`, `name`, `price`, `quantity`, `photoUrl`, `stock`, `stockUnit`).

## 9. Checkout per toko (P7)

Rute: `/pelanggan/checkout/:shopSlug`.

```mermaid
flowchart TD
    A(["Checkout satu toko"]) --> B{"Login CUSTOMER aktif?"}
    B -->|Tidak| B1["Arahkan login / registrasi<br/>kembali ke checkout"] --> B
    B -->|Ya| C["Ringkasan item + total per toko"]
    C --> D{"Toko aktif + minimal satu produk?"}
    D -->|Tidak| D1["Pesanan tidak dibuat"] --> C
    D -->|Ya| E["Pilih tujuan fulfillment"]
    E -->|ambil| F["Ambil di tempat<br/>tanpa alamat"]
    E -->|antar| G["Alamat wajib 10-300 karakter"]
    F --> H["Catatan opsional"]
    G --> H
    H --> I["Metode pembayaran di luar sistem<br/>tunai / transfer; BUKAN pembayaran sistem"]
    I --> J["Data penerima: nama + HP akun<br/>tampil, snapshot disimpan"]
    J --> K["Tinjau ringkasan + konfirmasi"]
    K --> L["POST /orders"]
    L --> M{"Validasi server + stok + harga + toko<br/>dalam satu transaksi?"}
    M -->|Tidak| M1["400 / 409 + pesan<br/>keranjang diperbarui; pesanan tidak dibuat"] --> C
    M -->|Ya| N["Buat pesanan pending<br/>kode RTS-YYYYMMDD-XXXX; total integer rupiah"]
    N --> O["Snapshot customerName/customerPhone<br/>+ productName/unitPrice"]
    O --> P["Kurangi stok sekali + stock_movements OUT"]
    P --> Q["Riwayat status pending oleh pelanggan"]
    Q --> R["Notifikasi order_new ke pemilik + staf aktif"]
    R --> S["Notifikasi konfirmasi ke pelanggan"]
    S --> T["Kosongkan grup keranjang toko"]
    T --> U(["Konfirmasi pesanan /pelanggan/pesanan/:id/konfirmasi (bagian 11)"])
    K --> V["Tombol kirim loading + nonaktif<br/>anti double-submit"]
```

Catatan:

- `customerId` dari token; `shopSlug`, `productId` dipakai; total dan harga dihitung server; jumlah 1..99 per produk; satu pesanan satu toko.
- `fulfillment`: `ambil` (default backend saat ini) atau `antar`; alamat wajib bila `antar`; `note` opsional; `paymentMethod` default backend saat ini "Transfer Bank"; `paymentStatus` awal `belum`, diisi server, tidak dikirim klien.
- **Kondisi implementasi:** `POST /orders` saat ini hanya menerima `shopSlug` + `items` karena ValidationPipe `whitelist` + `forbidNonWhitelisted`; `CreateOrderDto` perlu dilengkapi `fulfillment`, `address`, `note`, `paymentMethod`. **`paymentStatus` TIDAK dikirim klien** (ditolak 400); server mengisinya `belum`, hanya toko yang dapat mengubahnya; kolom DB sudah ada.
- **Tidak ada partial success**; stok diperiksa ulang dalam transaksi; klik ganda ditahan; notifikasi tidak menambah pesanan.
- Pembayaran tidak diproses sistem; `pending` tidak berarti lunas.

## 10. Urutan interaksi pembuatan pesanan

```mermaid
sequenceDiagram
    actor C as Pelanggan
    participant FE as Frontend Pelanggan
    participant BE as Backend NestJS
    participant DB as Database

    C->>FE: Keranjang -> checkout toko + isi tujuan + konfirmasi
    FE->>BE: POST /orders (Bearer token CUSTOMER)
    BE->>DB: Cek role CUSTOMER + akun aktif
    BE->>DB: Cek toko aktif + produk valid + stok cukup
    BE->>DB: Transaksi: buat order pending + snapshot + riwayat
    BE->>DB: Kurangi stok + stock_movements OUT
    BE->>DB: Buat kode unik RTS-YYYYMMDD-XXXX
    BE->>DB: Notifikasi toko + konfirmasi pelanggan
    DB-->>BE: Commit sukses
    BE-->>FE: 201 pesanan + item + kode
    FE->>C: Konfirmasi pesanan + instruksi bayar di luar sistem
    alt Stok tidak cukup / produk tidak valid
        BE-->>FE: 409 / 400
        FE->>C: Error + muat ulang keranjang; pesanan tidak dibuat
    end
    alt Toko tidak aktif
        BE-->>FE: 409
        FE->>C: Pesan; pesanan tidak dibuat
    end
```

Catatan: `GET /orders/me/:id` (target) dipakai halaman konfirmasi + detail; `GET /orders/me` (target) untuk riwayat.

## 11. Konfirmasi pesanan

```mermaid
flowchart TD
    A(["Pesanan pending dibuat"]) --> B["Tampilkan kode pesanan RTS-..."]
    B --> C["Status pending + nama toko"]
    C --> D["Item + total Rupiah"]
    D --> E["Tujuan / alamat + catatan"]
    E --> F["Metode pembayaran + paymentStatus"]
    F --> G["Instruksi membayar LANGSUNG KE TOKO<br/>di luar sistem"]
    G --> H["Kontak toko bila tersedia"]
    H --> I["Tombol Lihat pesanan / Kembali belanja"]
    I --> J(["Pesanan saya / Detail pesanan"])
```

Catatan: sistem tidak memverifikasi pembayaran; pelanggan menunjukkan kode pesanan ke toko bila diperlukan; status pesanan diubah toko, bukan pembayaran sistem.

## 12. Riwayat pesanan pelanggan (P8)

```mermaid
flowchart TD
    A(["Pesanan saya"]) --> B["GET /orders/me<br/>hanya customerId dari token"]
    B --> C["Filter status pending/diproses/selesai/dibatalkan<br/>rentang tanggal + pencarian kode + pagination 10"]
    C --> D{"Ada hasil?"}
    D -->|Tidak| D1["Pesan kosong + reset filter"]
    D -->|Ya| E["Kartu/tabel: kode, tanggal WIB, toko,<br/>jumlah item, total, badge status"]
    E --> F["Urut terbaru + jumlah hasil"]
    F --> B
    E --> G["Buka detail pesanan"]
    G --> H(["Detail pesanan (bagian 13)"])
```

Catatan: hanya pesanan milik pelanggan; pesanan orang lain 403/404; nominal Rupiah; waktu WIB; snapshot produk tetap tampil walau produk diedit/dihapus toko.

## 13. Detail pesanan pelanggan (P8)

```mermaid
flowchart TD
    A(["Buka detail pesanan /orders/me/:id"]) --> B["Kode, tanggal, toko, status"]
    B --> C["Tujuan, alamat, catatan"]
    C --> D["Metode pembayaran + paymentStatus"]
    D --> E["Item snapshot: nama, jumlah,<br/>harga satuan, subtotal + total"]
    E --> F["Timeline riwayat status:<br/>dari, ke, waktu, catatan/alasan, pelaku"]
    F --> G["completedAt / cancelledAt + cancelReason"]
    G --> H{"Status?"}
    H -->|pending| I["Tombol Batalkan -> bagian 15"]
    H -->|diproses| J["Tidak ada aksi pelanggan"]
    H -->|selesai / dibatalkan| K["Hanya baca<br/>tidak ada pembatalan"]
    I --> L(["Pesanan dibatalkan"])
```

Catatan:

- Konflik status (409) -> pesan + muat ulang detail; pesanan orang lain -> 403/404.
- Tidak ada tombol ubah item/total; `dibatalkan` menampilkan alasan bila ada; `selesai`/`dibatalkan` final.
- Pesan ulang (Could) hanya jika produk masih ada, `isActive`, toko `aktif`, stok cukup; harga terbaru; pesanan lama tidak berubah.

## 14. Transisi status pesanan

```mermaid
stateDiagram-v2
    [*] --> pending: Pelanggan checkout
    pending --> diproses: Pemilik atau staf memproses
    pending --> dibatalkan: Pelanggan membatalkan pesanannya sendiri
    pending --> dibatalkan: Pemilik atau staf membatalkan + alasan wajib
    diproses --> selesai: Pemilik atau staf menyelesaikan
    diproses --> dibatalkan: Pemilik atau staf membatalkan + alasan wajib
    selesai --> [*]
    dibatalkan --> [*]
```

| Transisi | Pemicu | Pelanggan bisa? | Efek stok | Efek keuangan |
| --- | --- | --- | --- | --- |
| (baru) -> `pending` | Pelanggan checkout | Ya | Dikurangi sekali | Tidak ada |
| `pending` -> `diproses` | Pemilik/staf | Tidak | Tidak berubah | Tidak ada |
| `pending` -> `dibatalkan` | **Pelanggan (sendiri)**, pemilik, staf | **Ya, hanya `pending`** | Dikembalikan sekali | Tidak ada pemasukan |
| `diproses` -> `selesai` | Pemilik/staf | Tidak | Tidak berubah | Pemasukan otomatis untuk toko |
| `diproses` -> `dibatalkan` | Pemilik/staf | Tidak | Dikembalikan sekali | Tidak ada pemasukan |

Catatan:

- Transisi di luar tabel ditolak dengan 409; `selesai` dan `dibatalkan` final.
- **Alasan pembatalan tidak wajib untuk pelanggan** (maksimal 300 karakter); wajib 10-300 karakter untuk pemilik/staf.
- Stok dikurangi saat pesanan dibuat; dikembalikan tepat satu kali saat `dibatalkan`; tidak berubah saat `diproses`/`selesai`; tidak pernah negatif.
- `selesai` membuat satu pemasukan otomatis untuk toko; **pelanggan tidak melihat keuangan toko**; `dibatalkan` tidak membuat pemasukan; pembayaran tetap di luar sistem.

## 15. Pembatalan pesanan pelanggan dan pengembalian stok (P9)

```mermaid
flowchart TD
    A(["Buka detail pesanan sendiri"]) --> B{"Status pending?"}
    B -->|Tidak| B1["409: pesanan final / tidak bisa dibatalkan"]
    B -->|Ya| C{"Pesanan milik pelanggan?"}
    C -->|Tidak| C1["403 / 404"]
    C -->|Ya| D["Klik Batalkan"]
    D --> E["Dialog konfirmasi<br/>alasan OPSIONAL maksimal 300 karakter"]
    E --> F["PATCH /orders/me/:id/cancel"]
    F --> G{"Status masih pending + masih miliknya?"}
    G -->|Tidak| G1["409 / 403 / 404<br/>muat ulang detail"]
    G -->|Ya| H["Transaksi: status dibatalkan<br/>+ cancelledAt + cancelReason + riwayat"]
    H --> I{"Produk item masih ada?"}
    I -->|Ya| J["Kembalikan stok sekali<br/>+ stock_movements IN"]
    I -->|Produk dihapus| K["Lewati item"]
    J --> L["Tidak membuat pemasukan keuangan"]
    K --> L
    L --> M["Notifikasi pembatalan ke pemilik + staf"]
    M --> N(["Pesanan dibatalkan<br/>stok kembali tepat sekali"])
    N --> O["Klik ganda / pembatalan ulang<br/>tidak mengembalikan stok dua kali"]
```

Catatan:

- Pembatalan pelanggan hanya selagi `pending`; setelah `diproses` pelanggan tidak bisa membatalkan; `selesai`/`dibatalkan` final.
- **Pengembalian stok tepat satu kali untuk item yang produknya masih ada**; item produk yang sudah dihapus toko dilewati; transaksi database; tidak ada pemasukan.
- **Kondisi implementasi:** endpoint `PATCH /orders/me/:id/cancel` adalah target; aturan transisi + stok mengikuti modul pemilik/staf.

## 16. Pembayaran di luar sistem

```mermaid
flowchart TD
    A(["Pesanan pending dibuat"]) --> B["Sistem TIDAK memproses pembayaran"]
    B --> C["Catat paymentMethod + paymentStatus saja"]
    C --> D["Pelanggan membayar langsung ke toko<br/>tunai / transfer sesuai kesepakatan"]
    D --> E["Tidak ada payment gateway<br/>tidak ada verifikasi pembayaran otomatis"]
    E --> F["Pelanggan menunjukkan kode pesanan RTS-... ke toko"]
    F --> G{"Toko memproses pesanan"}
    G -->|diproses| H["Status diproses"]
    G -->|selesai| I["Status selesai + pemasukan otomatis untuk toko"]
    H --> I
    G -->|dibatalkan| J["Status dibatalkan + stok kembali"]
    J --> K["Pengembalian dana bukan fitur sistem;<br/>urusan toko di luar sistem"]
    I --> L["Tidak ada pembatalan setelah selesai"]
```

Catatan: `paymentStatus` tidak dikirim pelanggan; server mengisinya `belum` dan hanya toko yang dapat mengubahnya; `pending` tidak berarti lunas; **pembayaran di luar sistem tidak memicu perubahan status pesanan**; perubahan `paymentStatus` mengikuti status pesanan oleh toko; pengembalian dana tidak tersedia. (Implementasi backend saat ini: awal `belum`, `batal` saat `dibatalkan`, `lunas` saat `selesai`.)

## 17. Notifikasi pelanggan (P10)

```mermaid
flowchart TD
    A["Kejadian pesanan pelanggan"] --> B{"Jenis"}
    B -->|Pesanan dibuat| C["Konfirmasi ke pelanggan"]
    B -->|Pesanan diproses| D["Notifikasi ke pelanggan"]
    B -->|Pesanan selesai| E["Notifikasi ke pelanggan"]
    B -->|Pesanan dibatalkan| F["Notifikasi ke pelanggan<br/>+ alasan bila ada"]
    C --> G["notifications userId = customerId<br/>isRead = false"]
    D --> G
    E --> G
    F --> G
    G --> H["Badge lonceng bertambah"]
    H --> I{"Aksi"}
    I -->|Dropdown| J["5 notifikasi terbaru + Lihat semua"]
    I -->|Halaman| K["Daftar lengkap + filter belum dibaca"]
    J --> L["Klik -> tandai dibaca -> buka pesanan"]
    K --> L
    K --> M["Tandai satu / semua dibaca"]
    L --> N["Badge berkurang"]
    M --> N
    L --> O{"Pesanan masih ada?"}
    O -->|Tidak| P["Arahkan ke daftar pesanan"]
    O -->|Ya| Q(["Detail pesanan"])
```

Catatan:

- Notifikasi **hanya di dalam aplikasi**; tidak ada email/WhatsApp.
- Polling berkala (mis. 30 detik) + saat tab kembali aktif; tidak membebani server; tidak ada duplikat.
- Pelanggan hanya menerima notifikasi pesanannya sendiri; tidak ada notifikasi toko/admin; data tidak bocor antar pelanggan.
- **Kondisi implementasi:** saat ini `notifyShopUsers` memberi notifikasi ke pemilik/staf toko, bukan pelanggan; notifikasi pelanggan + endpoint `/notifications...` adalah target.

## 18. Profil pelanggan, ganti kata sandi, alamat tersimpan

### 18.1 Profil pelanggan (P11)

```mermaid
flowchart TD
    A(["Buka Profil saya"]) --> B["GET /auth/me"]
    B --> C["Nama, email, HP, role CUSTOMER,<br/>status akun, tanggal daftar"]
    C --> D["Ubah nama + nomor HP"]
    D --> E{"Validasi?"}
    E -->|Tidak| E1["400: error per kolom"] --> D
    E -->|Ya| F["PATCH /auth/me"]
    F --> G["Tersimpan<br/>pesanan lama tidak berubah"]
    C --> H["Tidak bisa ubah role / status / toko"]
    C --> I["Logout"]
```

Catatan: pelanggan hanya bisa membaca/mengubah profil sendiri; perubahan nama/HP tidak mengubah snapshot `customerName`/`customerPhone` pada pesanan lama; kebijakan email mengikuti keputusan tim (read-only atau konfirmasi); **kondisi implementasi:** `GET /auth/me` ada; `PATCH /auth/me` target.

### 18.2 Ganti kata sandi (P12, Could)

```mermaid
flowchart TD
    A(["Klik Ganti kata sandi"]) --> B["Isi password lama, baru, konfirmasi"]
    B --> C{"Validasi + konfirmasi sama?"}
    C -->|Tidak| C1["400: error per kolom"] --> B
    C -->|Ya| D["PATCH /auth/me/password"]
    D --> E{"Password lama cocok?"}
    E -->|Tidak| E1["400: password lama salah"] --> B
    E -->|Ya| F{"Password baru sama dengan lama?"}
    F -->|Ya| F1["400: pilih password baru"] --> B
    F -->|Tidak| G["Simpan hash bcrypt baru"]
    G --> H(["Toast sukses; form dikosongkan"])
```

### 18.3 Alamat tersimpan (P13, Could)

```mermaid
flowchart TD
    A(["Profil saya -> Alamat"]) --> B["Daftar alamat tersimpan"]
    B --> C["Tambah / ubah / hapus / pilih default"]
    C --> D["Pilih alamat -> isi kolom checkout antar"]
    B --> E["Hanya pemiliknya bisa akses"]
    E --> F["Alamat lain hanya terlihat pada pesanan yang dibuat"]
```

Catatan: memerlukan tabel baru `customer_addresses`; di luar model saat ini.

## 19. Pesan ulang (P14, Could)

```mermaid
flowchart TD
    A(["Detail pesanan sendiri"]) --> B["Klik Pesan ulang"]
    B --> C{"Produk masih ada + isActive + toko aktif + stok cukup?"}
    C -->|Tidak| C1["Tidak bisa; tampilkan alasan"]
    C -->|Ya| D["Tambah item ke keranjang toko yang sama"]
    D --> E["Harga memakai harga TERBARU"]
    E --> F["Pesanan lama tidak berubah"]
    F --> G(["Keranjang -> checkout"])
```

## 20. Aturan lintas alur

- Endpoint publik storefront `/public/*` tanpa token; endpoint pelanggan memerlukan JWT role `CUSTOMER`; `isActive` diperiksa pada setiap permintaan; token pelanggan mendapat 403 di endpoint admin/owner/staff.
- `customerId` selalu diambil dari token, bukan input klien; pelanggan hanya melihat/mengubah data sendiri; data pelanggan lain 403/404; kontak pribadi tidak tampil ke publik.
- Pelanggan tidak dapat mengelola toko, produk, stok, keuangan, kategori, staf, atau status toko; tidak ada registrasi pelanggan oleh role lain; akun tidak dihapus permanen.
- Registrasi pelanggan publik tanpa verifikasi admin; email unik huruf kecil; password bcrypt 8-72 karakter; rate limit login 10/menit/IP; token JWT 8 jam; 401 sesi berakhir.
- Menelusuri toko/produk tanpa login; hanya toko `aktif` tampil/dipesan; hanya produk `isActive` dapat dipesan; toko `nonaktif` tidak menerima pesanan baru; produk stok 0 tidak bisa dipesan.
- Keranjang lokal tanpa login; grup per toko; jumlah 1..99 per produk; login wajib checkout; **satu pesanan satu toko**; total dihitung server.
- Checkout: validasi ulang harga, stok, status toko dalam transaksi; membuat `pending`; kode `RTS-YYYYMMDD-XXXX`; total integer rupiah; snapshot `customerName`, `customerPhone`, `productName`, `unitPrice`; anti double-submit; tidak ada partial success.
- `fulfillment` `ambil`/`antar`; alamat wajib bila `antar`; catatan opsional; `paymentMethod` catatan; `paymentStatus` diisi server `belum`, hanya toko mengubahnya, tidak dikirim klien; **pembayaran di luar sistem**; tidak ada payment gateway; tidak ada pemasukan pelanggan.
- Stok dikurangi sekali saat pesanan dibuat; dikembalikan tepat satu kali saat `dibatalkan`; tidak berubah saat `diproses`/`selesai`; tidak pernah negatif; transaksi database; item produk yang dihapus dilewati saat kembali stok.
- Transisi pesanan hanya `pending -> diproses`, `pending -> dibatalkan`, `diproses -> selesai`, `diproses -> dibatalkan`; lainnya 409; `selesai`/`dibatalkan` final.
- **Pelanggan hanya memicu `pending -> dibatalkan` untuk pesanannya sendiri selagi `pending`**; alasan tidak wajib untuk pelanggan (<=300); wajib 10-300 untuk pemilik/staf; `cancelledAt` + `cancelReason`; tidak ada pembatalan setelah `diproses`; tidak ada pengembalian dana.
- `selesai` membuat satu pemasukan otomatis untuk toko; `dibatalkan` tidak; **pelanggan tidak melihat keuangan toko**.
- Notifikasi pelanggan hanya di dalam aplikasi; pemicu pesanan dibuat/diproses/selesai/dibatalkan; badge; tandai dibaca; polling; tidak ada email/WhatsApp. Backend `NotificationType` saat ini hanya `order_new`, `order_cancelled`, `low_stock`, `shop_*`; notifikasi ke pelanggan + jenis `diproses`/`selesai` perlu penambahan.
- Profil pelanggan hanya data sendiri; ganti nama/HP tidak mengubah snapshot pesanan lama; ganti kata sandi (Could); alamat tersimpan (Could); pesan ulang (Could) tidak mengubah pesanan lama.
- Format respons `{ data, meta }`, `meta { page, limit, total }`; error `{ statusCode, message, errors }`; kode 400/401/403/404/409/429; DTO `whitelist` + `forbidNonWhitelisted`; global prefix `/api`.
- Nominal integer rupiah; waktu UTC disimpan + WIB ditampilkan; bahasa Indonesia; format konsisten dengan panel lain; responsif 390 px; state loading/kosong/error; toast; dialog konfirmasi aksi berisiko.
- Catatan kondisi implementasi target di bagian 1.3 PRD Role Pelanggan dan bagian 11 PRD Role Pelanggan (`PRD_Ratis_Role_Pelanggan_v2.md`): login `CUSTOMER`, registrasi pelanggan, DTO checkout `fulfillment/address/note/paymentMethod` (bukan `paymentStatus`; server `belum`, hanya toko mengubah), `GET /orders/me`, `GET /orders/me/:id`, `PATCH /orders/me/:id/cancel`, notifikasi pelanggan + `NotificationType`, profil pelanggan perlu ditambahkan; storefront `/public/*` + `POST /orders` sudah ada. Rute mengikuti bagian 9.0.
