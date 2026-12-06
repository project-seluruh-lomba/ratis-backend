# Persiapan Desain UI Role Pelanggan Ratis

Dokumen ini adalah panduan desain UI untuk role pelanggan Ratis, disusun dari `PRD_Ratis_Role_Pelanggan_v2.md` dan `Flowchart dan Alur Role Pelanggan.md`. Isinya mencakup fitur tiap halaman, alur pelanggan, **satu tema tunggal**, **satu set komponen**, dan prompt siap pakai untuk Google Stitch.

Cara pakai:

1. Buka Google Stitch, lalu tempel **Global style prompt** (bagian 6.1).
2. Tempel prompt halaman yang ingin dibuat (bagian 6.2).
3. Iterasi desain dengan instruksi tambahan, misalnya "lebih ringkas", "kartu produk lebih padat", atau "buat versi desktop".
4. Catatan: Stitch menerima **prompt teks**, bukan kode Mermaid. Diagram Mermaid di dokumen ini dipakai untuk dokumentasi alur, bukan untuk ditempel ke Stitch.

## 1. Ringkasan

Area pelanggan Ratis dipakai untuk:

- Menelusuri toko UMKM `aktif` dan produk, mencari, dan melihat kategori (tanpa login).
- Mendaftar dan masuk sebagai pelanggan.
- Membaca halaman toko dan detail produk.
- Mengisi keranjang lokal per toko.
- Membuat pesanan per toko (checkout) dengan tujuan, catatan, dan metode pembayaran **di luar sistem**.
- Melihat konfirmasi pesanan, riwayat pesanan, detail pesanan, dan riwayat status.
- Membatalkan pesanan sendiri selagi `pending`.
- Menerima notifikasi dalam aplikasi tentang pesanan.
- Mengelola profil pelanggan, ganti kata sandi, alamat tersimpan (Could).

Pelanggan **tidak** mengelola toko, produk, stok, keuangan, kategori, staf, atau status toko, dan tidak memproses pembayaran. Target utama: pelanggan dapat mencari produk dan membuat pesanan pertama dalam waktu singkat, memantau status pesanan dengan jelas, dan semua halaman nyaman di ponsel 390 px.

### 1.1 Satu tema, satu komponen

Seluruh halaman pelanggan memakai **satu tema tunggal "Ratis Customer Light"** dan **satu set komponen yang sama**. Tidak ada tema per halaman, tidak ada warna khusus per halaman, dan tidak ada dark mode versi pertama. Identitas visual Ratis **sama** dengan panel admin, pemilik, dan staf (teal `#0F766E`, font Plus Jakarta Sans, radius, spacing, badge, dialog sama); yang berbeda hanya struktur navigasi dan konten area pelanggan, bukan tema warna komponen.

- **Satu palet warna** (bagian 3.1); semua warna komponen merujuk token di sana.
- **Satu set komponen** (bagian 3.4); tidak membuat varian komponen berbeda per halaman.
- **Satu pola state** loading/kosong/error/403/404/sesi-berakhir (bagian 5.14).
- **Satu pola dialog konfirmasi** dan toast.

### 1.2 Catatan aturan desain (rulebook)

- **UI dibuat sendiri tanpa template**; tidak memakai kit desain atau template e-commerce siap pakai.
- **Tidak memuat banner iklan atau materi promosi**; tidak ada konten promo/voucher; teks bersifat informatif.
- Tidak ada emoji di UI; ikon memakai Lucide.

### 1.3 Perbedaan dengan panel lain

| Aspek | Pelanggan | Staf/kasir | Pemilik UMKM | Admin |
| --- | --- | --- | --- | --- |
| Peran | Belanja dan pantau pesanan sendiri | Operasional toko | Menjalankan usaha | Mengawasi platform |
| Perangkat utama | Ponsel | Ponsel/tablet | Ponsel | Desktop |
| Navigasi | Header atas + (opsional) bottom nav; **tanpa sidebar panel toko** | Bottom nav + drawer | Bottom nav + drawer | Sidebar penuh |
| Cakupan data | Hanya data sendiri + toko `aktif` | Tokonya | Tokonya | Lintas toko (baca) |
| Pesanan | Membuat; membatalkan sendiri selagi `pending` | Memproses; membatalkan toko | Memproses; membatalkan toko | Hanya baca |
| Keuangan | Tidak terlihat | Tidak terlihat | Pemasukan + pengeluaran | Tidak mengakses |
| Pembayaran | **Bayar langsung ke toko; tidak diproses sistem** | Catat `paymentStatus` | Terima pembayaran di luar | Tidak berhubungan |
| Warna brand | Teal Ratis | Teal Ratis | Teal Ratis | Teal Ratis |

### 1.4 Halaman yang didesain

1. Beranda / storefront (`/`).
2. Login (`/masuk`, halaman bersama; tampilan pelanggan).
3. Registrasi pelanggan (`/daftar`).
4. Halaman toko (`/toko/:slug`).
5. Detail produk (`/toko/:slug/produk/:id`).
6. Keranjang (`/keranjang`).
7. Checkout (`/pelanggan/checkout/:shopSlug`).
8. Konfirmasi pesanan (`/pelanggan/pesanan/:id/konfirmasi`).
9. Pesanan saya (`/pelanggan/pesanan`).
10. Detail pesanan (`/pelanggan/pesanan/:id`).
11. Notifikasi (`/pelanggan/notifikasi`).
12. Profil saya (`/pelanggan/profil`).
13. Ganti kata sandi (`/pelanggan/profil/password`, Could).
14. State bersama, dialog, dan halaman error.
15. (Could) Pencarian produk lintas toko, alamat tersimpan, pesan ulang.

Panel admin, pemilik, dan staf tidak termasuk dalam dokumen ini.

### 1.5 Target pengalaman

