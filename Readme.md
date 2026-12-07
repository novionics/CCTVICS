# Server CCTV Lokal dengan Shinobi

Panduan untuk mencoba menggabungkan kamera CCTV IP ke satu dashboard dan merekamnya di laptop bekas menggunakan **Ubuntu Server** dan **Shinobi**. Dashboard dibuka dari perangkat lain di jaringan lokal.

> [!IMPORTANT]
> Laptop yang dibahas memiliki Intel Celeron dan RAM 2 GB. Ini konfigurasi terbatas dan berada di bawah estimasi resmi Shinobi untuk beberapa kamera. Mulai dengan satu kamera, pantau penggunaan CPU/RAM, lalu tambah kamera satu per satu. Hasilnya bergantung pada model laptop, codec, resolusi, frame rate, bitrate, dan pengaturan live view.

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
- [Unduh Ubuntu Server](https://ubuntu.com/download/server)
