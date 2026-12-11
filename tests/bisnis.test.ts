import { describe, expect, it } from 'vitest';
import { bisnis } from '../src/lib/bisnis';

describe('data bisnis.json', () => {
  it('punya identitas dan kontak WA berformat 62', () => {
    expect(bisnis.nama.trim()).not.toBe('');
    expect(bisnis.kontak.whatsapp).toMatch(/^62\d{8,13}$/);
  });

  it('punya 3 paket, minimal 6 layanan, 6 portofolio, 5 FAQ', () => {
    expect(bisnis.paket).toHaveLength(3);
    expect(bisnis.layanan.length).toBeGreaterThanOrEqual(6);
    expect(bisnis.portofolio.length).toBeGreaterThanOrEqual(6);
    expect(bisnis.faq.length).toBeGreaterThanOrEqual(5);
  });

  it('kategori portofolio hanya dari daftar yang dikenal', () => {
    for (const p of bisnis.portofolio) {
      expect(['Rumah', 'Toko', 'Kantor', 'Instansi']).toContain(p.kategori);
    }
  });

  it('margin kalkulator di antara 0 dan 1', () => {
    expect(bisnis.kalkulator.margin).toBeGreaterThan(0);
    expect(bisnis.kalkulator.margin).toBeLessThan(1);
  });

  it('selama dummy, statistik dan portofolio ditandai (contoh)', () => {
    if (!bisnis.dummy) return;
    for (const s of bisnis.statistik) expect(s.label).toContain('(contoh)');
    for (const p of bisnis.portofolio) expect(p.judul).toContain('(contoh)');
  });
});