| Pengalaman | Target |
| --- | --- |
| Mencari toko atau produk | Kurang dari 30 detik |
| Registrasi sampai pesanan pertama | Kurang dari 3 menit |
| Membuat pesanan dari keranjang | Minimal langkah konfirmasi |
| Memahami status pesanan | Kurang dari 10 detik di halaman detail |
| Membatalkan pesanan `pending` | Konfirmasi + alasan opsional |
| Ukuran layar utama | 390 px ponsel, tetap nyaman di 1440 px desktop |
| Ukuran target sentuh | Minimal 44 x 44 px |
| Waktu muat halaman toko / pesanan | Kurang dari 3 detik saat backend aktif |

## 2. Prinsip desain

- **Mobile-first, desktop-comfortable:** semua aksi Must dirancang untuk satu tangan di ponsel, lalu diperlebar untuk desktop.
- **Satu tema, satu komponen:** identitas dan warna komponen konsisten di semua halaman; hanya layout yang beradaptasi.
- **Satu langkah berikutnya jelas:** setiap halaman menunjukkan aksi utama, misalnya "Tambah ke keranjang", "Checkout", "Buat pesanan", atau "Batalkan".
- **Kepercayaan & transparansi:** harga, stok, total dihitung server, dan instruksi **"Bayar langsung ke toko; Ratis tidak memproses pembayaran"** selalu jelas. Tidak ada janji pembayaran otomatis.
- **Stok jujur:** badge "Stok menipis"/"Stok habis", peringatan stok berubah, dan tombol nonaktif bila tidak bisa dipesan.
- **Aman untuk aksi berisiko:** batalkan pesanan, hapus dari keranjang, kosongkan toko, hapus alamat, ganti kata sandi selalu memakai dialog konfirmasi; aksi destruktif memakai warna danger.
- **Beban kognitif rendah:** bahasa Indonesia sederhana; sembunyikan detail sekunder; grup keranjang per toko; ringkasan sebelum kirim.
- **Ramah data kosong:** loading (skeleton), empty, error, 403/404, sesi-berakhir selalu punya tampilan jelas.
- **Aksesibilitas:** kontras cukup, focus ring, label form, error dekat kolom, target sentuh, keyboard, `aria-label`, tidak mengandalkan warna saja.
- **Tanpa promo & template:** tidak ada banner iklan/promo; UI dibuat sendiri.

## 3. Design system (satu tema)

### 3.1 Palet warna (satu set token)

| Token | Hex | Pemakaian |
| --- | --- | --- |
| Primary | `#0F766E` | Tombol utama, menu aktif, tautan, aksen |
| Primary hover | `#115E59` | Hover tombol utama |
| Primary soft | `#CCFBF1` | Latar ikon, highlight ringan, menu aktif |
| Ink | `#0F172A` | Judul dan teks utama |
| Muted | `#64748B` | Teks sekunder, metadata |
| Background | `#F8FAFC` | Latar halaman |
| Surface | `#FFFFFF` | Kartu, panel, modal, bottom sheet |
| Border | `#E2E8F0` | Garis kartu, tabel, input, pembagi |
| Pending | `#F59E0B` / `#FEF3C7` | Badge pesanan `pending` |
| Diproses | `#2563EB` / `#DBEAFE` | Badge pesanan `diproses`, info biru |
| Selesai | `#22C55E` / `#DCFCE7` | Badge pesanan `selesai`, toko `aktif`, sukses |
| Dibatalkan | `#EF4444` / `#FEE2E2` | Badge pesanan `dibatalkan`, danger, error |
| Nonaktif | `#64748B` / `#E2E8F0` | Badge akun/toko `nonaktif` |
| Stok menipis | `#D97706` / `#FFFBEB` | Badge stok menipis |
| Stok habis | `#DC2626` / `#FEE2E2` | Badge stok habis |
| Info | `#2563EB` | Pesan informasi, `paymentStatus` netral |
| Danger | `#DC2626` | Tombol batalkan/hapus, aksi berisiko |
| Success text | `#16A34A` | Toast sukses, total berhasil |

Satu palet untuk semua halaman. Warna status **tidak boleh** menjadi satu-satunya pembeda; selalu sertakan label teks atau ikon. Tidak ada warna khusus keuangan karena pelanggan tidak melihat data keuangan toko. Tidak ada dark mode. Palet adalah usulan dan boleh disesuaikan dengan brand Ratis, tetapi konsisten lintas halaman.

### 3.2 Tipografi

- **Font:** Plus Jakarta Sans (Google Fonts).
- **Judul halaman:** 24px / 32px, weight 700.
- **Judul kartu / harga produk:** 18px / 26px, weight 600.
- **Body:** 14px / 22px, weight 400; di ponsel 15px / 24px.
- **Label:** 12px / 16px, weight 600.
- **Nominal Rupiah & total:** weight 700; total pesanan lebih besar; angka rata kanan di ringkasan.
- **Teks kecil:** 12px / 18px, weight 400.
- **Tombol:** 14px / 20px, weight 600.
- **Input di ponsel:** 16px untuk mencegah zoom otomatis browser.

### 3.3 Spacing, radius, shadow

- Skala spacing: 4, 8, 12, 16, 24, 32, 40, 48px.
- Radius input dan tombol: 12px; radius kartu: 16px; radius modal & bottom sheet: 20px; radius badge/chip: 999px.
- Shadow kartu: `0 1px 2px rgba(15, 23, 42, 0.06)`; shadow modal: `0 16px 40px rgba(15, 23, 42, 0.16)`.
- Padding konten: 20px ponsel, 32px desktop; lebar konten maksimal 1280px.
- Tinggi header atas: 72px desktop, 56px ponsel; tinggi bottom navigation (bila dipakai): 64px + safe area.
- Target sentuh minimal 44 x 44px.

### 3.4 Komponen (satu set, dipakai semua halaman)

**Tombol:** `Button` primary, secondary, ghost, danger, text; `IconButton`; `LinkButton`; `QtyStepper` (+/- bilangan bulat 1..min(99, stok)); `LoadingButton` (spinner + nonaktif); `StickyActionBar`; `ChipFilter`; `SegmentedControl`; `TabBar`.

