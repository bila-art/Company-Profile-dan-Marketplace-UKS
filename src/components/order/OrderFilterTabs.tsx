import Link from "next/link";
import type { Order, OrderStatus } from "@/lib/types/order";

// Kategori status di halaman "Pesanan Saya". "key" dipakai di alamat (?status=dikemas).
// Status PAID dan PROCESSING sama-sama tampil sebagai "Dikemas" (sama seperti label di kartu pesanan).
export const ORDER_FILTERS: { key: string; label: string; statuses: OrderStatus[] | null }[] = [
  { key: "", label: "Semua", statuses: null },
  { key: "menunggu", label: "Menunggu Pembayaran", statuses: ["PENDING"] },
  { key: "dikemas", label: "Dikemas", statuses: ["PAID", "PROCESSING"] },
  { key: "dikirim", label: "Dikirim", statuses: ["SHIPPED"] },
  { key: "selesai", label: "Selesai", statuses: ["COMPLETED"] },
  { key: "dibatalkan", label: "Dibatalkan", statuses: ["CANCELLED"] },
];

// Saring pesanan sesuai kategori. Kategori yang tidak dikenal dianggap "Semua".
export function filterOrders(orders: Order[], key: string): Order[] {
  const filter = ORDER_FILTERS.find((item) => item.key === key);
  if (!filter?.statuses) return orders;
  return orders.filter((order) => filter.statuses!.includes(order.status));
}

// Tab kategori pesanan. Filter berjalan lewat alamat (?status=dikirim),
// jadi hasilnya dihitung di server dan tetap tersaring saat halaman dimuat ulang.
export default function OrderFilterTabs({ active }: { active: string }) {
  const current = ORDER_FILTERS.some((item) => item.key === active) ? active : "";

  return (
    <nav className="category-row order-filter-chips" aria-label="Filter status pesanan">
      {ORDER_FILTERS.map((item) => (
        <Link
          key={item.key || "semua"}
          href={item.key ? `/akun/pesanan?status=${item.key}` : "/akun/pesanan"}
          className={current === item.key ? "active" : ""}
          aria-current={current === item.key ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
