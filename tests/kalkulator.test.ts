import { describe, expect, it } from 'vitest';
import { formatRupiah, hitungPerkiraan, kanalPerekam } from '../src/lib/kalkulator';
import type { KonfigKalkulator } from '../src/lib/types';

const k: KonfigKalkulator = {
  hargaKamera: { analog: 250000, ip: 450000 },
  biayaPasangPerTitik: 150000,
  kabelPerTitik: 100000,
  hargaPerekam: {
    analog: { '4': 600000, '8': 1000000, '16': 1800000 },
    ip: { '4': 1000000, '8': 1600000, '16': 2800000 },
  },
  hargaHdd: { '500GB': 450000, '1TB': 700000, '2TB': 1000000 },
  biayaAksesHp: 150000,
  margin: 0.15,
  maksKamera: 16,
};

describe('kanalPerekam', () => {
  it('memilih kelipatan 4/8/16 terkecil yang cukup', () => {
    expect(kanalPerekam(1)).toBe(4);
    expect(kanalPerekam(4)).toBe(4);
    expect(kanalPerekam(5)).toBe(8);
    expect(kanalPerekam(8)).toBe(8);
    expect(kanalPerekam(9)).toBe(16);
    expect(kanalPerekam(16)).toBe(16);
    expect(kanalPerekam(17)).toBeNull();
  });
});

describe('hitungPerkiraan', () => {
  it('4 kamera analog, 1TB, akses HP', () => {
    expect(hitungPerkiraan({ jumlahKamera: 4, jenis: 'analog', hdd: '1TB', aksesHp: true }, k)).toEqual({
      status: 'ok', kanal: 4, subtotal: 3450000, min: 2950000, max: 3950000,
    });
  });

  it('5 kamera IP, 2TB, tanpa akses HP memakai NVR 8 kanal', () => {
    expect(hitungPerkiraan({ jumlahKamera: 5, jenis: 'ip', hdd: '2TB', aksesHp: false }, k)).toEqual({
      status: 'ok', kanal: 8, subtotal: 6100000, min: 5200000, max: 7000000,
    });
  });

  it('lebih dari 16 kamera diarahkan ke survei', () => {
    expect(hitungPerkiraan({ jumlahKamera: 17, jenis: 'analog', hdd: '1TB', aksesHp: false }, k)).toEqual({ status: 'survei' });
  });

  it.each([0, -1, Number.NaN, 2.5])('jumlah kamera %s tidak valid', (n) => {
    expect(hitungPerkiraan({ jumlahKamera: n, jenis: 'analog', hdd: '1TB', aksesHp: false }, k)).toEqual({ status: 'invalid' });
  });

  it('harddisk yang tidak dikenal tidak valid', () => {
    expect(hitungPerkiraan({ jumlahKamera: 2, jenis: 'analog', hdd: '8TB', aksesHp: false }, k)).toEqual({ status: 'invalid' });
  });
});

describe('formatRupiah', () => {
  it('format Indonesia tanpa spasi', () => {
    expect(formatRupiah(3450000)).toBe('Rp3.450.000');
  });
});
