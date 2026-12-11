# Desain: Website Jasa CCTV Kota Banjar

Tanggal: 2026-12-11
Status: draf, menunggu persetujuan

## Maksud dan alasan

Repository ini (saat ini hanya berisi panduan server CCTV Shinobi di `Readme.md`) diubah menjadi website usaha jasa CCTV di Kota Banjar: pemasangan, perbaikan, kustomisasi, perawatan, dan lainnya. Website sekaligus menjadi company profile dan portofolio.

Pengunjung utama: **pemilik rumah dan toko yang ingin cepat pasang**. Mereka harus bisa melihat perkiraan harga dan langsung chat WhatsApp.
Pengunjung kedua: **kantor/instansi yang ingin melihat rekam jejak dulu**. Mereka butuh portofolio, daftar klien, dan profil usaha yang meyakinkan.

## Tujuan

- Mengubah pengunjung menjadi chat WhatsApp (konversi utama), dari bagian mana pun di halaman.
- Menampilkan perkiraan harga yang jelas (paket + kalkulator perkiraan).
- Menampilkan portofolio dan profil usaha untuk klien kantor/instansi.
- Mudah ditemukan di Google untuk pencarian lokal ("jasa pasang CCTV Banjar").
- Semua data usaha ada di **satu file** agar data dummy mudah diganti pemilik.

## Bukan tujuan

- Tidak ada pemesanan/pembayaran online, login, panel admin, atau backend.
- Tidak ada blog/CMS dinamis; artikel ditulis sebagai file Markdown di repo.
- Tidak multi-bahasa (Bahasa Indonesia saja).

## Anti-tujuan (gagal walau "berfungsi")

- Halaman berat/lambat di HP murah dan jaringan seluler.
- Data dummy yang terlihat seperti data asli sehingga lolos ke produksi tanpa disadari. Setiap nilai dummy harus mudah dikenali (lihat Data dummy).
- Mengubah data usaha harus menyentuh banyak file.
- Klaim palsu: testimoni atau klien dummy tidak boleh tampak sebagai fakta saat dipublikasikan tanpa diganti.

## Kendala

- Hosting statis gratis (GitHub Pages via GitHub Actions).
- Repo saat ini: branch `development`, branch utama `main`.
- Konten panduan Shinobi yang ada harus dipertahankan (dipindah, bukan dihapus).

## Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
|---|---|---|
| **A. Astro static site + satu file data** (dipilih) | Data di satu file JSON; output HTML statis cepat dan SEO baik; hosting gratis; build otomatis via Actions | Perlu Node.js untuk build lokal |
| B. HTML/CSS/JS murni | Paling sederhana, tanpa build | Data tersebar di banyak tempat; jika data diisi via JS, SEO lemah |
| C. WordPress/CMS | Edit via panel admin | Tidak cocok dengan repo, butuh hosting berbayar dan perawatan |

Pemilik memilih **A**.

## Yang sudah diputuskan pemilik

- Stack: Astro, situs statis.
- Halaman utama menonjolkan tombol WhatsApp dan perkiraan harga, lalu portofolio/rekam jejak untuk kantor/instansi.
- Pakai data dummy sekarang; pemilik menggantinya nanti.

## Desain

### Struktur halaman

