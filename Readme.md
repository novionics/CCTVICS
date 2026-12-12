# Website Jasa CCTV Kota Banjar

Website company profile dan portofolio untuk usaha jasa CCTV di Kota Banjar: pemasangan, perbaikan, kustomisasi, perawatan, server rekaman hemat, dan akses pantau dari HP. Pengunjung diarahkan untuk chat WhatsApp, melihat paket harga, atau menghitung perkiraan biaya.

Dibangun dengan [Astro](https://astro.build) sebagai situs statis, sehingga ringan di HP dan bisa di-hosting gratis di GitHub Pages.

> **Penting:** Semua isi website saat ini adalah **data contoh**. Selama `"dummy": true`, website menampilkan pita kuning "Data contoh" di bagian atas. Ganti datanya sebelum website dipromosikan (lihat [Mengganti data contoh](#mengganti-data-contoh)).

## Halaman

| Alamat | Isi |
|---|---|
| `/` | Beranda: hero, layanan, paket harga, kalkulator perkiraan harga, cara kerja, portofolio ringkas, klien & testimoni, tentang, FAQ, kontak |
| `/portofolio` | Semua proyek, dengan filter Rumah / Toko / Kantor / Instansi |
| `/panduan` | Daftar artikel panduan |
| `/panduan/server-cctv-shinobi` | Panduan server CCTV lokal dengan Shinobi (isi README lama repositori ini) |

## Menjalankan di komputer

Butuh [Node.js](https://nodejs.org) versi LTS terbaru.

```bash
npm install       # sekali saja
npm run dev       # buka http://localhost:4321/CCTVICS/
npm test          # menjalankan tes kalkulator, tautan WhatsApp, dan data
npm run build     # membuat versi siap online di folder dist/
npm run preview   # melihat hasil build
```

## Mengganti data contoh

Hampir semua isi website ada di **satu file**: [`src/data/bisnis.json`](src/data/bisnis.json).

1. Ganti `nama`, `tagline`, `deskripsi`, `tahunBerdiri`.
2. Ganti `kontak`:
   - `whatsapp`: nomor WA dengan awalan `62`, tanpa spasi atau tanda `+`, misalnya `6281234567890`.
   - `telepon`, `email`, `alamat`, `jamOperasional`.
   - `mapsUrl`: tautan Google Maps lokasi usaha.
   - `mapsEmbedUrl`: di Google Maps pilih **Bagikan → Sematkan peta**, lalu salin nilai `src="..."`. Kosongkan (`""`) jika tidak ingin menampilkan peta.
3. `sosmed`: isi tautan Instagram, Facebook, atau TikTok. Yang dikosongkan tidak ditampilkan.
4. `paket`: nama paket, isi, dan `hargaMulai` (angka tanpa titik, misalnya `2500000`). Paket dengan `"unggulan": true` diberi sorotan.
5. `kalkulator`: harga kamera, perekam (DVR/NVR) per jumlah channel, harddisk, biaya pasang dan kabel per titik, biaya setting akses HP, serta `margin` (rentang ±, misalnya `0.15` berarti ±15%).
6. `portofolio`: judul, kategori (`Rumah`, `Toko`, `Kantor`, atau `Instansi`), lokasi, tahun, jumlah kamera, deskripsi, dan `foto`.
   - Simpan foto di `public/img/portofolio/`, lalu tulis path-nya seperti `/img/portofolio/nama-foto.jpg`.
   - Ukuran yang disarankan: lebar sekitar 1200 px, rasio 6:5, dan sudah dikompres.
7. `klien` dan `testimoni`: hanya cantumkan klien dan testimoni asli yang sudah memberi izin. Hapus semua entri yang berakhiran `(contoh)`. Logo klien boleh dikosongkan; jika dikosongkan, yang tampil adalah namanya.
8. `faq`, `layanan`, `statistik`, `garansi`, `areaLayanan`.
9. Setelah semua diganti, ubah `"dummy": true` menjadi `"dummy": false`. Pita kuning dan peringatan saat build akan hilang, dan website mulai boleh diindeks Google. Selama masih `true`, halaman diberi tag `noindex` agar data contoh tidak muncul di hasil pencarian.
10. Ganti logo di `public/favicon.svg` (dipakai juga di header lewat `logo`).

Jalankan `npm test`. Tes akan gagal jika, misalnya, nomor WhatsApp tidak berformat `62…` atau kategori portofolio salah ketik.

Untuk menambah artikel panduan, buat file `.md` baru di `src/content/panduan/` dengan bagian pembuka (frontmatter) `judul`, `ringkasan`, dan `tanggal`, seperti pada `server-cctv-shinobi.md`.

## Tutorial hosting di GitHub Pages

GitHub Pages menerbitkan hasil build statis Astro. Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) akan menjalankan tes, membuat folder `dist/`, lalu menerbitkannya setiap ada push ke branch `main`.

### 1. Siapkan repository

- Pastikan repository sudah ada di akun GitHub dan branch yang dipakai bernama `main`.
- Untuk memakai GitHub Pages pada paket gratis, jadikan repository **public**. Repository private memerlukan paket GitHub yang mendukung Pages untuk repository private.
- Jika baru meng-clone repository ini, pasang dependency dan pastikan build berhasil:

  ```bash
  npm ci
  npm test
  npm run build
  ```

### 2. Atur alamat situs Astro

Buka [`astro.config.mjs`](astro.config.mjs), lalu ganti `USERNAME` dengan username akun GitHub pemilik repository. Untuk repository project bernama `CCTVICS`, konfigurasi harus seperti ini:

```js
site: 'https://USERNAME.github.io',
base: '/CCTVICS',
```

Contoh: jika username GitHub Anda `novionics`, alamat situsnya adalah `https://novionics.github.io/CCTVICS/`. Nilai `base` harus sama dengan nama repository karena situs project berada di subfolder URL. Jika repository diganti nama, sesuaikan juga `base`.

### 3. Aktifkan GitHub Pages

Di halaman repository GitHub:

1. Buka **Settings → Pages**.
2. Pada bagian **Build and deployment**, pilih **GitHub Actions** sebagai **Source**.
3. Pastikan workflow memiliki izin menerbitkan Pages. Workflow di repository ini sudah mengatur izin `pages: write` dan `id-token: write`.

### 4. Terbitkan website

Commit konfigurasi Astro dan perubahan website, lalu push ke branch `main`:

```bash
git add astro.config.mjs
git commit -m "Configure GitHub Pages"
git push origin main
```

Jika perubahan lain juga ingin diterbitkan, tambahkan file-file tersebut saat menjalankan `git add`. Push ke branch selain `main` tidak memicu deployment otomatis.

### 5. Periksa deployment dan buka situs

1. Di repository, buka tab **Actions** dan pilih workflow **Deploy ke GitHub Pages**.
2. Tunggu job `build` dan `deploy` selesai dengan status berhasil.
3. Buka **Settings → Pages** atau detail deployment pada Actions untuk melihat URL yang diterbitkan. Untuk contoh di atas, URL-nya `https://novionics.github.io/CCTVICS/`.

Setelah setup awal, setiap push ke `main` akan menerbitkan versi baru secara otomatis. Perubahan mungkin perlu beberapa menit sebelum terlihat. Situs ini statis: tidak menjalankan server/backend dan tidak menyediakan database.

### Jika deployment bermasalah

- **Workflow tidak berjalan:** pastikan push dilakukan ke `main` dan workflow tidak dinonaktifkan di tab **Actions**.
- **Job build gagal:** buka log job `build`; workflow memasang dependency dengan `npm ci`, menjalankan `npm test`, lalu `npm run build`.
- **Halaman terbuka tetapi gambar atau tautan rusak:** pastikan `base` di `astro.config.mjs` sesuai nama repository (untuk project ini `/CCTVICS`). Jangan mengubahnya menjadi `/` kecuali menggunakan domain sendiri atau repository user/organization Pages.
- **404 setelah job berhasil:** pastikan **Settings → Pages → Source** menggunakan **GitHub Actions**, lalu gunakan URL Pages yang ditampilkan GitHub.

Jangan pernah menaruh kata sandi, token, atau URL kamera klien di repository ini.

### Memakai domain sendiri

Misalnya `cctvbanjar.com`:

1. Di `astro.config.mjs`, ubah `site` menjadi `'https://cctvbanjar.com'` dan `base` menjadi `'/'`.
2. Buat file `public/CNAME` yang berisi satu baris: `cctvbanjar.com`.
3. Atur DNS domain sesuai [petunjuk custom domain GitHub Pages](https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site).
4. Di **Settings → Pages**, masukkan domain tersebut pada bagian **Custom domain** dan ikuti verifikasi yang ditampilkan GitHub.

## Struktur

```
src/data/bisnis.json        semua data usaha (edit di sini)
src/components/             bagian-bagian halaman
src/pages/                  halaman website
src/content/panduan/        artikel panduan (Markdown)
src/lib/                    logika kalkulator, tautan WhatsApp, URL
public/                     gambar, favicon
tests/                      tes otomatis (Vitest)
```

## Pembuat

Website ini dibuat oleh **novionics.tech**.
