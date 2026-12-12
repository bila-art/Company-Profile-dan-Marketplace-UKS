import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import PayButton from "./PayButton";
import type { Order, OrderStatus } from "@/lib/types/order";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import { toArtwork } from "@/services/CatalogService";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Menunggu Pembayaran",
  PAID: "Dikemas", // sudah dibayar -> langsung masuk proses dikemas
  PROCESSING: "Dikemas",
  SHIPPED: "Dikirim",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

const STEPS = ["Menunggu Pembayaran", "Dikemas", "Dikirim", "Selesai"];

// Sampai langkah ke berapa pesanan berjalan (indeks pada STEPS)
const PROGRESS: Record<OrderStatus, number> = {
  PENDING: 0,
  PAID: 1,
  PROCESSING: 1,
  SHIPPED: 2,
  COMPLETED: 3,
  CANCELLED: -1,
};

// Daftar pesanan pembeli (desain "Pesanan Saya" dari Figma)
export default function OrderList({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <div className="order-filter-empty">
        <span>
          <Icon name="truck" size={27} />
        </span>
        <strong>Belum ada pesanan di sini.</strong>
        <ButtonLink href="/akun/koleksi">Lihat Koleksi</ButtonLink>
      </div>
    );
  }

  return (
    <div className="buyer-order-list">
      {orders.map((order) => {
        const label = STATUS_LABELS[order.status];
        const cancelled = order.status === "CANCELLED";
        const date = new Date(order.created_at).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "Asia/Jakarta",
        });

        return (
          <div className={`order-card ${cancelled ? "cancelled" : ""}`} key={order.id}>
            <div>
              <span>PESANAN #{order.order_code}</span>
              <strong className={`status order-status-${order.status.toLowerCase()}`}>{label}</strong>
            </div>

            {order.order_items.map((item) => {
              if (!item.artworks) return null;
              const artwork = toArtwork(item.artworks);
              return (
                <div className="order-art" key={item.id}>
                  <img src={artwork.images[0]} alt={artwork.title} />
                  <span>
                    <h3>{artwork.title}</h3>
                    <p>karya {artwork.artist}</p>
                  </span>
                  {/* Harga saat dipesan, bukan harga karya sekarang */}
                  <strong>{formatRupiah(item.price)}</strong>
                </div>
              );
            })}

            <p className="order-total">
              <span>
                {date} · Ongkir {order.courier.toUpperCase()} {order.courier_service}{" "}
                {formatRupiah(order.shipping_cost)}
              </span>
              <strong>Total {formatRupiah(order.total_amount)}</strong>
            </p>
            {order.tracking_number && <p>Nomor resi: {order.tracking_number}</p>}

            {cancelled ? (
              <div className="tracking-line cancelled">
                <span>
                  <i>
                    <Icon name="close" size={12} />
                  </i>
                  Dibatalkan
                </span>
              </div>
            ) : (
              <div className="tracking-line">
                {STEPS.map((step, index) => (
                  <span className={index <= PROGRESS[order.status] ? "done" : ""} key={step}>
                    <i>{index <= PROGRESS[order.status] ? <Icon name="check" size={12} /> : index + 1}</i>
                    {step}
                  </span>
                ))}
              </div>
            )}

            {/* Pesanan belum dibayar: tombol Bayar. Selain itu hanya tautan detail */}
            <div className="order-detail-action">
              {order.status === "PENDING" && <PayButton orderCode={order.order_code} />}
              <ButtonLink href={`/akun/pesanan/${order.order_code}`} variant="outline">
                Lihat Detail
              </ButtonLink>
            </div>
          </div>
        );
      })}
    </div>
  );
}
