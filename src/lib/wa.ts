import { formatRupiah, type HasilKalkulator, type InputKalkulator } from './kalkulator';

/** Ubah nomor apa pun (0812…, +62 812…, 62812…) menjadi format wa.me: 62812… */
export function normalisasiNomor(nomor: string): string {
  const digit = nomor.replace(/\D/g, '');
  if (digit.startsWith('620')) return `62${digit.slice(3)}`;
  if (digit.startsWith('0')) return `62${digit.slice(1)}`;
  if (digit.startsWith('8')) return `62${digit}`;
  return digit;
}

export function waLink(nomor: string, pesan: string): string {
  return `https://wa.me/${normalisasiNomor(nomor)}?text=${encodeURIComponent(pesan)}`;
}

export function pesanKalkulator(
  input: InputKalkulator,
  hasil: Extract<HasilKalkulator, { status: 'ok' }>,
): string {
  return [
    'Halo, saya ingin konsultasi pemasangan CCTV.',
    `- ${input.jumlahKamera} kamera ${input.jenis === 'ip' ? 'IP' : 'Analog'}`,
    `- Harddisk ${input.hdd}`,
    `- Akses pantau dari HP: ${input.aksesHp ? 'Ya' : 'Tidak'}`,
    `Perkiraan di website: ${formatRupiah(hasil.min)} – ${formatRupiah(hasil.max)}`,
    'Mohon info jadwal survei. Terima kasih.',
  ].join('\n');
}
