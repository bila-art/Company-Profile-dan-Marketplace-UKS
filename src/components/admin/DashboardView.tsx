import Link from "next/link";
import Icon from "@/components/ui/Icon";
import type { DashboardSummary } from "@/lib/types/artwork";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import { ORDER_STATUS, formatShortDate } from "@/lib/utils/orderStatus";
import SalesChart from "./SalesChart";

// Isi dashboard: kartu ringkasan, grafik penjualan, pesanan perlu diproses, pesanan terbaru
export default function DashboardView({ summary }: { summary: DashboardSummary }) {
  const growth = summary.revenueGrowth;
  const growthText =
    growth === null
      ? "Belum ada pembanding bulan lalu"
      : `${growth >= 0 ? "+" : ""}${growth.toFixed(1).replace(".", ",")}% dari bulan lalu`;

  return (
    <>
      <section className="ac-stats" aria-label="Ringkasan">
        <article className="ac-stat">
          <div><Icon name="chart" size={19} /></div>
          <span>Total Pendapatan</span>
          <strong>{formatRupiah(summary.totalRevenue)}</strong>
          <small>{growthText}</small>
          <small className="muted">Pesanan dibatalkan tidak dihitung.</small>
        </article>
        <article className="ac-stat">
          <div><Icon name="cart" size={19} /></div>
          <span>Total Pesanan</span>
          <strong>{summary.totalOrders}</strong>
          <small>{summary.ordersThisMonth} pesanan bulan ini</small>
        </article>
        <article className="ac-stat">
          <div><Icon name="brush" size={19} /></div>
          <span>Total Karya</span>
          <strong>{summary.totalArtworks}</strong>
          <small>{summary.availableArtworks} tersedia</small>
        </article>
        <article className="ac-stat">
          <div><Icon name="grid" size={19} /></div>
          <span>Ringkasan Dana Usaha</span>
          <strong>{formatRupiah(summary.revenueThisMonth)}</strong>
          <small>Bulan berjalan</small>
        </article>
      </section>

      <div className="ac-dashboard-grid">
        <SalesChart series={summary.sales} />

        <section className="ac-panel ac-action-panel">
          <div className="ac-panel-head">
            <div>
              <h3>Pesanan Perlu Diproses</h3>
              <p>Sudah dibayar, belum dikemas.</p>
            </div>
            <span className="cms-chip">{summary.paidOrders} sudah dibayar</span>
          </div>
          {summary.awaitingProcess.length === 0 ? (
            <p className="cms-empty">Tidak ada pesanan yang perlu diproses.</p>
          ) : (
            summary.awaitingProcess.map((order) => (
              <Link key={order.code} href={`/admin/pesanan/${order.code}`}>
                <span>
                  <small>#{order.code}</small>
                  <strong>
                    {order.recipient} · {order.itemCount} karya
                  </strong>
                </span>
                <b>{formatRupiah(order.total)}</b>
                <Icon name="arrow" size={16} />
              </Link>
            ))
          )}
        </section>
      </div>

      <section className="ac-panel ac-dashboard-lower">
        <div className="ac-panel-head">
          <h3>Pesanan Terbaru</h3>
          <Link href="/admin/pesanan" className="cms-link">
            Lihat Semua <Icon name="arrow" size={15} />
          </Link>
        </div>
        {summary.recentOrders.length === 0 ? (
          <p className="cms-empty">Belum ada pesanan masuk.</p>
        ) : (
          <div className="ac-table-wrap">
            <table className="ac-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Pembeli</th>
                  <th>Karya</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentOrders.map((order) => {
                  const status = ORDER_STATUS[order.status] ?? { label: order.status, css: "" };
                  return (
                    <tr key={order.code}>
                      <td><strong>#{order.code}</strong></td>
                      <td>{order.recipient}</td>
                      <td>{order.itemCount} karya</td>
                      <td>{formatRupiah(order.total)}</td>
                      <td><span className={`ac-status ${status.css}`}>{status.label}</span></td>
                      <td>{formatShortDate(order.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
