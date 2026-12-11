import type { JenisKamera, KonfigKalkulator } from './types';

export interface InputKalkulator {
  jumlahKamera: number;
  jenis: JenisKamera;
  hdd: string;
  aksesHp: boolean;
}

export type HasilKalkulator =
  | { status: 'ok'; kanal: 4 | 8 | 16; subtotal: number; min: number; max: number }
  | { status: 'survei' }
  | { status: 'invalid' };

const KANAL = [4, 8, 16] as const;
const PEMBULATAN = 50000;

export function kanalPerekam(jumlah: number): 4 | 8 | 16 | null {
  return KANAL.find((k) => k >= jumlah) ?? null;
}

const bulatkan = (n: number) => Math.round(n / PEMBULATAN) * PEMBULATAN;

export function hitungPerkiraan(input: InputKalkulator, k: KonfigKalkulator): HasilKalkulator {
  const { jumlahKamera: n, jenis, hdd, aksesHp } = input;
  if (!Number.isInteger(n) || n < 1) return { status: 'invalid' };
  if (!(hdd in k.hargaHdd) || !(jenis in k.hargaKamera)) return { status: 'invalid' };
  const kanal = n > k.maksKamera ? null : kanalPerekam(n);
  if (kanal === null) return { status: 'survei' };

  const subtotal =
    n * (k.hargaKamera[jenis] + k.biayaPasangPerTitik + k.kabelPerTitik) +
    k.hargaPerekam[jenis][String(kanal) as '4' | '8' | '16'] +
    k.hargaHdd[hdd] +
    (aksesHp ? k.biayaAksesHp : 0);

  return {
    status: 'ok',
    kanal,
    subtotal,
    min: bulatkan(subtotal * (1 - k.margin)),
    max: bulatkan(subtotal * (1 + k.margin)),
  };
}

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export function formatRupiah(n: number): string {
  return rupiah.format(n).replace(/\s/g, '');
}
