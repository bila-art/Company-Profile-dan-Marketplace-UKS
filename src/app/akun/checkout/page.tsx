import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import CheckoutView from "@/components/checkout/CheckoutView";
import { getCurrentUser } from "@/services/AuthService";
import { getLatestArtworks } from "@/services/CatalogService";
import { getProvinces } from "@/services/ShippingService";

export const metadata: Metadata = { title: "Checkout" };

type SearchParams = PageProps<"/akun/checkout">["searchParams"];

// Id karya yang mau dibeli ada di alamat, dipisah koma: /akun/checkout?karya=id1,id2
async function CheckoutContent({ searchParams }: { searchParams: SearchParams }) {
  const { karya } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const ids = String(karya ?? "").split(",").filter(Boolean);
  if (ids.length === 0) redirect("/akun/keranjang"); // belum memilih karya

  // Harga dan status selalu dibaca dari database, bukan dari alamat
  const artworks = await getLatestArtworks(ids);
  if (artworks.length === 0) notFound();

  // Isi dropdown provinsi sudah disiapkan sejak halaman dibuka
  const provinces = await getProvinces();

  return <CheckoutView artworks={artworks} buyerName={user.full_name ?? ""} provinces={provinces} />;
}

export default function CheckoutPage({ searchParams }: PageProps<"/akun/checkout">) {
  return (
    <div className="account-checkout-view">
      <h1>
        Checkout <em>Saya</em>
      </h1>
      <Suspense fallback={<p>Memuat checkout...</p>}>
        <CheckoutContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
