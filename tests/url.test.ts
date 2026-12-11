import { afterEach, describe, expect, it, vi } from 'vitest';
import { url } from '../src/lib/url';

afterEach(() => vi.unstubAllEnvs());

describe('url() dengan base /CCTVICS/', () => {
  it('menggabungkan base dengan path internal', () => {
    vi.stubEnv('BASE_URL', '/CCTVICS/');
    expect(url('/')).toBe('/CCTVICS/');
    expect(url('/portofolio')).toBe('/CCTVICS/portofolio');
    expect(url('img/a.svg')).toBe('/CCTVICS/img/a.svg');
    expect(url('/#harga')).toBe('/CCTVICS/#harga');
  });

  it('menerima base tanpa garis miring akhir (format Astro)', () => {
    vi.stubEnv('BASE_URL', '/CCTVICS');
    expect(url('/')).toBe('/CCTVICS/');
    expect(url('/portofolio')).toBe('/CCTVICS/portofolio');
  });

  it('membiarkan tautan eksternal, anchor, tel dan mailto apa adanya', () => {
    vi.stubEnv('BASE_URL', '/CCTVICS/');
    expect(url('https://x.com')).toBe('https://x.com');
    expect(url('#kontak')).toBe('#kontak');
    expect(url('tel:0812')).toBe('tel:0812');
    expect(url('mailto:a@example.com')).toBe('mailto:a@example.com');
  });
});

describe('url() dengan base /', () => {
  it('tidak menambah prefix', () => {
    vi.stubEnv('BASE_URL', '/');
    expect(url('/portofolio')).toBe('/portofolio');
    expect(url('/')).toBe('/');
  });
});