1. **Beranda `/`** (one-page, urutan bagian):
   1. Header: logo/nama usaha, navigasi (Layanan, Harga, Portofolio, Tentang, Kontak), tombol WA kecil.
   2. Hero: judul ("Pasang CCTV di Kota Banjar, bisa dipantau dari HP"), harga mulai, tombol **Chat WhatsApp** dan **Lihat paket harga**, poin kepercayaan singkat (garansi, survei gratis, area layanan).
   3. Layanan: kartu Pemasangan, Perbaikan, Kustomisasi/upgrade, Perawatan berkala, NVR hemat (server rekaman dari laptop/PC bekas, berbasis panduan Shinobi), Akses jarak jauh dari HP.
   4. Paket harga: Rumah, Toko/Usaha, Kantor/Instansi. Tiap paket berisi isi paket, harga mulai, tombol "Tanya paket ini" (WA dengan pesan terisi).
   5. Kalkulator perkiraan harga: pilih jumlah kamera, jenis kamera (analog/IP), kapasitas penyimpanan, dan opsi akses dari HP. Hasilnya **rentang perkiraan** dengan catatan "harga final setelah survei", plus tombol kirim rincian ke WA.
   6. Cara kerja: Konsultasi → Survei lokasi → Pemasangan → Serah terima & garansi.
   7. Portofolio ringkas: 6 proyek terbaru + tautan ke `/portofolio`.
   8. Klien/instansi + testimoni.
   9. Tentang kami + area layanan (Kota Banjar dan sekitarnya).
   10. FAQ (accordion `<details>`).
   11. Kontak: WA, telepon, email, alamat, jam operasional, peta (embed Google Maps via link/iframe dari data).
   12. Footer.
   - Tombol WhatsApp melayang di pojok kanan bawah di semua halaman.
2. **Portofolio `/portofolio`**: daftar semua proyek dengan filter kategori (Rumah/Toko/Kantor/Instansi), dikerjakan tanpa framework JS.
3. **Panduan `/panduan/server-cctv-shinobi`**: isi `Readme.md` saat ini dipindah menjadi halaman Markdown (Astro content collection `panduan`), dengan CTA "Butuh dipasangkan? Chat kami". Koleksi ini memungkinkan artikel tambahan nanti; `/panduan` berisi daftar artikel.
4. **404**.

### Data usaha (satu file)

`src/data/bisnis.json` berisi semua data yang bisa diganti pemilik:
- `nama`, `tagline`, `deskripsi`, `tahunBerdiri`, `logo` (path)
- `kontak`: `whatsapp` (format 62…), `telepon`, `email`, `alamat`, `jamOperasional`, `mapsUrl`, `mapsEmbedUrl`
- `sosmed`: instagram, facebook, tiktok (opsional, kosong = disembunyikan)
- `areaLayanan`: daftar kecamatan/kota
- `layanan[]`: judul, deskripsi, ikon
- `paket[]`: nama, untuk siapa, hargaMulai, isi[], unggulan (bool)
- `kalkulator`: harga per kamera per jenis, harga DVR/NVR per rentang kanal, harga harddisk per kapasitas, biaya akses HP, biaya pemasangan per titik, margin rentang (mis. ±15%)
- `portofolio[]`: judul, kategori, lokasi, tahun, jumlahKamera, deskripsi, foto
- `klien[]`: nama, logo (opsional)
- `testimoni[]`: nama, peran/usaha, isi
- `faq[]`: tanya, jawab
- `garansi`, `statistik` (proyek selesai, tahun pengalaman, dst.)

Komponen membaca data dari file ini; tidak ada data usaha yang di-hardcode di komponen.

### Data dummy

- Isi dummy realistis tetapi ditandai: nama usaha `"Banjar CCTV (DUMMY)"`, nomor WA `6281200000000`, email `@example.com`, nama klien/testimoni diberi akhiran `(contoh)`.
- `bisnis.json` punya field `"dummy": true`. Selama `true`, situs menampilkan pita kecil "Data contoh, belum data asli" di bagian atas, dan build mencetak peringatan di konsol.
- Foto portofolio dummy: ilustrasi/placeholder SVG lokal (bukan foto stok yang menyerupai proyek asli).

### Tautan WhatsApp

Semua tombol memakai `https://wa.me/<nomor>?text=<pesan ter-encode>`, dengan pesan berbeda per konteks (umum, per paket, hasil kalkulator berisi rincian pilihan).

### Tampilan

- Mobile-first, ringan: CSS biasa (scoped di komponen Astro + satu file global), tanpa framework UI. JS hanya untuk kalkulator, filter portofolio, dan menu mobile.
- Gaya: tegas dan terpercaya, bertema keamanan. Warna utama gelap (navy/arang) dengan aksen yang kontras untuk CTA (hijau WhatsApp untuk tombol WA). Font sistem atau satu webfont yang di-self-host.
- Aksesibilitas: kontras cukup, fokus terlihat, label form, alt text.

