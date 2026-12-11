# Website Jasa CCTV Kota Banjar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Website statis company profile + portofolio jasa CCTV Kota Banjar yang mendorong pengunjung chat WhatsApp, dengan semua data usaha di satu file JSON berisi data dummy.

**Architecture:** Astro static site. Semua data usaha di `src/data/bisnis.json` (dibaca komponen lewat tipe `Bisnis`). Logika murni (kalkulator, tautan WA, URL base-aware) di `src/lib/*` dengan unit test Vitest. JS di browser hanya untuk kalkulator, filter portofolio, menu mobile. Deploy GitHub Pages via Actions.

**Tech Stack:** Astro (versi stabil terbaru, TypeScript strict), Vitest, @astrojs/sitemap, CSS biasa (tanpa framework UI), GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-11-website-jasa-cctv-banjar-design.md`

## Global Constraints

- Semua teks UI dalam Bahasa Indonesia.
- Tidak ada data usaha yang di-hardcode di komponen; semuanya dari `src/data/bisnis.json`.
- Semua tautan internal & aset memakai helper `url()` (sadar `base`); `astro.config.mjs`: `site: 'https://USERNAME.github.io'`, `base: '/CCTVICS'`.
- Semua tautan WA dibuat lewat `waLink()`; format `https://wa.me/<digit>?text=<encodeURIComponent(pesan)>`.
- Dummy: `"dummy": true`, nama `"Banjar CCTV (DUMMY)"`, WA `6281200000000`, email `@example.com`, nama klien/testimoni berakhiran `(contoh)`, foto portofolio berupa SVG placeholder lokal.
- JS klien hanya: kalkulator, filter portofolio, menu mobile. Tanpa framework UI (React/Vue/Tailwind tidak dipakai).
- Mobile-first; tombol WA warna hijau WhatsApp `#25D366` (teks gelap untuk kontras); warna utama navy/arang.
- Tanpa backend, login, pembayaran.

## Review Focus

1. Input kalkulator tidak wajar (0, negatif, kosong/NaN, desimal, >16) → tidak crash; 0/invalid menampilkan pesan isi jumlah kamera, >16 menampilkan ajakan survei. (Test di Task 2.)
2. Nomor WA ditulis pemilik dengan format lokal (`0812-0000-0000`, `+62 812…`) → tautan tetap `wa.me/62812…`. (Test di Task 2.)
3. Situs dibuka di subpath `/CCTVICS/` → aset, navigasi, sitemap, JSON-LD tidak 404. (Test `url()` di Task 1 + cek build di Task 7.)
4. Field opsional kosong (`sosmed.*`, `mapsEmbedUrl`, `klien[].logo`, `portofolio` kosong) → bagian/ikon disembunyikan, bukan elemen rusak. (Cek manual di Task 5 dengan mengosongkan sementara.)
5. JS mati/gagal → FAQ tetap bisa dibuka (`<details>`), portofolio menampilkan semua item, kalkulator menampilkan `<noscript>` berisi ajakan WA.

---

### Task 1: Scaffold Astro, data dummy, layout dasar

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`
- Create: `src/lib/types.ts`, `src/lib/url.ts`, `src/data/bisnis.json`, `src/lib/bisnis.ts`
- Create: `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/PitaDummy.astro`, `src/pages/index.astro` (sementara: hanya layout + judul)
- Create: `public/favicon.svg`
- Test: `tests/url.test.ts`, `tests/bisnis.test.ts`

**Interfaces:**
- Produces:
  - `url(path: string): string` di `src/lib/url.ts`: gabung `import.meta.env.BASE_URL` + path tanpa double slash; path absolut eksternal (`http…`, `mailto:`, `tel:`, `#…`) dikembalikan apa adanya.
  - `src/lib/types.ts`: `interface Bisnis` sesuai field spec bagian "Data usaha" (+ `dummy: boolean`), dan `KonfigKalkulator`, `JenisKamera = 'analog' | 'ip'` (dipakai Task 2).
  - `bisnis: Bisnis` di `src/lib/bisnis.ts` (import JSON, diketik). Saat modul dimuat dan `bisnis.dummy === true`, `console.warn('[bisnis] Masih memakai DATA DUMMY — ganti src/data/bisnis.json')`.
  - `Base.astro` props: `{ title: string; description: string; }`; menyertakan `<PitaDummy/>`, slot `head` opsional, `<slot/>`.

