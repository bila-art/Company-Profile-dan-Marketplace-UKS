// Nama dan warna (kelas .ac-status) tiap status pesanan, dipakai di panel Admin
export const ORDER_STATUS: Record<string, { label: string; css: string }> = {
  PENDING: { label: "Menunggu bayar", css: "pending" },
  PAID: { label: "Sudah dibayar", css: "paid" },
  PROCESSING: { label: "Dikemas", css: "processing" },
  SHIPPED: { label: "Dikirim", css: "shipped" },
  COMPLETED: { label: "Selesai", css: "completed" },
  CANCELLED: { label: "Dibatalkan", css: "cancelled" },
};

// Urutan status pesanan yang boleh dijalankan Admin (REQ-SRS-018).
// Hanya maju satu langkah: PAID -> PROCESSING -> SHIPPED -> COMPLETED.
export const NEXT_STATUS: Record<string, string | undefined> = {
  PAID: "PROCESSING",
  PROCESSING: "SHIPPED",
  SHIPPED: "COMPLETED",
};

// Teks tombol untuk tiap langkah
export const NEXT_ACTION_LABEL: Record<string, string> = {
  PAID: "Mulai Dikemas",
  PROCESSING: "Serahkan ke Kurir",
  SHIPPED: "Tandai Selesai",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// "2026-12-16T03:00:00Z" -> "16 Des 2026" (waktu WIB)
export function formatShortDate(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 7 * 60 * 60 * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// "2026-12-16T03:00:00Z" -> "16 Des 2026, 10:00" (waktu WIB)
export function formatDateTime(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 7 * 60 * 60 * 1000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${formatShortDate(iso)}, ${hh}:${mm}`;
}