### SEO lokal

- Judul/meta deskripsi per halaman memuat "CCTV Banjar".
- JSON-LD `LocalBusiness` dari `bisnis.json`.
- Open Graph tags, `sitemap` (@astrojs/sitemap), `robots.txt`.

### Struktur repo

```
astro.config.mjs, package.json
src/data/bisnis.json
src/content/panduan/server-cctv-shinobi.md
src/components/ (Header, Hero, Layanan, Paket, Kalkulator, Portofolio, Klien, Testimoni, FAQ, Kontak, Footer, TombolWA, PitaDummy)
src/layouts/Base.astro
src/pages/ index.astro, portofolio.astro, panduan/index.astro, panduan/[slug].astro, 404.astro
public/ (gambar, favicon, robots.txt)
.github/workflows/deploy.yml (GitHub Pages)
Readme.md → petunjuk: jalankan lokal, ganti data dummy, deploy
```

### Deploy

GitHub Actions: build dengan Astro lalu deploy ke GitHub Pages saat push ke `main`. `site`/`base` di `astro.config.mjs` diatur agar mudah diganti jika memakai domain sendiri.

### Verifikasi

- `npm run build` berhasil tanpa error.
- Logika kalkulator diuji (fungsi murni dipisah ke `src/lib/kalkulator.ts`, dengan unit test Vitest).
- Pemeriksaan manual: tampilan HP dan desktop, semua tautan WA membentuk URL yang benar, halaman panduan tampil lengkap.

## Keputusan pembangun (dibuat oleh Claude, bisa dikoreksi)

1. **Alamat hosting**: default GitHub Pages di subpath (`<user>.github.io/CCTVICS`). Semua tautan internal, aset, sitemap, robots.txt dan URL JSON-LD dibuat sadar-`base` (pakai `import.meta.env.BASE_URL`), sehingga pindah ke domain sendiri cukup mengubah `site` dan `base` di `astro.config.mjs`. GitHub Pages gratis memerlukan repo publik (atau paket berbayar); ini dicatat di README.
2. **Panduan Shinobi**: isinya dipindah ke `src/content/panduan/server-cctv-shinobi.md`; `Readme.md` diganti petunjuk website. Callout `> [!IMPORTANT]` diubah manual menjadi blockquote biasa berlabel **Penting** (tanpa plugin tambahan). Daftar isi berbasis anchor tetap jalan karena Astro membuat `id` heading otomatis; slug yang tidak cocok diperbaiki di Markdown.
3. **Rumus kalkulator** (fungsi murni di `src/lib/kalkulator.ts`):
   `subtotal = jumlahKamera × (hargaKamera[jenis] + biayaPasangPerTitik + kabelPerTitik) + hargaPerekam[jenis][kanal] + hargaHdd[kapasitas] + (aksesHp ? biayaAksesHp : 0)`.
   Kanal perekam = kelipatan terkecil dari {4, 8, 16} yang ≥ jumlah kamera; jenis `analog` → DVR, `ip` → NVR. Jumlah kamera 1–16; di atas itu tampilkan "hubungi kami untuk survei". Hasil = rentang `subtotal × (1 − margin)` s.d. `subtotal × (1 + margin)`, dibulatkan ke Rp50.000 terdekat. Semua angka dari `bisnis.json.kalkulator`.
4. **Flag dummy**: hanya peringatan saat build + pita di situs (bukan gagal build), agar situs contoh tetap bisa di-deploy untuk dilihat. README menjelaskan langkah mengganti data dan mematikan flag.
5. **Peta**: iframe Google Maps memakai `loading="lazy"`; jika `mapsEmbedUrl` kosong, hanya tombol "Buka di Google Maps".
6. **CI**: workflow menjalankan `npm test` (Vitest) sebelum `npm run build`; deploy batal jika tes gagal.

## Diserahkan ke pembangun

- Teks persis setiap bagian, ikon, palet warna detail, dan angka harga dummy (wajar untuk pasar Kota Banjar).
- Detail visual dan animasi ringan.