- [ ] **Step 1:** Inisialisasi: `npm create astro@latest . -- --template minimal --typescript strict --no-git --install`, lalu `npm i -D vitest` dan `npm i @astrojs/sitemap`. Tambah script `"test": "vitest run"`. Set `site`/`base` per Global Constraints, integrasi sitemap.
- [ ] **Step 2: Tulis test yang gagal** `tests/url.test.ts` (mock `import.meta.env.BASE_URL = '/CCTVICS/'` via `vi.stubEnv('BASE_URL','/CCTVICS/')`):
  - `url('/') === '/CCTVICS/'`, `url('/portofolio') === '/CCTVICS/portofolio'`, `url('img/a.svg') === '/CCTVICS/img/a.svg'`
  - `url('https://x.com') === 'https://x.com'`, `url('#kontak') === '#kontak'`, `url('tel:0812') === 'tel:0812'`
  - Dengan `BASE_URL='/'`: `url('/portofolio') === '/portofolio'`
- [ ] **Step 3:** `tests/bisnis.test.ts`: `bisnis.nama` tidak kosong; `bisnis.kontak.whatsapp` cocok `/^62\d{8,13}$/`; `paket.length === 3`; `layanan.length >= 6`; `portofolio.length >= 6`; setiap `portofolio[].kategori` ∈ `['Rumah','Toko','Kantor','Instansi']`; `faq.length >= 5`; `kalkulator.margin` di (0,1).
- [ ] **Step 4:** Jalankan `npm test` → FAIL (modul belum ada).
- [ ] **Step 5:** Implementasi `url.ts`, `types.ts`, `bisnis.ts`, dan isi `bisnis.json` dummy lengkap (6 layanan per spec; 3 paket Rumah/Toko/Kantor-Instansi dengan harga mulai wajar mis. Rp2.500.000/Rp4.500.000/Rp9.000.000; ≥6 portofolio lintas kategori berlokasi kecamatan Kota Banjar: Banjar, Purwaharja, Pataruman, Langensari; ≥4 klien & 3 testimoni bertanda `(contoh)`; ≥5 FAQ; `kalkulator` memakai angka contoh dari Task 2; `areaLayanan` termasuk Kota Banjar, Ciamis, Pangandaran, Cilacap barat).
- [ ] **Step 6:** `global.css` (variabel warna, tipografi font sistem, `.container`, `.btn`, `.btn-wa`, fokus terlihat), `Base.astro` (lang="id", meta viewport, title, description, favicon via `url()`), `PitaDummy.astro` (render hanya jika `bisnis.dummy`).
- [ ] **Step 7:** `npm test` → PASS; `npm run build` → sukses, log memuat peringatan DATA DUMMY.
- [ ] **Step 8: Commit** `git add -A && git commit -m "feat: scaffold Astro, data dummy usaha, layout dasar"`

### Task 2: Logika kalkulator & tautan WhatsApp

**Files:**
- Create: `src/lib/kalkulator.ts`, `src/lib/wa.ts`
- Test: `tests/kalkulator.test.ts`, `tests/wa.test.ts`

**Interfaces:**
- Consumes: `KonfigKalkulator`, `JenisKamera` dari `src/lib/types.ts`.
- Produces:
  - `interface KonfigKalkulator { hargaKamera: Record<JenisKamera, number>; biayaPasangPerTitik: number; kabelPerTitik: number; hargaPerekam: Record<JenisKamera, Record<'4'|'8'|'16', number>>; hargaHdd: Record<string, number>; biayaAksesHp: number; margin: number; maksKamera: number }`
  - `interface InputKalkulator { jumlahKamera: number; jenis: JenisKamera; hdd: string; aksesHp: boolean }`
  - `type HasilKalkulator = { status: 'ok'; kanal: 4|8|16; subtotal: number; min: number; max: number } | { status: 'survei' } | { status: 'invalid' }`
  - `kanalPerekam(jumlah: number): 4 | 8 | 16 | null`
  - `hitungPerkiraan(input: InputKalkulator, k: KonfigKalkulator): HasilKalkulator`
  - `formatRupiah(n: number): string` → `Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0})`, spasi non-breaking dinormalkan ke tanpa spasi: `"Rp3.450.000"`.
  - `normalisasiNomor(nomor: string): string` (hapus non-digit; awalan `0` → `62`; awalan `62` tetap).
  - `waLink(nomor: string, pesan: string): string`
  - `pesanKalkulator(input: InputKalkulator, hasil: HasilKalkulator & {status:'ok'}): string` — pesan multi-baris berisi jumlah, jenis, HDD, akses HP, rentang.

