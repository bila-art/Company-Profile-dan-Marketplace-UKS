import type { ArtworkRow } from "./artwork";

export type OrderStatus = "PENDING" | "PAID" | "PROCESSING" | "SHIPPED" | "COMPLETED" | "CANCELLED";

// Data yang dikirim form checkout. Harga dan ongkir TIDAK ikut, dihitung ulang di server.
export type NewOrderInput = {
  artworkIds: string[];
  recipientName: string;
  phone: string;
  address: string;
  postalCode: string;
  districtId: number;
  courier: string; // contoh "jne"
  courierService: string; // contoh "REG"
};

// Satu baris tabel orders, persis nama kolomnya
export type OrderInsert = {
  id: string;
  user_id: string;
  order_code: string;
  status: OrderStatus;
  recipient_name: string;
  phone: string;
  address: string;
  city_id: number; // id tujuan RajaOngkir (kecamatan)
  postal_code: string;
  courier: string;
  courier_service: string;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  created_at: string;
};

export type OrderItemInsert = {
  id: string;
  order_id: string;
  artwork_id: string;
  price: number;
  weight_gram: number;
};

// Pesanan beserta karyanya, untuk halaman Pesanan Saya
export type Order = {
  id: string;
  order_code: string;
  status: OrderStatus;
  courier: string;
  courier_service: string;
  shipping_cost: number;
  total_amount: number;
  tracking_number: string | null;
  created_at: string;
  cancelled_at: string | null; // waktu pesanan dibatalkan
  order_items: { id: string; price: number; artworks: ArtworkRow | null }[];
};

// Pesanan lengkap untuk halaman detail: alamat penerima dan data pembayaran
export type OrderDetail = Order & {
  recipient_name: string;
  phone: string;
  address: string;
  postal_code: string | null;
  subtotal: number;
  payments: { payment_type: string | null; transaction_status: string | null; paid_at: string | null }[];
};
