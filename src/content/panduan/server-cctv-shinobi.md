---
judul: "Server CCTV Lokal dengan Shinobi"
ringkasan: "Panduan merekam beberapa kamera IP ke satu dashboard memakai laptop bekas, Ubuntu Server, dan Shinobi, lengkap dengan akses jarak jauh yang aman."
tanggal: 2026-12-07
---

Panduan untuk mencoba menggabungkan kamera CCTV IP ke satu dashboard dan merekamnya di laptop bekas menggunakan **Ubuntu Server** dan **Shinobi**. Dashboard dibuka dari perangkat lain di jaringan lokal.

> **Penting:** Laptop yang dibahas memiliki Intel Celeron dan RAM 2 GB. Ini konfigurasi terbatas dan berada di bawah estimasi resmi Shinobi untuk beberapa kamera. Mulai dengan satu kamera, pantau penggunaan CPU/RAM, lalu tambah kamera satu per satu. Hasilnya bergantung pada model laptop, codec, resolusi, frame rate, bitrate, dan pengaturan live view.

## Daftar isi

- [Ringkasan kebutuhan](#ringkasan-kebutuhan)
- [Batasan dan keamanan](#batasan-dan-keamanan)
- [1. Persiapan](#1-persiapkan-laptop-dan-media-instalasi)
- [2. Instal Ubuntu Server](#2-instal-ubuntu-server)
- [3. Atur laptop agar tetap menyala](#3-atur-laptop-agar-tetap-menyala-saat-ditutup)
- [4. Instal Shinobi](#4-instal-shinobi)
- [5. Buka dashboard](#5-buka-dashboard-shinobi)
- [6. Tambahkan dan uji kamera](#6-tambahkan-dan-uji-kamera)
- [7. Siapkan penyimpanan rekaman](#7-siapkan-penyimpanan-rekaman)
- [Akses jarak jauh](#akses-jarak-jauh)
- [Pola penerapan untuk beberapa klien](#pola-penerapan-untuk-beberapa-klien)
- [Pemecahan masalah](#pemecahan-masalah)
- [Referensi](#referensi)

## Ringkasan kebutuhan

| Bagian | Saran |
|---|---|
| Sistem operasi | Ubuntu Server 22.04 LTS tanpa desktop, versi yang dicantumkan Shinobi sebagai telah diuji untuk penggunaan CPU |
| Server | Laptop Intel Celeron, RAM 2 GB; uji beban sebelum digunakan terus-menerus |
| Kamera | Kamera IP yang menyediakan ONVIF atau RTSP |
| Jaringan | Sambungkan server ke router dengan kabel LAN bila memungkinkan |
| Penyimpanan | Sediakan ruang rekaman terpisah; kapasitas tergantung jumlah kamera, bitrate, dan lama penyimpanan |
| Akses dashboard | Browser HP/komputer lain yang terhubung ke jaringan lokal yang sama |

Shinobi dipilih karena menyediakan dashboard berbasis web dan opsi perekaman tanpa meng-encode ulang stream jika kamera, codec, dan pengaturannya kompatibel. Pengaturan `copy` dapat mengurangi kerja encoding, tetapi tidak menjamin semua fungsi live view berjalan ringan.

## Batasan dan keamanan

- RAM 2 GB sangat terbatas untuk server dan aplikasi NVR. Jangan menganggap laptop ini pasti mampu menangani 2–4 kamera; mulai dari satu kamera dan lakukan uji rekam serta pemutaran.
- Jangan aktifkan analisis objek atau deteksi gerakan berbasis server sebelum memastikan laptop mampu menanganinya. Deteksi gerakan juga dapat menggunakan CPU.
- Jika kamera menyediakan sub-stream, coba gunakan untuk live view. Gunakan stream utama untuk rekaman hanya jika performa dan kapasitas penyimpanan mencukupi.
- Perekaman `copy` tidak sama dengan live view tanpa pemrosesan. Beban live view bergantung pada konfigurasi Shinobi, kamera, browser, dan codec.
- Jangan membuka port dashboard ke internet atau melakukan port-forwarding untuk akses publik. Gunakan hanya di jaringan lokal, dan ganti kredensial bawaan jika ada.
- Simpan alamat RTSP yang berisi nama pengguna atau kata sandi secara privat. Jangan unggah kredensial kamera ke README, tangkapan layar publik, atau repositori.
- Instalasi Ubuntu dapat menghapus data pada disk yang dipilih. Cadangkan data penting sebelum melanjutkan.

## 1. Persiapkan laptop dan media instalasi

1. Siapkan flashdisk minimal 8 GB dan komputer lain untuk membuat media instalasi.
2. Unduh ISO Ubuntu Server 22.04 LTS dari [halaman unduhan Ubuntu Server](https://ubuntu.com/download/server).
3. Buat flashdisk installer, misalnya dengan Rufus di Windows.
4. Sambungkan laptop server ke router dengan kabel LAN.
5. Pastikan data di disk laptop sudah dicadangkan.

## 2. Instal Ubuntu Server

1. Nyalakan laptop dan buka menu boot (tombolnya berbeda menurut merek, umumnya F2, F12, Esc, atau Del). Pilih flashdisk.
2. Ikuti petunjuk installer Ubuntu:
   - Pilih bahasa dan tata letak keyboard.
   - Pilih instalasi Ubuntu Server. Jangan pasang desktop grafis agar penggunaan sumber daya lebih rendah.
   - Pastikan adaptor LAN tersambung dan memperoleh alamat IP melalui DHCP.
   - Pilih disk instalasi dengan hati-hati. Opsi menggunakan seluruh disk akan menghapus isi disk tersebut.
   - Buat nama server, nama pengguna, dan kata sandi.
   - Pasang OpenSSH Server jika ingin mengelola server dari komputer lain.
3. Selesaikan instalasi, reboot, lalu cabut flashdisk.
4. Catat alamat IP yang ditampilkan. Untuk memudahkan akses jangka panjang, buat reservasi DHCP untuk laptop ini di pengaturan router.

## 3. Atur laptop agar tetap menyala saat ditutup

Setelah login di terminal Ubuntu, ubah pengaturan saat tutup laptop:

```bash
sudo nano /etc/systemd/logind.conf
```

Cari baris `HandleLidSwitch` dan atur menjadi:

```ini
HandleLidSwitch=ignore
```

Jika barisnya diawali `#`, hapus tanda tersebut. Simpan dengan `Ctrl+O`, tekan `Enter`, lalu keluar dengan `Ctrl+X`. Terapkan pengaturan:

```bash
sudo systemctl restart systemd-logind
```

Uji terlebih dahulu bahwa laptop tetap aktif saat penutup ditutup. Pastikan ventilasi tidak terhalang; jangan menutup laptop jika hal itu menyebabkan panas berlebih.

## 4. Instal Shinobi

Ikuti petunjuk terbaru di [dokumentasi instalasi resmi Shinobi](https://docs.shinobi.video/installation/ninja-way). Dokumentasi tersebut mencantumkan Ubuntu 22.04 sebagai sistem yang telah diuji untuk penggunaan CPU.

Installer resmi berjalan dengan hak akses root dan memasang perangkat lunak dari sumber. Pastikan URL yang digunakan cocok dengan dokumentasi resmi sebelum menjalankannya.

```bash
sudo su
sh <(curl -s https://cdn.shinobi.video/installers/shinobi-install.sh)
```

Ikuti pilihan yang ditampilkan installer untuk Ubuntu. Simpan informasi akun dan port akses yang ditampilkan setelah instalasi; hindari membagikannya ke publik. Jika installer gagal, jangan mencoba perintah dari sumber lain secara acak—periksa dokumentasi dan log installer.

## 5. Buka dashboard Shinobi

Dari HP atau komputer yang terhubung ke jaringan lokal yang sama, buka alamat yang ditampilkan installer. Umumnya dashboard memakai port `8080`:

```text
http://ALAMAT-IP-SERVER:8080
```

Contoh jika alamat IP server adalah `192.168.1.50`:

```text
http://192.168.1.50:8080
```

Halaman pengelolaan Superuser umumnya berada di `/super`:

```text
http://ALAMAT-IP-SERVER:8080/super
```

Gunakan port dan petunjuk akun yang benar-benar diberikan oleh installer. Buat akun pemantauan tersendiri, gunakan kata sandi yang kuat, dan jangan gunakan kredensial default untuk pemakaian rutin.

## 6. Tambahkan dan uji kamera

1. Pastikan kamera dan server terhubung ke jaringan lokal. Aktifkan ONVIF atau RTSP di kamera jika diperlukan.
2. Di Shinobi, gunakan pencarian ONVIF jika tersedia atau masukkan alamat stream RTSP kamera secara manual.
3. Pilih satu kamera terlebih dahulu. Isi URL RTSP dan kredensial kamera hanya di konfigurasi lokal Shinobi.
4. Atur mode kamera agar merekam sesuai kebutuhan. Untuk mengurangi pemrosesan di server berspesifikasi rendah:
   - Gunakan perekaman tanpa re-encoding (`copy`) jika tersedia dan kompatibel dengan stream kamera.
   - Hindari encoding ulang dan deteksi gerakan berbasis server selama uji awal.
   - Coba sub-stream kamera untuk live view jika tersedia.
5. Simpan konfigurasi, lalu uji live view, rekaman, dan pemutaran. Jalankan `top` di terminal server saat menguji untuk melihat penggunaan CPU dan RAM.
6. Tambahkan kamera berikutnya satu per satu hanya jika server tetap stabil.

Nama menu dan opsi dapat berbeda menurut versi Shinobi. Periksa [dokumentasi Shinobi](https://docs.shinobi.video/) jika label pengaturan pada instalasi Anda tidak sama. Pastikan rekaman benar-benar dapat diputar sebelum mengandalkannya.

## 7. Siapkan penyimpanan rekaman

Kebutuhan ruang bergantung pada bitrate tiap kamera dan lama penyimpanan yang diinginkan. Perkiraan kasar untuk bitrate konstan:

```text
GB per hari per kamera ≈ bitrate (Mbps) × 10,8
```

Contoh: stream 2 Mbps menggunakan sekitar 21,6 GB per hari atau 151,2 GB per minggu per kamera. Sediakan ruang tambahan karena bitrate dapat berubah dan file memiliki overhead.

Sebelum memakai hard disk eksternal:

1. Cadangkan isinya; memformat disk akan menghapus data.
2. Pastikan disk terpasang dan dapat di-mount kembali setelah server reboot.
3. Atur lokasi penyimpanan Shinobi ke disk tersebut sesuai dokumentasi versi yang digunakan.
4. Uji satu rekaman, reboot server, lalu pastikan Shinobi tetap menyimpan ke lokasi yang benar.

Jangan menyalin perintah format atau mount dari panduan lain sebelum memastikan nama perangkat disk dengan benar. Salah memilih disk dapat menghapus data pada disk lain.

## Akses jarak jauh

Untuk membuka dashboard saat berada di luar rumah, gunakan jaringan privat seperti **Tailscale**. Cara ini tidak memerlukan port forwarding di router atau IP publik statis. Jangan membuka port Shinobi langsung ke internet.

### Tailscale (disarankan)

1. Pasang Tailscale di server Ubuntu mengikuti [petunjuk instalasi resmi untuk Linux](https://tailscale.com/docs/install/linux). Setelah terpasang, jalankan:

   ```bash
   sudo tailscale up
   ```

2. Ikuti tautan autentikasi yang ditampilkan dan masuk ke akun Tailscale Anda.
3. Pasang aplikasi Tailscale di HP, masuk ke akun/tailnet yang sama, lalu aktifkan koneksinya.
4. Cari alamat IP Tailscale server melalui aplikasi atau perintah `tailscale ip -4` di server. Dari HP, buka alamat tersebut dengan port Shinobi:

   ```text
   http://ALAMAT-IP-TAILSCALE:8080
   ```

   Ganti `8080` jika instalasi Shinobi Anda menggunakan port lain.

Pastikan dashboard sudah dapat dibuka dari jaringan lokal terlebih dahulu. Tetap gunakan akun Shinobi dengan kata sandi kuat; koneksi Tailscale membatasi jalur jaringan, tetapi tidak menggantikan autentikasi Shinobi. Batasi perangkat dan pengguna yang diberi akses ke tailnet.

### Cloudflare Tunnel (alternatif)

Tunnel dapat menyediakan akses melalui alamat web tanpa aplikasi VPN di HP, tetapi membuat layanan dapat dijangkau dari internet. Gunakan hanya jika tunnel dilindungi [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/) dengan aturan masuk yang membatasi pengguna. Jangan menerbitkan dashboard Shinobi tanpa lapisan autentikasi tersebut. Ikuti [dokumentasi Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) untuk membuat tunnel; fitur dan persyaratan akun dapat berubah.

### Kualitas streaming dari luar rumah

- Kelancaran live view bergantung pada kecepatan upload internet rumah, bitrate stream yang ditonton, jumlah kamera yang dibuka, dan jaringan HP. Uji satu kamera lebih dulu; gunakan sub-stream beresolusi atau bitrate lebih rendah jika tersedia.
- Akses rekaman atau beberapa live view sekaligus dapat memakai bandwidth lebih besar. Pemantauan jarak jauh tidak mengubah beban server saat kamera merekam.
- Jika hanya perlu melihat live view dan koneksi rumah lambat, aplikasi resmi kamera dapat menjadi alternatif, dengan mempertimbangkan pengaturan privasi dan keamanan akun layanan kamera.

## Pola penerapan untuk beberapa klien

Jika sistem dipasang di beberapa lokasi, perlakukan setiap lokasi sebagai instalasi mandiri: satu server Shinobi, penyimpanan rekaman, konfigurasi kamera, dan identitas akses jarak jauh tersendiri. Hindari memakai ulang kredensial atau data antar-klien.

### Akses perangkat di lokasi klien

- Perangkat di jaringan lokal dapat membuka Shinobi melalui IP lokal server, misalnya `http://192.168.1.50:8080`. Reservasi DHCP pada router membantu menjaga alamat IP tetap sama. Akses lokal dapat tetap berfungsi saat internet mati, selama server dan jaringan lokal tetap aktif.
- Dari luar lokasi, gunakan hostname melalui Cloudflare Tunnel dengan kebijakan Cloudflare Access, atau jaringan privat seperti Tailscale. Tunnel tidak memerlukan port forwarding, tetapi akses publik harus tetap dibatasi dengan kebijakan autentikasi.
- Browser adalah pilihan awal yang paling mudah untuk HP dan komputer. Chrome dapat memasang situs sebagai aplikasi web jika opsi tersebut tersedia; pemasangan ini tidak otomatis membuat sesi login aman atau selalu tersimpan. Jangan menyimpan kata sandi di perangkat kasir atau perangkat bersama.
- [Shinobi Go](https://shinobi.video/go) tercantum sebagai versi beta eksperimental. Uji terlebih dahulu pada perangkat dan server klien, dan pastikan fitur serta persyaratan lisensinya sesuai sebelum menjadikannya cara akses utama.
- Pemutar atau aplikasi pihak ketiga bukan pengganti penuh dashboard Shinobi. Uji kompatibilitas dan hak aksesnya; jangan menaruh URL stream RTSP atau kredensial kamera pada perangkat bersama.

### Akun dan batas akses

Buat akun Shinobi terpisah untuk pemilik dan staf, lalu batasi akun staf ke kamera yang memang perlu dilihat. Shinobi mendukung akun terbatas dengan pengaturan izin per kamera; periksa dan uji izin playback, ekspor, atau penghapusan yang tersedia pada versi terpasang sebelum serah terima.

Pembatasan akun Shinobi saja tidak menjamin akun staf hanya dapat dipakai dari Wi-Fi toko. Jika akses lokal saja merupakan persyaratan, terapkan pembatasan jaringan di router atau firewall dan uji dari jaringan lain. Simpan akun admin untuk pengelolaan, jangan dipakai bersama oleh semua pengguna.

### Pengelolaan beberapa instalasi

- Dashboard Cloudflare dapat membantu mengelola tunnel, tetapi tunnel tidak otomatis memberi akses terminal SSH atau mengelola kamera dan rekaman Shinobi. Jika dukungan jarak jauh melalui SSH dibutuhkan, siapkan akses SSH secara terpisah melalui [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/use-cases/ssh/) atau VPN privat, gunakan identitas individual, dan berikan akses hanya dengan persetujuan klien.
- Utamakan akun Cloudflare milik klien dengan akses dukungan yang didelegasikan. Jika beberapa klien dikelola dalam satu akun, pisahkan hostname, tunnel, kebijakan akses, dan kredensial; batasi siapa yang dapat mengakses tiap instalasi.
- Shinobi juga mendokumentasikan [Management Portal untuk beberapa server](https://docs.shinobi.video/system/central-management), tetapi dokumentasinya menyebut status beta, persyaratan lisensi Pro dan branch tertentu. Verifikasi persyaratan terbaru sebelum mengandalkannya untuk operasional.

### Menyiapkan image dasar

Image Ubuntu/Shinobi yang bersih dapat membantu menstandarkan instalasi, tetapi jangan mengkloning image yang sudah berisi rekaman, kredensial, token tunnel, atau identitas mesin. Buat identitas unik untuk setiap server dan daftarkan tunnel serta akun klien secara terpisah. Uji instalasi, akses lokal/jarak jauh, izin akun, dan pemulihan rekaman pada setiap lokasi; waktu setup bergantung pada jaringan dan kamera klien.

## Pemecahan masalah

| Masalah | Periksa |
|---|---|
| Dashboard tidak bisa dibuka | Pastikan server hidup, alamat IP benar, perangkat berada di jaringan yang sama, dan gunakan port yang ditampilkan installer |
| Kamera tidak ditemukan | Pastikan kamera dan server satu jaringan; periksa ONVIF, alamat IP kamera, serta dukungan RTSP |
| Stream meminta login atau gagal dibuka | Periksa URL RTSP dan kredensial kamera; jangan membagikan URL yang berisi kata sandi |
| Video tersendat atau laptop lambat | Uji satu kamera, kurangi resolusi/bitrate atau live view, gunakan sub-stream, dan hindari encoding ulang serta deteksi berbasis server |
| Rekaman tidak muncul | Pastikan mode rekam aktif, lokasi penyimpanan tersedia, dan disk tidak penuh |
| Laptop panas | Pastikan ventilasi terbuka dan bersihkan pendingin; hentikan pengujian jika suhu tidak aman |

## Referensi

- [Instalasi Shinobi — The Ninja Way](https://docs.shinobi.video/installation/ninja-way)
- [Persyaratan instalasi Shinobi](https://docs.shinobi.video/installation)
- [Rekomendasi perangkat keras Shinobi](https://docs.shinobi.video/installation/hardware)
- [Akun terbatas Shinobi](https://docs.shinobi.video/configure/add-limited-accounts)
- [Memasang situs sebagai aplikasi web di Chrome](https://support.google.com/chrome/answer/9658361?hl=id)
- [Unduh Ubuntu Server](https://ubuntu.com/download/server)
