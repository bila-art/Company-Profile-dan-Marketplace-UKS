// Pembantu tanggal untuk form Admin. Tanggal disimpan sebagai teks "28 Nov 2025"
// (dibaca apa adanya di halaman detail karya), sedangkan pemilih tanggal memakai "2025-11-28".

export const MONTHS_LONG = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const pad = (n: number) => String(n).padStart(2, "0");

// Susun "2025-11-28" dari tahun, bulan (0-11), dan tanggal
export function makeIso(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

// Tanggal hari ini (zona waktu perangkat) dalam bentuk "2025-11-28"
export function todayIso(): string {
  const now = new Date();
  return makeIso(now.getFullYear(), now.getMonth(), now.getDate());
}

// "2025-11-28" -> "28 Nov 2025"
export function isoToDisplay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
}

// "28 Nov 2025" -> "2025-11-28". Teks lain (contoh data lama: "2026") menghasilkan "" 
export function displayToIso(text: string): string {
  const match = text.trim().match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/);
  if (!match) return "";
  const month = MONTHS_SHORT.findIndex((item) => item.toLowerCase() === match[2].toLowerCase());
  return month < 0 ? "" : makeIso(Number(match[3]), month, Number(match[1]));
}
