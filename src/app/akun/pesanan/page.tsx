import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import OrderFilterTabs, { filterOrders } from "@/components/order/OrderFilterTabs";
import OrderList from "@/components/order/OrderList";
import { getCurrentUser } from "@/services/AuthService";
import { getOrders } from "@/services/OrderService";

export const metadata: Metadata = { title: "Pesanan Saya" };

// Ambil pesanan milik pembeli yang sedang login
async function OrdersContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  // Halaman ini memakai waktu & data pembeli: jangan dijalankan saat prerender, tunggu request asli
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const orders = await getOrders(user.id);
  if (!orders) return <p role="alert">Pesananmu gagal dimuat. Coba muat ulang halaman, ya.</p>;

  // Kategori status dibaca dari alamat: /akun/pesanan?status=dikirim
  const { status = "" } = await searchParams;

  return (
    <>
      <OrderFilterTabs active={status} />
      <OrderList orders={filterOrders(orders, status)} />
    </>
  );
}

export default function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return (
    <div className="buyer-order-view">
      <h1>
        Pesanan <em>Saya</em>
      </h1>
      <Suspense fallback={<p>Memuat pesanan...</p>}>
        <OrdersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
