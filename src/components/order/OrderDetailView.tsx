import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import type { OrderDetail, OrderStatus } from "@/lib/types/order";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import { toArtwork } from "@/services/CatalogService";
import { PAYMENT_WINDOW_HOURS } from "@/gateways/MidtransGateway";
import CancelOrderButton from "./CancelOrderButton";
import { STATUS_LABELS } from "./OrderList";
import PayButton from "./PayButton";

// Nama metode bayar dari Midtrans -> teks yang mudah dibaca
const PAYMENT_TYPES: Record<string, string> = {
  bank_transfer: "Transfer bank (Virtual Account)",
  echannel: "Transfer bank (Mandiri)",
  qris: "QRIS",
  gopay: "GoPay",
  shopeepay: "ShopeePay",
  credit_card: "Kartu kredit / debit",
  cstore: "Minimarket",
};

// Lima langkah di timeline (sesuai desain Figma)
const STEPS = ["Menunggu Pembayaran", "Sudah Dibayar", "Dikemas", "Dikirim", "Selesai"];

// Langkah terakhir yang sudah dilewati. Sudah dibayar -> langsung masuk "Dikemas"
const PROGRESS: Record<OrderStatus, number> = {
  PENDING: 0,
  PAID: 2,
  PROCESSING: 2,
  SHIPPED: 3,
  COMPLETED: 4,
  CANCELLED: -1,
};

// Contoh: "19 Mar 2026 · 10:38" (waktu Indonesia Barat)
function formatDateTime(value: string): string {
  const date = new Date(value);
  const day = date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
  const time = date
    .toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" })
    .replace(".", ":");
  return `${day} · ${time}`;
}

// Siapa yang membatalkan? Tidak ada kolomnya, jadi dibaca dari status pembayaran dan waktu batal.
// Kosong bila tidak diketahui
function getCancelledBy(order: OrderDetail): string | null {
  // Sudah pernah dibayar tetapi dibatalkan = dibatalkan Admin (pembeli hanya bisa membatalkan sebelum bayar)
  if (order.payments[0]?.paid_at) return "Admin UKS";
  const status = order.payments[0]?.transaction_status;
  if (status === "cancel") return "Kamu";
  if (status === "expire") return "Sistem (batas waktu bayar habis)";
  if (status === "deny" || status === "failure") return "Sistem (pembayaran ditolak)";

  // Belum pernah membuka pembayaran: bedakan dari lamanya sejak pesanan dibuat
  if (order.cancelled_at) {
    const waitedMs = new Date(order.cancelled_at).getTime() - new Date(order.created_at).getTime();
    return waitedMs >= PAYMENT_WINDOW_HOURS * 60 * 60 * 1000 ? "Sistem (batas waktu bayar habis)" : "Kamu";
  }
  return null;
}

