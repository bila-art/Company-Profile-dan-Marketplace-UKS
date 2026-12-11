// Mengubah angka menjadi format mata uang Rupiah.
// Contoh: formatRupiah(1500000) -> "Rp1.500.000"
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}