Konfig uji (juga dipakai sebagai `kalkulator` di `bisnis.json`): `hargaKamera {analog:250000, ip:450000}`, `biayaPasangPerTitik 150000`, `kabelPerTitik 100000`, `hargaPerekam {analog:{4:600000,8:1000000,16:1800000}, ip:{4:1000000,8:1600000,16:2800000}}`, `hargaHdd {"500GB":450000,"1TB":700000,"2TB":1000000}`, `biayaAksesHp 150000`, `margin 0.15`, `maksKamera 16`.

- [ ] **Step 1: Tulis test yang gagal** `tests/kalkulator.test.ts`:
  - `kanalPerekam(1)===4`, `(4)===4`, `(5)===8`, `(8)===8`, `(9)===16`, `(16)===16`, `(17)===null`
  - 4 analog, 1TB, aksesHp true → `{status:'ok', kanal:4, subtotal:3450000, min:2950000, max:3950000}`
  - 5 ip, 2TB, aksesHp false → subtotal `5*(450000+150000+100000)+1600000+1000000 = 6100000`, kanal 8, min `5200000` (5185000→5200000), max `7000000` (7015000→7000000)
  - jumlah 17 → `{status:'survei'}`; jumlah 0, -1, NaN, 2.5 → `{status:'invalid'}`; hdd tidak dikenal → `{status:'invalid'}`
  - `formatRupiah(3450000) === 'Rp3.450.000'`
- [ ] **Step 2:** `tests/wa.test.ts`:
  - `normalisasiNomor('0812-0000-0000')==='6281200000000'`, `('+62 812 0000 0000')==='6281200000000'`, `('6281200000000')==='6281200000000'`
  - `waLink('0812 0000 0000','Halo, saya mau pasang CCTV & tanya harga') === 'https://wa.me/6281200000000?text=Halo%2C%20saya%20mau%20pasang%20CCTV%20%26%20tanya%20harga'`
  - `pesanKalkulator(...)` untuk kasus 4 analog memuat `'4 kamera'`, `'Analog'`, `'1TB'`, `'Rp2.950.000 – Rp3.950.000'`
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** Implementasi. Pembulatan: `Math.round(n/50000)*50000`. Validasi: `Number.isInteger(jumlah) && jumlah >= 1`, lalu `> maksKamera` → survei.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6: Commit** `git commit -am "feat: logika kalkulator perkiraan harga dan tautan WhatsApp"` (sertakan file baru dengan `git add`).

### Task 3: Beranda bagian atas — header, hero, layanan, paket, cara kerja, footer, tombol WA melayang

**Files:**
- Create: `src/components/Header.astro`, `Hero.astro`, `Layanan.astro`, `Paket.astro`, `CaraKerja.astro`, `Footer.astro`, `TombolWA.astro`, `Ikon.astro`
- Modify: `src/layouts/Base.astro` (sisipkan Header, Footer, TombolWA), `src/pages/index.astro`

**Interfaces:**
- Consumes: `bisnis`, `url()`, `waLink()`, `formatRupiah()`.
- Produces: `Ikon.astro` props `{ nama: string; ukuran?: number }` — SVG inline untuk nama ikon yang dipakai `layanan[].ikon` (mis. `pasang`, `perbaikan`, `kustom`, `perawatan`, `server`, `hp`, `wa`, `lokasi`, `telepon`, `email`, `jam`). Anchor id bagian beranda: `#layanan`, `#harga`, `#kalkulator`, `#portofolio`, `#tentang`, `#faq`, `#kontak`.

