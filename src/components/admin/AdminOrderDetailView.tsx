import Link from "next/link";
import Icon from "@/components/ui/Icon";
import type { AdminOrderDetail } from "@/lib/types/adminOrder";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import { ORDER_STATUS, formatDateTime } from "@/lib/utils/orderStatus";
import AdminCancelOrderButton from "./AdminCancelOrderButton";
import OrderStatusForm from "./OrderStatusForm";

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

// Halaman detail pesanan untuk Admin: penerima, alamat, karya, rincian biaya, pelunasan, dan ubah status
export default function AdminOrderDetailView({ order }: { order: AdminOrderDetail }) {
  const status = ORDER_STATUS[order.status];
  const paymentLabel = order.paymentType ? (PAYMENT_TYPES[order.paymentType] ?? order.paymentType) : "-";

  return (
    <>
      <Link href="/admin/pesanan" className="cms-link cms-back">
        <Icon name="left" size={15} /> Kembali ke daftar pesanan
      </Link>

      <div className="cms-detail-grid">
        {/* Kiri: penerima dan alamat */}
        <section className="ac-panel cms-detail-card">
          <div className="ac-panel-head">
            <h3>Penerima &amp; Alamat</h3>
            <span className={`ac-status ${status.css}`}>{status.label}</span>
          </div>
          <dl className="cms-dl">
            <div>
              <dt>Nama penerima</dt>
              <dd>{order.recipient}</dd>
            </div>
            <div>
              <dt>Nomor HP</dt>
              <dd>{order.phone}</dd>
            </div>
            <div>
              <dt>Alamat lengkap</dt>
              <dd>
                {order.address}
                {order.postalCode && `, ${order.postalCode}`}
              </dd>
            </div>
            <div>
              <dt>Kurir</dt>
              <dd>
                {order.courier.toUpperCase()} {order.courierService} · total berat {order.totalWeight} gram
              </dd>
            </div>
            <div>
              <dt>Nomor resi</dt>
              <dd>{order.trackingNumber ?? "Belum ada"}</dd>
            </div>
          </dl>
        </section>

        {/* Kanan: pembayaran, batas kemas (SLA), dan ubah status */}
        <section className="ac-panel cms-detail-card">
          <div className="ac-panel-head">
            <h3>Pembayaran &amp; Status</h3>
          </div>
          <dl className="cms-dl">
            <div>
              <dt>Kode pesanan</dt>
              <dd>#{order.code}</dd>
            </div>
            <div>
              <dt>Tanggal pesan</dt>
              <dd>{formatDateTime(order.createdAt)}</dd>
            </div>
            <div>
              <dt>Waktu pelunasan</dt>
              <dd>{order.paidAt ? formatDateTime(order.paidAt) : "Belum dibayar"}</dd>
            </div>
            <div>
              <dt>Metode bayar</dt>
              <dd>{paymentLabel}</dd>
            </div>
            {order.status === "CANCELLED" && order.cancelledAt && (
              <div>
                <dt>Dibatalkan pada</dt>
                <dd>{formatDateTime(order.cancelledAt)}</dd>
              </div>
            )}
            {order.slaDeadline && (
              <div>
                <dt>Batas pengemasan (maks. 2 hari kerja)</dt>
                <dd className={order.slaOverdue ? "cms-sla late" : "cms-sla"}>
                  {formatDateTime(order.slaDeadline)}
                  {order.slaOverdue && " · Sudah lewat batas"}
                </dd>
              </div>
            )}
          </dl>

          <div className="cms-status-box">
            <h4>Ubah status pesanan</h4>
            {order.status === "PENDING" || order.status === "CANCELLED" ? (
              <p className="cms-note">
                {order.status === "PENDING"
                  ? "Menunggu pembayaran dari pembeli. Status baru bisa diubah setelah pesanan lunas."
                  : "Pesanan sudah dibatalkan."}
              </p>
            ) : (
              <OrderStatusForm orderCode={order.code} status={order.status} />
            )}
          </div>

          {/* Admin boleh membatalkan selama pesanan belum diserahkan ke kurir */}
          {(order.status === "PAID" || order.status === "PROCESSING") && (
            <div className="cms-status-box cms-danger-box">
              <h4>Tidak bersedia menerima pesanan?</h4>
              <AdminCancelOrderButton orderCode={order.code} />
            </div>
          )}
        </section>
      </div>

      {/* Daftar karya dan rincian biaya */}
      <section className="ac-panel cms-order-items">
        <div className="ac-panel-head">
          <h3>Karya yang Dipesan</h3>
          <span className="cms-chip">{order.items.length} karya</span>
        </div>
        {order.items.map((item) => (
          <div key={item.id} className="cms-order-item">
            <img src={item.image} alt={item.title} />
            <span>
              <strong>{item.title}</strong>
              <small>
                karya {item.artist} · {item.weightGram} gram
              </small>
            </span>
            <b>{formatRupiah(item.price)}</b>
          </div>
        ))}
        <dl className="cms-cost">
          <div>
            <dt>Subtotal karya</dt>
            <dd>{formatRupiah(order.subtotal)}</dd>
          </div>
          <div>
            <dt>
              Ongkir {order.courier.toUpperCase()} {order.courierService}
            </dt>
            <dd>{formatRupiah(order.shippingCost)}</dd>
          </div>
          <div className="total">
            <dt>Total</dt>
            <dd>{formatRupiah(order.total)}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}