**Input:** `TextInput`, `SearchInput`, `PasswordInput` (show/hide), `Textarea`, `Select`, `RadioGroup`, `Checkbox`, `QtyInput`, `DateRange`, `CharCounter`, `FieldError`, label selalu terlihat; `AmountField` Rupiah integer.

**Kartu:** `ShopCard`, `ProductCard`, `OrderCard`, `OrderSummary`, `CartItemCard`, `CartGroup`, `NotificationCard`, `ProfileCard`, `InfoCard`, `KpiCard`, `PaymentNoteCard`, `AddressCard`, `StickySummaryCard`.

**Badge & status:** `OrderStatusBadge` (`pending`/`diproses`/`selesai`/`dibatalkan`), `StockBadge` (`Stok menipis`/`Stok habis`), `ShopStatusBadge`, `RoleBadge`, `PaymentStatusBadge` (`belum`/`batal`/`lunas`, hanya catatan), `PaymentMethodChip`, `FulfillmentBadge` (`ambil`/`antar`).

**Navigasi:** `AppHeader` (logo Ratis, pencarian, keranjang + badge, lonceng + badge, profil/logout atau Masuk/Daftar), `MobileNav`, `Breadcrumb`, `Pagination`, `BackButton`, `Footer`.

**Overlay & umpan balik:** `Toast` (sukses/gagal/info), `Dialog`/`BottomSheet`, `ConfirmDialog` (aksi berisiko), `CancelOrderSheet`, `Skeleton`, `EmptyState`, `ErrorState`, `NotFoundPage`, `ForbiddenPage`, `SessionExpired`, `NotificationBell`, `Banner`/`Alert`, `Tooltip`.

**Khusus pelanggan:** `PaymentNoteCard` ("Bayar langsung ke toko di luar sistem"), `OrderCodeCopy`, `OrderStatusStepper` (pending → diproses → selesai / dibatalkan), `OrderTimeline`, `CartBadge`, `PaymentStatusNote`, `ShopContactCard`.

### 3.5 Ikon dan ilustrasi

- Ikon: **Lucide outline**, 16/20/24px; tombol ikon punya `aria-label`; tidak ada emoji.
- Status pesanan: jam `pending`, roda gigi `diproses`, centang `selesai`, silang `dibatalkan`.
- Stok: kotak `stok`, segitiga peringatan `stok menipis`, silang `stok habis`.
- Lain: keranjang, lonceng, pencarian, profil, lokasi (antar), toko (ambil), kartu/uang (metode bayar di luar sistem), panah kembali.
- Ilustrasi empty state garis sederhana; foto produk & toko rasio 1:1 / 16:9 dengan placeholder.

### 3.6 Layout global

**Semua ukuran:**

- **Header atas** logo Ratis + nama; pencarian (Could lintas toko); **keranjang** badge; **notifikasi** badge (saat login); profil + logout (login) atau **Masuk** + **Daftar** (belum login). **Tanpa sidebar panel toko.**
- Halaman publik (`/`, `/toko/...`, `/keranjang`, `/masuk`, `/daftar`) **tidak** di bawah `/pelanggan` dan bisa dibuka tanpa token.
- Area `/pelanggan/...` proteksi rute role `CUSTOMER`; tanpa token → `/masuk?next=...`.
- State loading/empty/error di semua halaman; cold start "Menyiapkan data, mohon tunggu".

**Desktop (1440px):** header 72px; konten maksimal 1280px; grid kartu toko/produk multi-kolom; daftar pesanan tabel + detail; ringkasan checkout 2 kolom.

**Ponsel (390px):** top app bar 56px; kartu penuh; filter chip horizontal; tabel → kartu; **sticky action bar** checkout & detail; aksi satu tangan; padding bawah agar tidak tertutup nav; safe area. **Opsional bottom navigation** (Beranda, Pesanan, Notifikasi, Profil + keranjang) bila diinginkan; jika dipakai, konsisten di semua halaman pelanggan dan tidak bersamaan dengan sidebar.

### 3.7 Aksesibilitas dan responsif

- Kontras teks minimal 4.5:1; focus ring terlihat; label input terlihat; error dekat kolom + diumumkan screen reader.
- Tidak mengandalkan warna saja; label + ikon.
- Target sentuh minimal 44x44px; dialog menangkap fokus, tutup Escape (desktop); `aria-label`.
- Tidak ada scroll horizontal ponsel kecuali tabel/kartu yang memang digeser; safe area notch.

## 4. Peta halaman dan alur

### 4.1 Peta rute (sesuai PRD bagian 9.0)

```mermaid
flowchart TD
    PUB(["Publik tanpa login"]) --> H["Beranda /"]
    PUB --> L["Login /masuk"]
    PUB --> R["Daftar /daftar"]
    H --> T["Toko /toko/:slug"]
    T --> P["Produk /toko/:slug/produk/:id"]
    P --> K["Keranjang /keranjang"]
    T --> K
    K --> C["Checkout /pelanggan/checkout/:shopSlug"]
    C --> CF["Konfirmasi /pelanggan/pesanan/:id/konfirmasi"]
    AREA(["Area pelanggan CUSTOMER"]) --> O["Pesanan /pelanggan/pesanan"]
    AREA --> OD["Detail /pelanggan/pesanan/:id"]
    AREA --> N["Notifikasi /pelanggan/notifikasi"]
    AREA --> PR["Profil /pelanggan/profil"]
    PR --> PW["Password /pelanggan/profil/password"]
    CF --> OD
```

### 4.2 Alur menelusuri dan checkout (satu tema, satu komponen)

