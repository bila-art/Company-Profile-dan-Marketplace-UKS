// Nama dan warna (kelas .ac-status) tiap status pesanan, dipakai di panel Admin
export const ORDER_STATUS: Record<string, { label: string; css: string }> = {
  PENDING: { label: "Menunggu bayar", css: "pending" },
  PAID: { label: "Sudah dibayar", css: "paid" },
  PROCESSING: { label: "Dikemas", css: "processing" },
  SHIPPED: { label: "Dikirim", css: "shipped" },
  COMPLETED: { label: "Selesai", css: "completed" },
  CANCELLED: { label: "Dibatalkan", css: "cancelled" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// "2026-12-16T03:00:00Z" -> "16 Des 2026" (waktu WIB)
export function formatShortDate(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 7 * 60 * 60 * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