- [ ] **Step 1:** Header: nama/logo (link `url('/')`), nav ke anchor di atas (link berbentuk `url('/#harga')` agar jalan dari halaman lain), tombol WA kecil, menu mobile (`<button aria-expanded>` + skrip kecil). 
- [ ] **Step 2:** Hero: H1 "Pasang CCTV di Kota Banjar, bisa dipantau dari HP", "Mulai {formatRupiah(min paket.hargaMulai)}", tombol **Chat WhatsApp** (pesan umum) & **Lihat paket harga** (`#harga`), 3 poin kepercayaan dari `bisnis.garansi`/statistik/area.
- [ ] **Step 3:** Layanan (grid kartu dari `layanan[]`), Paket (3 kartu, `unggulan` disorot, tombol "Tanya paket ini" → `waLink` pesan `Halo, saya tertarik Paket {nama}`), CaraKerja (4 langkah: Konsultasi → Survei lokasi → Pemasangan → Serah terima & garansi), Footer (kontak, area, sosmed yang terisi saja, tautan Panduan, ©tahun), TombolWA melayang (`position: fixed`, `aria-label="Chat WhatsApp"`).
- [ ] **Step 4:** `npm run build` sukses; `npm run preview` dan cek di lebar 375px & 1280px: tidak ada scroll horizontal, semua tombol WA membuka `https://wa.me/6281200000000?...`.
- [ ] **Step 5: Commit** `feat: beranda bagian header, hero, layanan, paket, cara kerja`

### Task 4: Komponen kalkulator perkiraan harga

**Files:**
- Create: `src/components/Kalkulator.astro`
- Modify: `src/pages/index.astro` (setelah Paket)

**Interfaces:**
- Consumes: `hitungPerkiraan`, `formatRupiah`, `pesanKalkulator`, `waLink` (diimport di `<script>` Astro, ter-bundle), `bisnis.kalkulator` dan `bisnis.kontak.whatsapp` (diteruskan lewat `data-*` atribut JSON di elemen root).

- [ ] **Step 1:** Form berlabel: jumlah kamera (`<input type=number min=1 max=16>` + tombol −/+), jenis (radio Analog/IP dengan penjelasan singkat), HDD (select dari kunci `hargaHdd`), akses HP (checkbox). Hasil di `<output aria-live="polite">`: rentang + catatan "Perkiraan. Harga final setelah survei lokasi gratis." + tombol "Kirim rincian ke WhatsApp". Status `survei` → teks "Lebih dari 16 kamera? Kami survei dulu, gratis." + tombol WA; status `invalid` → "Masukkan jumlah kamera 1–16", tombol WA disembunyikan.
- [ ] **Step 2:** `<noscript>`: "Kalkulator butuh JavaScript. Tanyakan harga langsung via WhatsApp" + tautan WA.
- [ ] **Step 3:** Cek manual di preview: 4 analog 1TB + akses HP → "Rp2.950.000 – Rp3.950.000"; 17 → pesan survei; kosongkan input → pesan invalid, tidak ada error di console.
- [ ] **Step 4: Commit** `feat: kalkulator perkiraan harga di beranda`

### Task 5: Portofolio, klien, testimoni, tentang, FAQ, kontak + halaman /portofolio

**Files:**
- Create: `src/components/KartuProyek.astro`, `PortofolioRingkas.astro`, `Klien.astro`, `Testimoni.astro`, `Tentang.astro`, `FAQ.astro`, `Kontak.astro`, `src/pages/portofolio.astro`
- Create: `public/img/portofolio/placeholder-rumah.svg`, `placeholder-toko.svg`, `placeholder-kantor.svg`, `placeholder-instansi.svg` (ilustrasi sederhana bertuliskan "Foto contoh")
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `bisnis`, `url()`, `waLink()`, `Ikon`.
- Produces: `KartuProyek.astro` props `{ proyek: Bisnis['portofolio'][number] }`, root punya `data-kategori={proyek.kategori}`.

- [ ] **Step 1:** PortofolioRingkas: 6 proyek pertama + tautan `url('/portofolio')`; seluruh bagian disembunyikan jika `portofolio` kosong. Gambar `loading="lazy"`, `width/height` eksplisit, alt = judul + lokasi.
- [ ] **Step 2:** Klien (nama atau logo jika ada), Testimoni, Tentang (deskripsi, tahun berdiri, statistik, areaLayanan), FAQ (`<details><summary>`), Kontak (WA, telepon `tel:`, email `mailto:`, alamat, jam, iframe `loading="lazy"` hanya jika `mapsEmbedUrl` terisi, tombol "Buka di Google Maps" jika `mapsUrl` terisi).
- [ ] **Step 3:** `/portofolio`: judul, tombol filter (Semua/Rumah/Toko/Kantor/Instansi, `aria-pressed`), grid semua `KartuProyek`, skrip filter menyembunyikan via atribut `hidden`; tanpa JS semua tampil. CTA WA di bawah.
- [ ] **Step 4:** Cek manual: filter tiap kategori; kosongkan sementara `mapsEmbedUrl` dan `sosmed.instagram` → tidak ada iframe/ikon kosong; kembalikan nilainya.
- [ ] **Step 5:** `npm run build` sukses. **Commit** `feat: portofolio, klien, testimoni, FAQ, kontak`

