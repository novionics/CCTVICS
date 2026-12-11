export type JenisKamera = 'analog' | 'ip';
export type KategoriProyek = 'Rumah' | 'Toko' | 'Kantor' | 'Instansi';

export interface KonfigKalkulator {
  hargaKamera: Record<JenisKamera, number>;
  biayaPasangPerTitik: number;
  kabelPerTitik: number;
  hargaPerekam: Record<JenisKamera, Record<'4' | '8' | '16', number>>;
  hargaHdd: Record<string, number>;
  biayaAksesHp: number;
  margin: number;
  maksKamera: number;
}

export interface Layanan {
  judul: string;
  deskripsi: string;
  ikon: string;
}

export interface Paket {
  nama: string;
  untuk: string;
  hargaMulai: number;
  isi: string[];
  unggulan: boolean;
}

export interface Proyek {
  judul: string;
  kategori: KategoriProyek;
  lokasi: string;
  tahun: number;
  jumlahKamera: number;
  deskripsi: string;
  foto: string;
}

export interface Bisnis {
  dummy: boolean;
  nama: string;
  tagline: string;
  deskripsi: string;
  tahunBerdiri: number;
  logo: string;
  kontak: {
    whatsapp: string;
    telepon: string;
    email: string;
    alamat: string;
    jamOperasional: string;
    mapsUrl: string;
    mapsEmbedUrl: string;
  };
  sosmed: { instagram: string; facebook: string; tiktok: string };
  areaLayanan: string[];
  garansi: string;
  statistik: { angka: string; label: string }[];
  layanan: Layanan[];
  paket: Paket[];
  kalkulator: KonfigKalkulator;
  portofolio: Proyek[];
  klien: { nama: string; logo: string }[];
  testimoni: { nama: string; peran: string; isi: string }[];
  faq: { tanya: string; jawab: string }[];
}
