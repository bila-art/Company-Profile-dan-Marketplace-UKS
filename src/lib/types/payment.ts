// Tipe data pembayaran, sesuai tabel payments dan format Midtrans

// Satu baris tabel payments
export type PaymentRow = {
  id: string;
  order_id: string;
  midtrans_order_id: string;
  transaction_id: string | null;
  payment_type: string | null;
  transaction_status: string | null;
  gross_amount: number | null;
  snap_token: string | null;
  paid_at: string | null;
};

// Isi notifikasi (webhook) dari Midtrans. Hanya kolom yang kita pakai.
export type MidtransNotification = {
  order_id: string;
  status_code: string;
  gross_amount: string; // contoh "1250000.00"
  signature_key: string;
  transaction_status: string; // capture, settlement, pending, deny, cancel, expire, failure
  fraud_status?: string; // accept, challenge, deny (khusus kartu kredit)
  transaction_id?: string;
  payment_type?: string;
  settlement_time?: string; // contoh "2026-12-14 10:15:00" (WIB)
};

// Data yang kita kirim ke Midtrans untuk meminta Snap token
export type SnapRequest = {
  orderId: string; // harus unik di Midtrans
  grossAmount: number; // rupiah bulat
  items: { id: string; name: string; price: number }[];
  customer: { name: string; email: string; phone: string };
  enabledPayments?: string[]; // batasi metode bayar di popup (kosong = semua)
  finishUrl?: string; // halaman tujuan setelah pembayaran selesai (alamat lengkap)
};

// Jawaban untuk tombol Bayar
export type CreatePaymentResult = { token: string; error: null } | { token: null; error: string };
