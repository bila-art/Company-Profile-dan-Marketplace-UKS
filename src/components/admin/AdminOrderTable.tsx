import Link from "next/link";
import type { AdminOrderListItem } from "@/lib/types/adminOrder";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import { NEXT_ACTION_LABEL, ORDER_STATUS, formatDateTime, formatShortDate } from "@/lib/utils/orderStatus";

// Tabel daftar pesanan Admin. Kolom "Batas Kemas" membantu memantau SLA 2 hari kerja
export default function AdminOrderTable({ orders }: { orders: AdminOrderListItem[] }) {
  if (orders.length === 0) {
    return <p className="cms-empty">Tidak ada pesanan dengan status ini.</p>;
  }

  return (
    <div className="ac-table-wrap">
      <table className="ac-table">
        <thead>
          <tr>
            <th>Kode</th>
            <th>Penerima</th>
            <th>Karya</th>
            <th>Total</th>
            <th>Status</th>
            <th>Tanggal Pesan</th>
            <th>Dibayar</th>
            <th>Batas Kemas</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const status = ORDER_STATUS[order.status];
            return (
              <tr key={order.code}>
                <td>
                  <Link href={`/admin/pesanan/${order.code}`} className="cms-code-link">
                    #{order.code}
                  </Link>
                </td>
                <td>{order.recipient}</td>
                <td>{order.itemCount} karya</td>
                <td>{formatRupiah(order.total)}</td>
                <td>
                  <span className={`ac-status ${status.css}`}>{status.label}</span>
                </td>
                <td>{formatShortDate(order.createdAt)}</td>
                <td>{order.paidAt ? formatDateTime(order.paidAt) : "-"}</td>
                <td>
                  {order.slaDeadline ? (
                    <span className={order.slaOverdue ? "cms-sla late" : "cms-sla"}>
                      {formatShortDate(order.slaDeadline)}
                      {order.slaOverdue && " · Terlambat"}
                    </span>
                  ) : (
                    "-"
                  )}
                </td>
                <td>
                  <Link href={`/admin/pesanan/${order.code}`} className={`ac-button cms-manage-btn act-${order.status.toLowerCase()}`}>
                    {NEXT_ACTION_LABEL[order.status] ?? "Lihat Detail"}
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
