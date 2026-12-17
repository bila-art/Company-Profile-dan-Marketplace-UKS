import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import OrderDetailView from "@/components/order/OrderDetailView";
import { getOrderByCode } from "@/services/OrderService";
import { syncPaymentStatus } from "@/services/PaymentService";

export const metadata: Metadata = { title: "Detail Pesanan" };

// Ambil pesanan dari kode di alamat. Pesanan milik orang lain tidak ditemukan (RLS)
async function OrderDetailContent({ params }: { params: PageProps<"/akun/pesanan/[kode]">["params"] }) {
  // Halaman ini memakai waktu & data pembeli: jangan dijalankan saat prerender, tunggu request asli
  await connection();
  const { kode } = await params;
  let order = await getOrderByCode(kode);
  if (!order) notFound();

  // Masih menunggu bayar: cek ke Midtrans kalau-kalau statusnya sudah berubah
  if (order.status === "PENDING") {
    await syncPaymentStatus(order);
    order = (await getOrderByCode(kode)) ?? order;
  }

  return <OrderDetailView order={order} />;
}

export default function OrderDetailPage({ params }: PageProps<"/akun/pesanan/[kode]">) {
  return (
    <div className="buyer-order-view">
      <Link href="/akun/pesanan" className="button button-ghost">
        <Icon name="left" size={18} /> Kembali ke Pesanan Saya
      </Link>
      <h1>
        Detail <em>Pesanan</em>
      </h1>
      <Suspense fallback={<p>Memuat pesanan...</p>}>
        <OrderDetailContent params={params} />
      </Suspense>
    </div>
  );
}
