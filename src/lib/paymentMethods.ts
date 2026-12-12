// Metode pembayaran yang bisa dipilih pembeli di checkout.
// "enabled" = kode channel Midtrans yang ditampilkan di popup Snap untuk pilihan itu.
// Virtual Account: pembeli memilih banknya di dalam popup Midtrans,
// nomor VA muncul setelah banknya dipilih.

export type PaymentMethod = {
  id: string;
  label: string;
  description: string;
  enabled: string[];
  minAmount?: number; // batas total bayar dari Midtrans (rupiah)
  maxAmount?: number;
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "bank",
    label: "Transfer Bank (Virtual Account)",
    description: "BCA, Mandiri, BNI, BRI, Permata, CIMB Niaga, dan bank lain. Pilih banknya di popup pembayaran",
    enabled: ["bca_va", "echannel", "bni_va", "bri_va", "permata_va", "cimb_va", "other_va"],
  },
  {
    id: "qris",
    label: "QRIS",
    description: "Scan dari m-banking atau e-wallet apa saja",
    enabled: ["other_qris"], // kode QRIS di Snap adalah other_qris, bukan qris
    maxAmount: 10_000_000,
  },
  { id: "gopay", label: "GoPay", description: "Bayar lewat aplikasi Gojek", enabled: ["gopay"], maxAmount: 20_000_000 },
  { id: "shopeepay", label: "ShopeePay", description: "Bayar lewat aplikasi Shopee", enabled: ["shopeepay"], maxAmount: 20_000_000 },
  { id: "card", label: "Kartu Kredit / Debit", description: "Visa, Mastercard, JCB", enabled: ["credit_card"] },
  { id: "store", label: "Minimarket", description: "Bayar tunai di Indomaret atau Alfamart", enabled: ["indomaret", "alfamart"], minAmount: 10_000, maxAmount: 5_000_000 },
];

// Kode channel Midtrans untuk satu pilihan. undefined = semua metode (id tidak dikenal / kosong)
export function getEnabledPayments(methodId: string | null | undefined): string[] | undefined {
  return PAYMENT_METHODS.find((method) => method.id === methodId)?.enabled;
}

// Apakah metode ini bisa dipakai untuk total bayar sekian? (ada batas minimal / maksimal dari Midtrans)
export function isMethodAvailable(methodId: string | null | undefined, total: number): boolean {
  const method = PAYMENT_METHODS.find((item) => item.id === methodId);
  if (!method) return false;
  return total >= (method.minAmount ?? 0) && total <= (method.maxAmount ?? Infinity);
}
