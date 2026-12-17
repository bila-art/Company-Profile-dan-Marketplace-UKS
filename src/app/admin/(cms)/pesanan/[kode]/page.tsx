import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminOrderDetailView from "@/components/admin/AdminOrderDetailView";
import { getAdminOrderDetail } from "@/services/AdminOrderService";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Detail Pesanan" };

async function OrderDetailContent({ params }: { params: Promise<{ kode: string }> }) {
  await requireAdminPage();
  const { kode } = await params;
  const order = await getAdminOrderDetail(decodeURIComponent(kode));
  if (!order) notFound();
  return <AdminOrderDetailView order={order} />;
}

export default function AdminOrderDetailPage({ params }: PageProps<"/admin/pesanan/[kode]">) {
  return (
    <>
      <Link href="/admin/pesanan" className="cms-link cms-back">
        <Icon name="left" size={15} /> Kembali ke daftar pesanan
      </Link>
      <div className="ac-page-head">
        <div>
          <h2>
            Detail <em>Pesanan</em>
          </h2>
          <p>Cek data penerima, karya yang dibeli, dan perbarui status pengiriman.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat pesanan...</p>}>
        <OrderDetailContent params={params} />
      </Suspense>
    </>
  );
}
