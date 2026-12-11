import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Pesanan Diterima" };

type SearchParams = PageProps<"/akun/pesanan/berhasil">["searchParams"];

// Nomor pesanan ada di alamat: /akun/pesanan/berhasil?kode=UKS-...
async function OrderCode({ searchParams }: { searchParams: SearchParams }) {
  const { kode } = await searchParams;
  return <strong>#{String(kode ?? "-")}</strong>;
}

// Halaman setelah pesanan dibuat (desain Figma)
export default function OrderSuccessPage({ searchParams }: PageProps<"/akun/pesanan/berhasil">) {
  return (
    <div className="account-success-view">
      <div className="success-page">
        <div className="success-mark">
          <Icon name="check" size={42} />
        </div>
        <span className="eyebrow">MENUNGGU PEMBAYARAN</span>
        <h1>
          Terima kasih! Pesananmu <em>sudah kami terima</em>
        </h1>
        <p>Pembayaran lewat Midtrans segera hadir. Status pesananmu bisa dipantau di Pesanan Saya.</p>
        <div className="order-number">
          <span>NOMOR PESANAN</span>
          <Suspense fallback={<strong>...</strong>}>
            <OrderCode searchParams={searchParams} />
          </Suspense>
        </div>
        <p className="success-shipping-note">
          Pesananmu dikemas dan diserahkan ke kurir maks. 2 hari kerja setelah pembayaran. Kalau karyanya
          sedang dipamerkan, pengiriman ditunda sampai pameran selesai.
        </p>
        <div className="button-row">
          <ButtonLink href="/akun/pesanan">Lacak Pesanan</ButtonLink>
          <ButtonLink href="/akun/koleksi" variant="outline">
            Lanjut Cari Karya
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
