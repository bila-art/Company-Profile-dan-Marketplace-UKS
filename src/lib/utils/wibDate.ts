// Pembantu tanggal untuk panel Admin, semuanya memakai zona waktu WIB (UTC+7).

const ONE_DAY = 24 * 60 * 60 * 1000;

// Geser 7 jam, lalu bagian UTC dari hasilnya dibaca sebagai jam WIB
export function toWib(date: string | Date): Date {
  return new Date(new Date(date).getTime() + 7 * 60 * 60 * 1000);
}

// "2026-12-16T20:00:00Z" -> "2026-12-17" (tanggal menurut WIB)
export function wibDayKey(date: string | Date): string {
  return toWib(date).toISOString().slice(0, 10);
}

// Tambah N hari kerja (Senin-Jumat). Sabtu dan Minggu tidak dihitung.
// Dipakai untuk batas pengemasan maksimal 2 hari kerja setelah pesanan lunas (BR-07).
export function addWorkingDays(from: Date, days: number): Date {
  let result = new Date(from);
  let added = 0;
  while (added < days) {
    result = new Date(result.getTime() + ONE_DAY);
    const weekday = toWib(result).getUTCDay(); // 0 = Minggu, 6 = Sabtu
    if (weekday !== 0 && weekday !== 6) added++;
  }
  return result;
}

// Cek teks tanggal dari alamat halaman: harus berbentuk "2026-12-16" dan benar-benar ada
export function isValidDayKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