```mermaid
flowchart TD
    A(["Buka / (tanpa login)"]) --> B["Cari toko q + halaman<br/>hanya toko aktif"]
    B --> C["Buka toko /toko/:slug"]
    C --> D["Cari/filter produk di toko"]
    D --> E["Detail produk + pilih jumlah"]
    E --> F["Tambah ke keranjang"]
    F --> G["Keranjang /keranjang<br/>grup per toko"]
    G --> H{"Login CUSTOMER aktif?"}
    H -->|Tidak| I["/masuk?next=... atau /daftar"] --> H
    H -->|Ya| J["Checkout per toko"]
    J --> K["Tujuan ambil/antar + alamat + catatan<br/>metode bayar di luar sistem"]
    K --> L["Konfirmasi + Buat pesanan"]
    L --> M{"Stok & toko valid & total server ok?"}
    M -->|Tidak| M1["Error + perbarui keranjang"] --> G
    M -->|Ya| N["Pesanan pending RTS-...<br/>stok berkurang sekali<br/>konfirmasi ke pelanggan + notifikasi toko"]
    N --> O(["Konfirmasi pesanan"])
    O --> P["Bayar langsung ke toko di luar sistem"]
    P --> Q["Lacak status di Pesanan / Detail"]
```

### 4.3 Alur status pesanan (warna satu tema)

```mermaid
stateDiagram-v2
    [*] --> pending: Pelanggan checkout
    pending --> diproses: Toko memproses
    pending --> dibatalkan: Pelanggan membatalkan pesanannya sendiri
    pending --> dibatalkan: Toko membatalkan + alasan
    diproses --> selesai: Toko menyelesaikan
    diproses --> dibatalkan: Toko membatalkan + alasan
    selesai --> [*]
    dibatalkan --> [*]
```

- Badge konsisten: `pending` amber, `diproses` biru, `selesai` hijau, `dibatalkan` merah.
- **Pelanggan hanya memicu `pending -> dibatalkan`** untuk pesanannya sendiri selagi `pending`; tombol Batalkan hanya muncul lalu.
- `selesai`/`dibatalkan` final; tidak ada pengembalian dana sistem.

## 5. Spesifikasi halaman

### 5.1 Beranda / storefront (`/`, publik)

**Tujuan:** pintu masuk menemukan toko UMKM `aktif`, tanpa login.

**Layout:** header + judul singkat; kolom pencarian `q` (jeda ~400ms, tercermin `?q=&page=`); grid `ShopCard`; pagination; (Could) tab "Toko | Produk"; footer. Tanpa banner iklan/promo.

**Fitur:**

