import type { OrderStatus } from "./order";

// Satu baris di daftar pesanan Admin
export type AdminOrderListItem = {
  code: string;
  status: OrderStatus;
  recipient: string;
  itemCount: number;
  total: number;
  createdAt: string;
  paidAt: string | null; // waktu pelunasan (payments.paid_at)
  slaDeadline: string | null; // batas pengemasan, hanya untuk pesanan PAID / PROCESSING
  slaOverdue: boolean;
};

// Hasil daftar pesanan + jumlah pesanan per status (untuk angka di tab filter)
export type AdminOrderList = {
  orders: AdminOrderListItem[]; // hanya isi halaman yang sedang dibuka
  page: number;
  totalPages: number;
  counts: Record<string, number>; // kunci: status, ditambah "ALL"
};

export type AdminOrderItem = {
  id: string;
  title: string;
  artist: string;
  image: string;
  price: number;
  weightGram: number;
};

// Satu pesanan lengkap untuk halaman detail Admin
export type AdminOrderDetail = {
  code: string;
  status: OrderStatus;
  createdAt: string;
  cancelledAt: string | null;
  recipient: string;
  phone: string;
  address: string;
  postalCode: string | null;
  courier: string;
  courierService: string;
  trackingNumber: string | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  totalWeight: number;
  paymentType: string | null;
  paidAt: string | null;
  slaDeadline: string | null;
  slaOverdue: boolean;
  items: AdminOrderItem[];
};

// Satu baris tabel "karya terjual" di Rekap Dana Usaha
export type RecapRow = {
  date: string; // tanggal transaksi (paid_at)
  orderCode: string;
  title: string;
  price: number;
};

// Satu baris tabel pesanan lunas di Rekap
export type RecapOrder = {
  code: string;
  recipient: string;
  status: string;
  total: number;
  date: string;
};

// Bagi hasil per seniman (hanya hitungan tampilan)
export type RecapArtist = { name: string; count: number; sales: number; share: number };

// Ringkasan Rekap Dana Usaha. Estimasi bagi hasil hanya hitungan tampilan, tidak disimpan (BR-04)
export type SalesRecap = {
  orderCount: number;
  itemsTotal: number; // jumlah subtotal (nilai karya terjual = Dana Usaha)
  shippingTotal: number; // jumlah ongkir (diteruskan ke kurir)
  incomeTotal: number; // jumlah total_amount (dana masuk, termasuk ongkir)
  rows: RecapRow[];
  orders: RecapOrder[];
  artists: RecapArtist[];
  chart: { key: string; label: string; points: { label: string; value: number }[] }[];
  estimate: { equipment: number; cash: number; artist: number };
};
