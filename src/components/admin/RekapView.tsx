"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import type { SalesRecap } from "@/lib/types/adminOrder";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import { ORDER_STATUS, formatShortDate } from "@/lib/utils/orderStatus";
import { paginate } from "@/lib/utils/pagination";
import Pagination from "./Pagination";
import SalesChart from "./SalesChart";

// Isi Rekap Dana Usaha (desain Figma): kartu ringkasan, bagi hasil, grafik, tabel seniman,
// pesanan lunas, dan karya terjual. Bagi hasil hanya hitungan tampilan, tidak disimpan (BR-04).
export default function RekapView({ recap }: { recap: SalesRecap }) {
  const [orderPage, setOrderPage] = useState(1);
  const [rowPage, setRowPage] = useState(1);
  const orders = paginate(recap.orders, orderPage);
  const rows = paginate(recap.rows, rowPage);

  return (
    <>
      <section className="ac-stats" aria-label="Ringkasan rekap">
        <article className="ac-stat">
          <div><Icon name="chart" size={19} /></div>
          <span>Total Pendapatan</span>
          <strong>{formatRupiah(recap.incomeTotal)}</strong>
          <small>Termasuk ongkir. Pesanan batal tidak dihitung.</small>
        </article>
        <article className="ac-stat">
          <div><Icon name="cart" size={19} /></div>
          <span>Biaya Pengiriman</span>
          <strong>{formatRupiah(recap.shippingTotal)}</strong>
          <small>Biaya RajaOngkir</small>
        </article>
        <article className="ac-stat">
          <div><Icon name="grid" size={19} /></div>
          <span>Dana Usaha Bersih</span>
          <strong>{formatRupiah(recap.itemsTotal)}</strong>
          <small>Nilai karya terjual tanpa ongkir</small>
        </article>
        <article className="ac-stat">
          <div><Icon name="check" size={19} /></div>
          <span>Pesanan Lunas</span>
          <strong>{recap.orderCount}</strong>
          <small>Sudah dibayar sampai selesai</small>
        </article>
      </section>

      <section className="ac-panel cms-estimate">
        <div className="ac-panel-head">
          <div>
            <h3>Bagi Hasil</h3>
            <p>30% Peralatan • 40% Kas • 30% Seniman</p>
          </div>
          <span className="cms-chip">Hanya perkiraan</span>
        </div>
        <div className="cms-estimate-grid">
          <div>
            <span>Peralatan · 30%</span>
            <strong>{formatRupiah(recap.estimate.equipment)}</strong>
            <small>Pengadaan alat</small>
          </div>
          <div>
            <span>Kas · 40%</span>
            <strong>{formatRupiah(recap.estimate.cash)}</strong>
            <small>Kas UKS</small>
          </div>
          <div>
            <span>Seniman · 30%</span>
            <strong>{formatRupiah(recap.estimate.artist)}</strong>
            <small>Hak seniman</small>
          </div>
        </div>
        <p className="cms-note">
          Dihitung dari nilai karya terjual (tanpa ongkir) dan tidak disimpan di sistem. Pembagian dana yang
          sebenarnya dilakukan manual oleh Bendahara UKS.
        </p>
      </section>

      <SalesChart series={recap.chart} />

      <section className="ac-panel">
        <div className="ac-panel-head">
          <div>
            <h3>Bagi Hasil per Seniman</h3>
            <p>Rincian hak seniman dari karya yang telah terjual.</p>
          </div>
        </div>
        {recap.artists.length === 0 ? (
          <p className="cms-empty">Belum ada penjualan lunas pada rentang tanggal ini.</p>
        ) : (
          <div className="ac-table-wrap">
            <table className="ac-table">
              <thead>
                <tr>
                  <th>Seniman</th>
                  <th>Karya Terjual</th>
                  <th>Nilai Penjualan</th>
                  <th>Bagi Hasil 30%</th>
                </tr>
              </thead>
              <tbody>
                {recap.artists.map((artist) => (
                  <tr key={artist.name}>
                    <td><strong>{artist.name}</strong></td>
                    <td>{artist.count}</td>
                    <td>{formatRupiah(artist.sales)}</td>
                    <td>{formatRupiah(artist.share)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="ac-panel">
        <div className="ac-panel-head">
          <div>
            <h3>Pesanan Lunas</h3>
            <p>Rekapitulasi ini menjadi acuan Dana Usaha UKS.</p>
          </div>
          <span className="cms-chip">{recap.orders.length} pesanan</span>
        </div>
        {recap.orders.length === 0 ? (
          <p className="cms-empty">Belum ada pesanan lunas pada rentang tanggal ini.</p>
        ) : (
          <>
            <div className="ac-table-wrap">
              <table className="ac-table">
                <thead>
                  <tr>
                    <th>No. Pesanan</th>
                    <th>Pembeli</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Tanggal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.items.map((order) => {
                    const status = ORDER_STATUS[order.status];
                    return (
                      <tr key={order.code}>
                        <td><strong>#{order.code}</strong></td>
                        <td>{order.recipient}</td>
                        <td>{formatRupiah(order.total)}</td>
                        <td><span className={`ac-status ${status.css}`}>{status.label}</span></td>
                        <td>{formatShortDate(order.date)}</td>
                        <td><Link href={`/admin/pesanan/${order.code}`} className="cms-code-link">Lihat</Link></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={orders.page} totalPages={orders.totalPages} onPage={setOrderPage} />
          </>
        )}
      </section>

      <section className="ac-panel">
        <div className="ac-panel-head">
          <div>
            <h3>Karya Terjual</h3>
            <p>Daftar karya beserta tanggal transaksi dan nominalnya.</p>
          </div>
          <span className="cms-chip">{recap.rows.length} karya</span>
        </div>
        {recap.rows.length === 0 ? (
          <p className="cms-empty">Belum ada karya terjual pada rentang tanggal ini.</p>
        ) : (
          <>
            <div className="ac-table-wrap">
              <table className="ac-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Kode Pesanan</th>
                    <th>Karya</th>
                    <th>Nominal</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.items.map((row, index) => (
                    <tr key={`${row.orderCode}-${index}`}>
                      <td>{formatShortDate(row.date)}</td>
                      <td>#{row.orderCode}</td>
                      <td><strong>{row.title}</strong></td>
                      <td>{formatRupiah(row.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={rows.page} totalPages={rows.totalPages} onPage={setRowPage} />
          </>
        )}
      </section>
    </>
  );
}