// Halaman detail satu pesanan (desain Figma): status, alamat, karya, dan aksi
export default function OrderDetailView({ order }: { order: OrderDetail }) {
  const payment = order.payments[0];
  const cancelled = order.status === "CANCELLED";
  const pending = order.status === "PENDING";
  const progress = PROGRESS[order.status];
  const cancelledBy = getCancelledBy(order);
  const deadline = new Date(new Date(order.created_at).getTime() + PAYMENT_WINDOW_HOURS * 60 * 60 * 1000);

  // Keterangan kecil di bawah tiap langkah timeline
  const stepNote = (index: number): string => {
    if (index === 0) return formatDateTime(order.created_at);
    if (index === 1 && payment?.paid_at) return formatDateTime(payment.paid_at);
    return index <= progress ? "Selesai" : "Menunggu";
  };

  const paymentLabel = payment?.payment_type
    ? (PAYMENT_TYPES[payment.payment_type] ?? payment.payment_type)
    : STATUS_LABELS.PENDING;

  return (
    <div className="order-detail-panel">
      <div className="order-detail-top">
        <ButtonLink href="/akun/pesanan" variant="ghost">
          Kembali ke Pesanan Saya
        </ButtonLink>
      </div>

      <div className="order-detail-identity">
        <div>
          <span>NOMOR PESANAN</span>
          <strong>#{order.order_code}</strong>
        </div>
        <div>
          <span>TANGGAL</span>
          <strong>{formatDateTime(order.created_at)}</strong>
        </div>
        <div>
          <span>STATUS</span>
          <strong className={`status order-status-${order.status.toLowerCase()}`}>{STATUS_LABELS[order.status]}</strong>
        </div>
      </div>

      {pending && (
        <p className="payment-deadline-note">
          Bayar sebelum {formatDateTime(deadline.toISOString())} ya. Kalau lewat, pesanan batal otomatis dan karyanya
          dilepas lagi.
        </p>
      )}

      <div className={`order-detail-grid ${cancelled ? "cancelled" : ""}`}>
        <div className="order-route-card">
          <div className="order-detail-card-title">
            <Icon name={cancelled ? "close" : "truck"} size={20} />
            <div>
              <span>STATUS PESANAN</span>
              <h3>{STATUS_LABELS[order.status]}</h3>
            </div>
          </div>

          {cancelled ? (
            <div className="cancelled-summary">
              <div className="cancelled-step">
                <i>
                  <Icon name="close" size={14} />
                </i>
                <span>
                  <strong>Dibatalkan</strong>
                  {order.cancelled_at && <small>{formatDateTime(order.cancelled_at)}</small>}
                </span>
              </div>
              {cancelledBy && (
                <p>
                  <span>Dibatalkan oleh</span>
                  <strong>
                    {cancelledBy}
                    {order.cancelled_at && ` · ${formatDateTime(order.cancelled_at)}`}
                  </strong>
                </p>
              )}
            </div>
          ) : (
            <div className="shipment-timeline">
              {STEPS.map((step, index) => (
                <div className={index <= progress ? "done" : ""} key={step}>
                  <i>{index <= progress ? <Icon name="check" size={12} /> : index + 1}</i>
                  <span>
                    <strong>{step}</strong>
                    <small>{stepNote(index)}</small>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {!cancelled && (
          <div className="delivery-detail-card">
            <div className="order-detail-card-title">
              <Icon name="pin" size={20} />
              <div>
                <span>ALAMAT PENGIRIMAN</span>
                <h3>{order.recipient_name}</h3>
              </div>
            </div>
            <p>
              {order.address}
              {order.postal_code && `, ${order.postal_code}`}
            </p>
            <small>{order.phone}</small>
            {order.tracking_number && <p>Nomor resi: {order.tracking_number}</p>}

            <div className="delivery-meta">
              <span>
                <small>KURIR</small>
                <strong>
                  RajaOngkir · {order.courier.toUpperCase()} {order.courier_service}
                </strong>
              </span>
              <span>
                <small>KEMASAN</small>
                <strong>Kemasan kayu yang aman</strong>
              </span>
              <span>
                <small>PEMBAYARAN</small>
                <strong>{paymentLabel}</strong>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="order-detail-items">
        <h3>Karya yang Dipesan</h3>
        {order.order_items.map((item) => {
          if (!item.artworks) return null;
          const artwork = toArtwork(item.artworks);
          return (
            <div key={item.id}>
              <img src={artwork.images[0]} alt={artwork.title} />
              <span>
                <strong>{artwork.title}</strong>
                <small>karya {artwork.artist}</small>
              </span>
              {/* Harga saat dipesan, bukan harga karya sekarang */}
              <b>{formatRupiah(item.price)}</b>
            </div>
          );
        })}
        <p>
          <span>
            Ongkir {order.courier.toUpperCase()} {order.courier_service}
          </span>
          <span>{formatRupiah(order.shipping_cost)}</span>
        </p>
        <p>
          <span>Total</span>
          <strong>{formatRupiah(order.total_amount)}</strong>
        </p>
      </div>

      {/* Sudah dibayar: tombol Bayar hilang. Belum dibayar: bisa bayar atau batalkan */}
      {pending && (
        <div className="buyer-order-actions">
          <PayButton orderCode={order.order_code} />
          <CancelOrderButton orderCode={order.order_code} />
        </div>
      )}
      {cancelled && (
        <div className="buyer-order-actions">
          <ButtonLink href="/akun/koleksi">Lihat Koleksi Lagi</ButtonLink>
        </div>
      )}
    </div>
  );
}