1. Pencarian toko nama/deskripsi tidak peka huruf; pengurutan terbaru; pagination 10; jumlah hasil; Reset.
2. `ShopCard`: foto placeholder, nama, deskripsi dipotong, jumlah produk, "Lihat toko".
3. Hanya toko `aktif`; `pending`/`ditolak`/`nonaktif` tidak tampil.
4. Kategori aktif (`GET /public/categories`); filter kategori pada daftar toko hanya bila backend mendukung.
5. Tautan **Masuk**/**Daftar** (belum login); keranjang di header.
6. Empty "Belum ada toko yang cocok"/"Belum ada toko aktif"; loading skeleton; error + Coba lagi; cold start.

### 5.2 Login (`/masuk`, halaman bersama; tampilan pelanggan)

**Tujuan:** pintu masuk aman; **satu halaman login bersama untuk semua role**.

**Layout:** kartu tengah; ponsel kartu penuh; desktop split opsional; logo Ratis; **tanpa sidebar**.

**Fitur:**

1. Email + password; validasi; `PasswordInput` show/hide; tombol **Masuk** loading + nonaktif; Enter; fokus email.
2. Error umum "Email atau password salah"; "Akun dinonaktifkan"; "Terlalu banyak percobaan" (429); sesi berakhir.
3. **Redirect sesuai role:** pelanggan ke `next` atau `/`; owner/staf/admin ke area rolenya. Pengguna login membuka `/masuk` dialihkan.
4. `/masuk?next=<rute asal>`; setelah login kembali `next`.
5. Tautan **Daftar** (`/daftar`); keranjang lokal tidak dihapus.
6. Identitas Ratis.

**Kondisi implementasi:** backend `POST /auth/login` saat ini menolak `CUSTOMER`; perlu diubah.

### 5.3 Registrasi pelanggan (`/daftar`, publik)

**Tujuan:** membuat akun pelanggan tanpa bantuan; tidak membuat toko; tanpa verifikasi admin.

**Fitur:**

1. Lima kolom label: **nama** (2–100), **email**, **nomor HP** (8–20, boleh `+62`), **password** (8–72), **konfirmasi password**; validasi langsung per kolom.
2. Penunjuk syarat password; show/hide kedua kolom password; tombol **Daftar** loading + nonaktif.
3. Email huruf kecil; 409 email dipakai di bawah kolom email; 400 per kolom; gangguan jaringan + Coba lagi; isi form tidak hilang.
4. Tautan "Sudah punya akun? Masuk"; catatan akun pelanggan tidak membuat toko.
5. Sukses: masuk otomatis + toast + `next` atau `/`.
6. Pengguna login membuka `/daftar` dialihkan.

**Kondisi implementasi:** `POST /auth/register-customer` target.

### 5.4 Halaman toko (`/toko/:slug`, publik)

**Tujuan:** lihat profil toko + katalog produknya.

**Layout:** header toko; toolbar; grid kartu produk; (desktop kolom 2/3 + ringkasan toko 1/3 opsional).

**Fitur:**

1. Header toko: foto, nama, deskripsi, alamat, **nomor HP publik toko**, badge `aktif`. **Kontak pribadi pemilik tidak tampil.**
2. Pencarian nama produk (sisi klien), filter kategori chip, pengurutan nama/harga.
3. `ProductCard`: foto, nama, kategori, harga Rupiah, stok + satuan, badge `Stok menipis`/`Stok habis`.
4. **Tambah ke keranjang** + toast + badge keranjang bertambah; nonaktif bila stok habis/toko tidak aktif; link detail produk; kembali ke storefront.
5. Produk nonaktif tidak tampil; stok 0 tetap tampil tapi tidak bisa ditambah.
6. 404 ramah toko tidak ada/tidak `aktif`; katalog kosong; pencarian tanpa hasil + Reset; loading/error.

**Kondisi implementasi:** `GET /public/shops/:slug`; produk aktif; filter sisi klien; halaman ini `GET /public/shops/:slug` untuk memuat ulang.

### 5.5 Detail produk (`/toko/:slug/produk/:id`, publik)

**Tujuan:** memutuskan membeli.

**Fitur:**

1. Foto, nama, kategori, harga, stok, satuan, `minStock` bila ada, deskripsi; breadcrumb (Beranda, Toko, Produk); nama toko + link; badge stok.
2. `QtyStepper` 1..min(99, stok); tidak melebihi stok.
3. **Tambah ke keranjang**; **Pesan sekarang** (tambah lalu checkout; belum login → `/masuk?next=...`); kembali ke toko.
4. **PaymentNoteCard** ringkas "Bayar langsung ke toko di luar sistem" (opsional).
5. Data dari `GET /public/shops/:slug` lalu pilih `id`; halaman bisa dimuat ulang; 404 ramah; stok habis nonaktif; loading/error.

### 5.6 Keranjang (`/keranjang`, publik; checkout butuh login)

**Tujuan:** tinjau belanjaan sebelum checkout.

**Fitur:**

1. **Grup per toko** (`CartGroup`); item foto, nama, harga, stok, `QtyStepper`, subtotal, hapus (konfirmasi); **kosongkan toko ini**.
2. Peringatan stok berubah / harga berubah / produk tidak dijual; item bermasalah ditandai & tidak bisa dipesan; saat dibuka muat ulang `GET /public/shops/:slug` per toko.
3. Total per toko (Σ jumlah x harga; **dihitung ulang server**); **Checkout per toko**; keranjang kosong → ajakan belanja + ke storefront; badge header sinkron.
4. Checkout tanpa login → `/masuk?next=/pelanggan/checkout/:shopSlug`.
5. Penyimpanan lokal kunci `ratis_cart_v1`, per `shopSlug` + `shopName` + items; bertahan reload; tidak tersinkron; grup toko dikosongkan setelah checkout toko sukses; **tidak dihapus saat login/logout**.
6. **Satu pesanan satu toko.**

### 5.7 Checkout (`/pelanggan/checkout/:shopSlug`, role `CUSTOMER`)

**Tujuan:** membuat pesanan satu toko.

**Layout:** ringkasan kiri + form; desktop 2 kolom; ponsel satu kolom + sticky bar; **sticky total**.

**Fitur:**

1. Ringkasan item + total; harga & stok **divalidasi ulang** sebelum ditampilkan; peringatan perubahan.
2. **Tujuan** `ambil`/`antar` (radio); **alamat** muncul + wajib 10–300 bila `antar`; (Could) pilih alamat tersimpan.
3. **Catatan opsional** (usulan maks 300) + `CharCounter`.
4. **Metode pembayaran di luar sistem** (Tunai / Transfer Bank; daftar final tim) + kotak **"Bayar langsung ke toko; Ratis tidak memproses pembayaran"**.
5. **Data penerima** nama + HP dari akun, tampil, tidak bisa diubah di sini.
6. **`paymentStatus` tidak dikirim klien**; server `belum`, hanya toko mengubah.
7. **Buat pesanan** + dialog konfirmasi akhir; loading + nonaktif anti double-submit; **isi form dipertahankan** saat error.
8. Error server (409 stok kurang, 409 toko tidak aktif, 400 validasi, 401/403) jelas; keranjang diperbarui; tidak ada partial success.
9. Belum login → `/masuk?next=...` lalu kembali; grup keranjang toko dikosongkan setelah sukses; → konfirmasi.

### 5.8 Konfirmasi pesanan (`/pelanggan/pesanan/:id/konfirmasi`, role `CUSTOMER`)

**Fitur:** banner sukses + **kode `RTS-...`** + Salin kode; status `pending`; nama toko + link; waktu WIB; item + total; tujuan/alamat/catatan/metode bayar; **kotak instruksi bayar langsung ke toko di luar sistem** + kontak toko (HP telp, alamat) bila ada; tombol **Lihat pesanan** + **Kembali belanja**; hanya pemilik pesanan; tetap tampil reload; bila status sudah berubah tampil banner status terkini; 404 ramah; loading/error.

### 5.9 Pesanan saya (`/pelanggan/pesanan`, role `CUSTOMER`)

**Fitur:** chip status (Semua, `pending`, `diproses`, `selesai`, `dibatalkan`); filter tanggal; pencarian kode; **hanya pesanan milik pelanggan**; kartu/tabel kode, tanggal WIB, toko, jumlah item, total, `OrderStatusBadge`, "Lihat detail"; urut terbaru; pagination 10; jumlah hasil; Reset; filter & halaman tercermin URL; kosong "Belum ada pesanan" + "Mulai belanja"; loading/error; snapshot produk tetap.

### 5.10 Detail pesanan (`/pelanggan/pesanan/:id`, role `CUSTOMER`)

**Fitur:** kode, badge status, tanggal WIB, toko + link; rincian tujuan/alamat/catatan/metode bayar/`paymentStatus`/total; **item snapshot** (nama, jumlah, harga satuan, subtotal); **OrderTimeline** riwayat (dari, ke, waktu, catatan/alasan, pelaku); `completedAt`/`cancelledAt` + `cancelReason`; **banner penjelasan status** (`pending` "Menunggu toko memproses", `diproses`, `selesai`, `dibatalkan` + alasan); kotak bayar di luar sistem; **Batalkan** hanya `pending` (`CancelOrderSheet` konfirmasi + **alasan opsional ≤300** + counter); **Pesan ulang** (Could); kembali; tidak ada edit; **stok kembali tepat sekali** saat dibatalkan; 409 + muat ulang; 403/404 tanpa data; status dimuat ulang berkala + saat tab aktif; loading/error. Produk yang dihapus tetap tampil snapshot.

### 5.11 Notifikasi (`/pelanggan/notifikasi`, role `CUSTOMER`)

**Fitur:** **NotificationBell** header badge (maks "99+"); dropdown 5 terbaru + "Lihat semua"; daftar judul, pesan singkat, waktu WIB, status baca, ikon jenis (dibuat, diproses, selesai, dibatalkan); filter Semua/Belum dibaca; klik → tandai dibaca + buka pesanan; **Tandai semua dibaca**; polling ~30 detik + saat tab aktif; pesanan hilang → daftar pesanan; **hanya notifikasi pesanan sendiri; in-app; tidak ada email/WhatsApp**; kosong; loading/error.

**Kondisi implementasi:** `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`; perluas `NotificationType` target.

### 5.12 Profil saya (`/pelanggan/profil`, role `CUSTOMER`)

**Fitur:** `ProfileCard` identitas (avatar inisial, nama, email, HP, role `CUSTOMER`, status akun, tanggal daftar); form ubah **nama + nomor HP** + Simpan loading + toast + validasi; **email read-only** (kebijakan tim); tidak bisa ubah role/status/toko; perubahan tidak mengubah snapshot pesanan lama; pintasan **Pesanan saya** + **Notifikasi**; **Logout** (token hapus; keranjang lokal tetap); (Could) link ganti kata sandi + alamat tersimpan; error validasi per kolom; 400/409.

**Kondisi implementasi:** `GET /auth/me` ada; `PATCH /auth/me` target.

### 5.13 Ganti kata sandi (`/pelanggan/profil/password`, Could, role `CUSTOMER`)

**Fitur:** tiga kolom password lama/baru (8–72)/konfirmasi; show/hide; validasi kolom wajib, konfirmasi sama, baru ≠ lama; dialog konfirmasi; loading; error password lama salah (400); sukses form dikosongkan + toast; **tidak ada reset via email**; kebijakan sesi mengikuti auth.

### 5.14 State bersama dan halaman error (satu set)

- **Loading:** skeleton kartu/tabel/detail; "Menyiapkan data, mohon tunggu" cold start; tombol proses.
- **Empty:** ikon + judul + deskripsi + CTA (contoh "Belum ada toko", "Belum ada pesanan", "Tidak ada notifikasi", "Keranjang kosong").
- **Error:** "Gagal memuat data", "Periksa koneksi lalu coba lagi", **Coba lagi**; toast saat aksi gagal + data lama dipertahankan; isi form tidak hilang.
- **403:** "Akses ditolak" + kembali; (pelanggan tidak punya panel toko).
- **404:** toko/produk/pesanan/halaman tidak ditemukan + kembali.
- **Sesi berakhir:** `/masuk?next=...` + "Sesi Anda berakhir. Silakan masuk kembali."
- **Konflik 409:** pesan + muat ulang (pesanan sudah berubah; stok kurang; toko tidak aktif).
- **Toast:** sukses hijau, gagal merah, info biru; ~4 detik; kanan atas desktop / bawah ponsel.
- **Dialog/BottomSheet:** judul, dampak, Batal + aksi jelas; **aksi berisiko tombol merah**; ponsel bottom sheet geser; desktop modal; fokus + Escape.
- **Satu tema & komponen** konsisten; format **Rupiah** integer; **WIB**; bahasa Indonesia; **tanpa emoji**; **tanpa banner iklan/promo**; UI sendiri tanpa template.

### 5.15 (Could) Tambahan opsional

- **P15 Pencarian produk lintas toko:** tab "Produk" di `/`; kartu produk + nama toko; hanya `isActive` + toko `aktif`; keranjang per toko; `GET /public/products`.
- **P13 Alamat tersimpan:** `/pelanggan/profil` bagian alamat; tambah/ubah/hapus/default; isi checkout `antar`; `customer_addresses`.
- **P14 Pesan ulang:** tombol di detail pesanan; hanya produk ada + `isActive` + toko `aktif` + stok cukup; harga terbaru; pesanan lama tidak berubah.

## 6. Prompt untuk Google Stitch

### 6.1 Global style prompt (satu tema, satu komponen)

Tempel prompt ini lebih dulu, lalu prompt halaman. **Semua halaman memakai tema & komponen yang sama.**

```text
Create a modern, mobile-first UI for "Ratis", an Indonesian UMKM (small business) platform, for the CUSTOMER role. ONE single light theme named "Ratis Customer Light" used across ALL screens, no dark mode, no per-page color variations. Design primarily at 390x844, responsive at 1440x900. Calm, trustworthy, simple shopping feel. Background #F8FAFC, white cards, 1px #E2E8F0 borders, 16px card radius, 12px input/button radius, subtle shadows. Primary teal-green #0F766E, hover #115E59, soft #CCFBF1. Text #0F172A, muted #64748B. Order status colors: pending amber #F59E0B on #FEF3C7, diproses blue #2563EB on #DBEAFE, selesai green #22C55E on #DCFCE7, dibatalkan red #EF4444 on #FEE2E2. Stock badges: low-stock amber #D97706 on #FFFBEB, out-of-stock red #DC2626 on #FEE2E2. Info blue #2563EB, danger #DC2626, success #16A34A. Typography Plus Jakarta Sans, headings 600/700, body 400, price/total bold, Indonesian UI copy. Lucide outline icons, no emojis. ONE consistent component set across all screens: header with logo/search/cart badge/notification bell/profile or Masuk-Daftar, buttons (primary, secondary, ghost, danger, loading), inputs with visible labels, shop card, product card, order card, cart group/item, order status badge + stepper + timeline, notification item + bell, toast, confirm dialog/bottom sheet, skeleton, empty state, error state, 403/404, session expired, pagination, chip filter, qty stepper, sticky action bar. No sidebar shop panel. Payment note "Bayar langsung ke toko; Ratis tidak memproses pembayaran." Accessible contrast, visible focus rings, 44px touch targets. No dark mode, no ad banners, no promotional material, original design (no template).
```

### 6.2 Prompt per halaman

#### 6.2.1 Beranda / storefront

```text
Using the global Ratis Customer style, design the public storefront home at 390x844 and 1440x900. Top header with Ratis logo, store search, cart icon with badge, and "Masuk" + "Daftar" buttons. Title "Temukan UMKM di sekitar Anda", short informative subtitle (no promo), search input "Cari toko", horizontal category chips, grid of shop cards. Each shop card shows a square photo placeholder, shop name, one-line description, product count, and a "Lihat toko" secondary button. Show "Urutkan: Terbaru", pagination "1-10 dari N", result count, reset. Only active shops. Include a "Toko | Produk" tab variant (Could), empty state "Belum ada toko yang cocok" with reset, skeleton loading, error with retry, and cold-start "Menyiapkan data, mohon tunggu". No ads or promotional banners. Indonesian copy.
```

#### 6.2.2 Login

```text
Using the global Ratis Customer style, design the shared login screen "Masuk" at 390x844 and 1440x900. Centered white card with Ratis logo, title "Masuk", subtitle for customers, labeled email field, password field with show/hide, full-width primary button "Masuk" with loading spinner, inline error alert area, "Terlalu banyak percobaan" variant, session-expired message, link "Daftar sebagai pelanggan", note it works for all roles with redirect after login. No sidebar. Accessible focus states. Indonesian copy.
```

#### 6.2.3 Registrasi pelanggan

```text
Using the global Ratis Customer style, design the customer registration screen "Daftar" at 390x844 and 1440x900. White card, Ratis logo, title "Buat akun pelanggan", note "Tidak perlu membuat toko". Five labeled fields: Nama, Email, Nomor HP, Password, Konfirmasi password, with inline validation, password requirement hint, show/hide buttons, and full-width primary button "Daftar" with loading. Inline server errors including "Email sudah terdaftar". Link "Sudah punya akun? Masuk". Success state redirect. No shop fields, no ads. Indonesian copy.
```

#### 6.2.4 Halaman toko

```text
Using the global Ratis Customer style, design the shop page at 390x844 and 1440x900. Shop header: square photo placeholder, shop name "Kopi Nusantara", description, address, public phone, green "Aktif" badge. Toolbar: search "Cari produk", category chips, sort. Grid of product cards: photo, name, category, price "Rp22.000", stock "12", status badges "Stok menipis"/"Stok habis", and "Tambah ke keranjang" button (disabled when out of stock). Back to storefront. Empty catalog, search no-results, 404 shop state, skeleton. No private contact info, no promo. Indonesian copy.
```

#### 6.2.5 Detail produk

```text
Using the global Ratis Customer style, design the product detail page at 390x844 and 1440x900. Breadcrumb, square photo, name "Kopi Susu Gula Aren", category "Minuman", price "Rp22.000", stock "12", unit, minStock, description, shop name link. Quantity stepper with +/- (1..stock, max 99). Sticky bottom bar on mobile with primary "Tambah ke keranjang" and secondary "Pesan sekarang". Stock badges. Small note "Bayar langsung ke toko di luar sistem". 404 and out-of-stock variants. Indonesian copy.
```

#### 6.2.6 Keranjang

```text
Using the global Ratis Customer style, design the cart page "Keranjang" at 390x844 and 1440x900. Items grouped per shop in white cards. Each item: photo, name, price, stock, quantity stepper, subtotal, remove button. Warnings for changed price/stock or unavailable product. Per-shop total and primary "Checkout" per shop, "Kosongkan toko ini". Cart count badge in header. Empty cart with "Mulai belanja". One order per shop note. Indonesian copy.
```

#### 6.2.7 Checkout

```text
Using the global Ratis Customer style, design the checkout page at 390x844 and 1440x900. Order summary of items + total, re-validated. Radio "Ambil di tempat" / "Kirim ke alamat"; address field appears and is required when "Kirim". Optional note with character counter. Payment method choice "Tunai" / "Transfer Bank" with info box "Bayar langsung ke toko; Ratis tidak memproses pembayaran". Read-only recipient name and phone from account. Full-width primary "Buat pesanan" with confirmation dialog and loading. Sticky summary + total. Error states for stock/shop/validation. No payment processing fields. Indonesian copy.
```

#### 6.2.8 Konfirmasi pesanan

```text
Using the global Ratis Customer style, design the order confirmation page at 390x844 and 1440x900. Success banner, order code "RTS-20261123-XXXX" with copy button, amber "Pending" badge, shop name link, timestamp. Items + total. Fulfillment, address, note, payment method. Highlighted box "Bayar langsung ke toko di luar sistem" with shop phone (tel link) and address when available. Buttons "Lihat pesanan" + "Kembali belanja". Same single theme. Indonesian copy.
```

#### 6.2.9 Pesanan saya

```text
Using the global Ratis Customer style, design the customer order history "Pesanan saya" at 390x844 and 1440x900. Status chips Semua/Pending/Diproses/Selesai/Dibatalkan, date range, order code search, reset. Mobile cards / desktop table: code, date WIB, shop, item count, total Rupiah, status badge, "Lihat detail". Newest first, pagination 10, count. Empty "Belum ada pesanan" with "Mulai belanja", filter empty + reset, loading skeleton, error. Only own orders. Indonesian copy.
```

#### 6.2.10 Detail pesanan

```text
Using the global Ratis Customer style, design the order detail page at 390x844 and 1440x900. Header back, order code, status badge, date. Cards: details (fulfillment, address, note, payment method, payment status, total), shop link, item snapshot list (name, qty, unit price, subtotal), and a vertical status timeline (from, to, time, note/reason, actor) with completedAt/cancelledAt. Status banner. "Bayar langsung ke toko di luar sistem". Destructive danger outline button "Batalkan" only when pending, opening a bottom sheet with optional reason textarea + 300 char counter and confirm. "Pesan ulang" optional. No edit. 409 refresh, 403/404. Indonesian copy.
```

#### 6.2.11 Notifikasi

```text
Using the global Ratis Customer style, design the customer notification center at 390x844 and 1440x900. Bell with unread badge (99+). Dropdown with 5 latest + "Lihat semua". Page: title, filters Semua/Belum dibaca, list items with icon (dibuat/diproses/selesai/dibatalkan), title, short message, WIB time, unread dot, link to order; "Tandai semua dibaca". Only own notifications, in-app. Empty "Belum ada notifikasi", loading, error. Indonesian copy.
```

#### 6.2.12 Profil saya & ganti kata sandi

```text
Using the global Ratis Customer style, design the customer profile page at 390x844 and 1440x900. Identity card: initials avatar, name, read-only email, phone, role "Pelanggan", account status, join date. Edit form for name and phone with validation + save loading + toast. Links to orders and notifications. Logout button. (Could) saved addresses + change password section. Separate "Ganti kata sandi" screen with current/new/confirm password, show/hide, confirmation dialog, inline errors. Indonesian copy.
```

#### 6.2.13 State bersama dan halaman error

```text
Using the global Ratis Customer style, design a reusable set of states and overlays on one theme: skeleton loading, empty state with CTA, error state "Gagal memuat data" + retry, 403 "Akses ditolak", 404 "Halaman tidak ditemukan", session expired + return-to-login, success/error/info toasts, confirm dialog/bottom sheet with cancel + clear action (danger red for risky), stock warning, order status badges, payment note. Consistent typography, spacing, Indonesian copy, accessible. No promo, no extra theme.
```

### 6.3 Tips memakai Stitch

- Buat satu layar per prompt; tempel global prompt lebih dulu; pertahankan tema & komponen satu setiap iterasi.
- Varian ponsel 390px lebih dulu, lalu desktop 1440px.
- Iterasi pendek: "more whitespace", "larger touch targets", "card layout", "sticky action bar".
- Data contoh Indonesia realistis (toko, produk, kode `RTS-...`); nomor HP publik toko saja.
- Jangan menempel kode Mermaid; Mermaid hanya dokumentasi.
- Jangan menambah menu panel toko; jangan menambah banner iklan/promo; teks informatif; UI sendiri tanpa template; tidak ada emoji.
- Pertahankan teks bayar langsung ke toko + `paymentStatus` tidak dikirim klien.

## 7. Checklist handoff desain

- [ ] Satu tema "Ratis Customer Light" + satu set komponen dipakai semua halaman; tidak ada dark mode; identitas Ratis sama dengan panel lain.
- [ ] Halaman `/`, `/masuk`, `/daftar`, `/toko/:slug`, `/toko/:slug/produk/:id`, `/keranjang`, `/pelanggan/checkout/:shopSlug`, `/pelanggan/pesanan/:id/konfirmasi`, `/pelanggan/pesanan`, `/pelanggan/pesanan/:id`, `/pelanggan/notifikasi`, `/pelanggan/profil`, `/pelanggan/profil/password`.
- [ ] Rute publik di `/`; `/masuk?next=...`; tanpa token → login; role `CUSTOMER`.
- [ ] State loading, empty, error, 403, 404, 409, sesi berakhir.
- [ ] Dialog konfirmasi aksi berisiko (batalkan pesanan, hapus keranjang, kosongkan toko, ganti password); aksi destruktif merah.
- [ ] `OrderStatusBadge`, `StockBadge`, `OrderStatusStepper`, `OrderTimeline`, `NotificationBell`, `PaymentNoteCard`, `QtyStepper`, `CartGroup`, `StickyActionBar`.
- [ ] `pending`/`diproses`/`selesai`/`dibatalkan` warna konsisten; `Stok menipis`/`Stok habis`; `paymentStatus` catatan.
- [ ] Bayar langsung ke toko; `paymentStatus` tidak dikirim klien; tidak ada pembayaran sistem; tidak ada pengembalian dana.
- [ ] Pelanggan hanya `pending -> dibatalkan` pesanan sendiri; alasan opsional ≤300; stok kembali sekali.
- [ ] Notifikasi in-app; badge; tandai dibaca; polling; tidak ada email/WhatsApp.
- [ ] Keranjang lokal per toko `ratis_cart_v1`; satu pesanan satu toko; stok & harga divalidasi ulang; total server.
- [ ] Layout ponsel 390px + desktop 1440px; sticky action bar; 44px target; kontras; focus; label; bahasa Indonesia; format Rupiah + WIB.
- [ ] **Tanpa banner iklan/promosi; UI dibuat sendiri tanpa template.**
- [ ] Tidak ada menu panel toko/keuangan; tidak ada edit pesanan; tidak ada emoji.

## 8. Asumsi dan catatan

- Palet warna, font, radius usulan awal boleh disesuaikan brand Ratis, **tetapi konsisten lintas halaman (satu tema)**; tidak ada dark mode versi pertama.
- Ikon Lucide; teks UI bahasa Indonesia; prompt Stitch bahasa Inggris, UI copy tetap Indonesia.
- Halaman Could (alamat tersimpan P13, pesan ulang P14, cari produk lintas toko P15, ganti kata sandi P12) opsional.
- Pembayaran di luar sistem; `paymentStatus` server `belum`, hanya toko mengubah; tidak ada payment gateway.
- **Kondisi implementasi backend (target):** `POST /auth/register-customer`; `POST /auth/login` izinkan `CUSTOMER`; `CreateOrderDto` `fulfillment/address/note/paymentMethod` (bukan `paymentStatus`); `GET /orders/me`, `GET /orders/me/:id`, `PATCH /orders/me/:id/cancel`; notifikasi pelanggan + `NotificationType`; `PATCH /auth/me`, `PATCH /auth/me/password`; storefront `/public/*` + `POST /orders` sudah ada. Lihat `PRD_Ratis_Role_Pelanggan_v2.md` bagian 1.3 & 11.
- Frontend React 19 + Vite + Tailwind + react-router + react-query; ikon `lucide-react`; konsisten dengan panel role lain.
- Alur lengkap ada di `Flowchart dan Alur Role Pelanggan.md`, aturan bisnis + API + rute di `PRD_Ratis_Role_Pelanggan_v2.md`.
