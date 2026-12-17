import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import AutoRefresh from "@/components/order/AutoRefresh";
import PayButton from "@/components/order/PayButton";
import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { getOrderByCode } from "@/services/OrderService";
import { syncPaymentStatus } from "@/services/PaymentService";

export const metadata: Metadata = { title: "Hasil Pembayaran" };

// Isi teks tiap keadaan
const STATES = {
  success: {
    eyebrow: "PEMBAYARAN BERHASIL",
    title: "Terima kasih, pesananmu",
    em: "segera diproses",
    text: "Pembayaranmu sudah kami terima. Pesananmu segera dikemas dan diserahkan ke kurir maks. 2 hari kerja. Kalau karyanya sedang dipamerkan, pengiriman ditunda sampai pameran selesai.",
  },
  pending: {
    eyebrow: "MENUNGGU PEMBAYARAN",
    title: "Pembayaranmu",
    em: "belum selesai",
    text: "Selesaikan pembayaran lewat nomor Virtual Account atau metode yang kamu pilih. Halaman ini otomatis berubah begitu pembayaranmu masuk. Nomor VA tertutup? Klik tombol Bayar di bawah.",
  },
  failed: {
    eyebrow: "PEMBAYARAN GAGAL",
    title: "Yah, pembayarannya",
    em: "tidak berhasil",
    text: "Pesanan dibatalkan dan karyanya dibuka lagi untuk pembeli lain. Kamu bisa memesannya kembali dari koleksi.",
  },
};

// Tiga keadaan diambil dari status pesanan di database (diisi webhook Midtrans)
async function ResultContent({ searchParams }: { searchParams: PageProps<"/akun/pesanan/hasil">["searchParams"] }) {
  // Halaman ini memakai waktu & data pembeli: jangan dijalankan saat prerender, tunggu request asli
  await connection();
  const { kode } = await searchParams;
  const orderCode = String(kode ?? "");
  let order = orderCode ? await getOrderByCode(orderCode) : null;
  if (!order) notFound();

  // Webhook mungkin belum sampai: tanya langsung ke Midtrans
  if (order.status === "PENDING") {
    await syncPaymentStatus(order);
    order = (await getOrderByCode(orderCode)) ?? order;
  }

  const key = order.status === "CANCELLED" ? "failed" : order.status === "PENDING" ? "pending" : "success";
  const state = STATES[key];

  return (
    <div className="success-page">
      <div className="success-mark">
        <Icon name={key === "success" ? "check" : key === "pending" ? "clock" : "close"} size={42} />
      </div>
      <span className="eyebrow">{state.eyebrow}</span>
      <h1>
        {state.title} <em>{state.em}</em>
      </h1>
      <p>{state.text}</p>
      {/* Selama menunggu, cek ulang tiap beberapa detik supaya pesan terima kasih muncul sendiri */}
      {key === "pending" && <AutoRefresh />}
      <div className="order-number">
        <span>NOMOR PESANAN</span>
        <strong>#{order.order_code}</strong>
      </div>
      <div className="button-row">
        {key === "pending" && <PayButton orderCode={order.order_code} />}
        <ButtonLink href={`/akun/pesanan/${order.order_code}`} variant="outline">
          Lihat Pesanan
        </ButtonLink>
        <ButtonLink href="/akun/koleksi" variant="outline">
          Lanjut Cari Karya
        </ButtonLink>
      </div>
    </div>
  );
}

export default function PaymentResultPage({ searchParams }: PageProps<"/akun/pesanan/hasil">) {
  return (
    <div className="account-success-view">
      <Suspense fallback={<p style={{ padding: 40 }}>Mengecek pembayaranmu...</p>}>
        <ResultContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