### Task 6: Halaman panduan dari README & README baru

**Files:**
- Create: `src/content.config.ts`, `src/content/panduan/server-cctv-shinobi.md`, `src/pages/panduan/index.astro`, `src/pages/panduan/[slug].astro`, `src/styles/prose.css`
- Modify: `Readme.md` (ditulis ulang)

**Interfaces:**
- Consumes: `Base.astro`, `url()`, `waLink()`.
- Produces: collection `panduan` dengan frontmatter `{ judul: string; ringkasan: string; tanggal: Date }` (glob loader `src/content/panduan/*.md`).

- [ ] **Step 1:** Salin isi `Readme.md` lama apa adanya ke `server-cctv-shinobi.md` + frontmatter (`judul: "Server CCTV Lokal dengan Shinobi"`, tanggal 2026-12-07). Ubah `> [!IMPORTANT]` menjadi `> **Penting:** …`. Hapus H1 dari body (judul dari frontmatter).
- [ ] **Step 2:** `[slug].astro`: render konten dengan `prose.css` (tabel bisa scroll horizontal, blok kode `overflow-x:auto`), kotak CTA "Butuh dipasangkan? Chat kami" di atas & bawah. `panduan/index.astro`: daftar artikel.
- [ ] **Step 3:** Cek manual: setiap tautan daftar isi melompat ke heading yang benar (perbaiki anchor di Markdown jika id buatan Astro berbeda, mis. `#1-persiapkan-laptop-dan-media-instalasi`).
- [ ] **Step 4:** Tulis ulang `Readme.md`: ringkas proyek, `npm install` / `npm run dev` / `npm test` / `npm run build`, **cara mengganti data dummy** (edit `src/data/bisnis.json`, ganti foto di `public/img/`, set `"dummy": false`), cara pakai domain sendiri (`site`/`base`), deploy GitHub Pages (Settings → Pages → Source: GitHub Actions; repo harus publik untuk paket gratis), tautan ke panduan Shinobi di website.
- [ ] **Step 5:** `npm run build` sukses. **Commit** `feat: halaman panduan Shinobi dan README website`

### Task 7: SEO, 404, robots, deploy workflow

**Files:**
- Create: `src/components/SEO.astro` (dipakai di `Base.astro`), `src/pages/404.astro`, `src/pages/robots.txt.ts`, `.github/workflows/deploy.yml`
- Modify: `src/layouts/Base.astro`

**Interfaces:**
- Consumes: `bisnis`, `url()`, `Astro.site`.

- [ ] **Step 1:** SEO: canonical (`new URL(Astro.url.pathname, Astro.site)`), Open Graph (title, description, `og:locale id_ID`, image `public/og.png` 1200×630 sederhana — boleh SVG yang dikonversi atau PNG polos dengan nama usaha), JSON-LD `LocalBusiness` (name, telephone, email, address `addressLocality: "Kota Banjar"`, `addressRegion: "Jawa Barat"`, areaServed, url, openingHours) di beranda. Judul beranda memuat "Jasa Pasang CCTV Banjar".
- [ ] **Step 2:** `robots.txt.ts` mengembalikan `User-agent: *\nAllow: /\nSitemap: <site+base>sitemap-index.xml`. 404: pesan + tombol ke beranda & WA.
- [ ] **Step 3:** `deploy.yml`: on push `main` + `workflow_dispatch`; job build: checkout, setup-node (LTS, cache npm), `npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact` (path `dist`); job deploy: `actions/deploy-pages`, permissions `pages: write`, `id-token: write`.
- [ ] **Step 4:** Verifikasi: `npm test && npm run build` sukses; `grep -r 'href="/' dist --include=*.html | grep -v '/CCTVICS/'` tidak mengembalikan apa-apa (selain tautan eksternal); `dist/sitemap-index.xml` dan `dist/robots.txt` ada; JSON-LD di `dist/index.html` valid JSON.
- [ ] **Step 5: Commit** `feat: SEO lokal, 404, robots, dan workflow deploy GitHub Pages`
