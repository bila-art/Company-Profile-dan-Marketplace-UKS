import type { Metadata } from "next";
import { Suspense } from "react";
import AdminOrderTable from "@/components/admin/AdminOrderTable";
import Pagination from "@/components/admin/Pagination";
import OrderStatusTabs from "@/components/admin/OrderStatusTabs";
import { getAdminOrderList } from "@/services/AdminOrderService";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Pesanan" };

async function OrderListContent({ searchParams }: { searchParams: Promise<{ status?: string | string[]; halaman?: string | string[] }> }) {
  await requireAdminPage();
  const { status, halaman } = await searchParams;
  const active = typeof status === "string" ? status : "";

  const list = await getAdminOrderList(active, Number(typeof halaman === "string" ? halaman : 1));
  if (!list) return <p>Data pesanan belum bisa dimuat.</p>;

  return (
    <>
      {/* Tab status menempel di atas saat halaman di-scroll */}
      <div className="cms-sticky-bar">
        <OrderStatusTabs active={active} counts={list.counts} />
      </div>
      <section className="ac-panel ac-list-panel">
        <AdminOrderTable orders={list.orders} />
        <Pagination
          page={list.page}
          totalPages={list.totalPages}
          getHref={(page) => `/admin/pesanan?${active ? `status=${active}&` : ""}halaman=${page}`}
        />
      </section>
    </>
  );
}

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/pesanan">) {
  return (
    <>
      <div className="ac-page-head">
        <div>
          <h2>
            Kelola <em>Pesanan</em>
          </h2>
          <p>Pantau pesanan masuk, batas pengemasan 2 hari kerja, dan perbarui status pengiriman.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat pesanan...</p>}>
        <OrderListContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
