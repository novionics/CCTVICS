import { describe, expect, it } from 'vitest';
import { normalisasiNomor, pesanKalkulator, waLink } from '../src/lib/wa';

describe('normalisasiNomor', () => {
  it('mengubah format lokal dan +62 ke 62…', () => {
    expect(normalisasiNomor('0812-0000-0000')).toBe('6281200000000');
    expect(normalisasiNomor('+62 812 0000 0000')).toBe('6281200000000');
    expect(normalisasiNomor('6281200000000')).toBe('6281200000000');
  });

  it('memperbaiki +62 0812… dan nomor tanpa awalan 0', () => {
    expect(normalisasiNomor('+62 0812-0000-0000')).toBe('6281200000000');
    expect(normalisasiNomor('812 0000 0000')).toBe('6281200000000');
  });
});

describe('waLink', () => {
  it('membuat URL wa.me dengan pesan ter-encode', () => {
    expect(waLink('0812 0000 0000', 'Halo, saya mau pasang CCTV & tanya harga')).toBe(
      'https://wa.me/6281200000000?text=Halo%2C%20saya%20mau%20pasang%20CCTV%20%26%20tanya%20harga',
    );
  });
});

describe('pesanKalkulator', () => {
  it('memuat rincian pilihan dan rentang harga', () => {
    const pesan = pesanKalkulator(
      { jumlahKamera: 4, jenis: 'analog', hdd: '1TB', aksesHp: true },
      { status: 'ok', kanal: 4, subtotal: 3450000, min: 2950000, max: 3950000 },
    );
    expect(pesan).toContain('4 kamera');
    expect(pesan).toContain('Analog');
    expect(pesan).toContain('1TB');
    expect(pesan).toContain('Rp2.950.000 – Rp3.950.000');
  });
});
