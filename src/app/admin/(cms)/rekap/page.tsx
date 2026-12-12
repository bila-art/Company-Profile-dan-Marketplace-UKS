import type { Metadata } from "next";
import { Suspense } from "react";
import PrintButton from "@/components/admin/PrintButton";
import RekapFilter from "@/components/admin/RekapFilter";
import RekapView from "@/components/admin/RekapView";
import { isValidDayKey } from "@/lib/utils/wibDate";
import { requireAdminPage } from "@/services/AuthService";
import { getSalesRecap } from "@/services/ReportService";

export const metadata: Metadata = { title: "Rekap Dana Usaha" };

type RekapSearchParams = Promise<{ mulai?: string | string[]; sampai?: string | string[] }>;

async function RekapContent({ searchParams }: { searchParams: RekapSearchParams }) {
  await requireAdminPage();
  const params = await searchParams;

  // Ambil tanggal dari alamat; yang formatnya salah dianggap kosong
  const pick = (value?: string | string[]) => (typeof value === "string" && isValidDayKey(value) ? value : "");
  const start = pick(params.mulai);
  const end = pick(params.sampai);

  const recap = await getSalesRecap(start, end);
  if (!recap) return <p>Data rekap belum bisa dimuat.</p>;

  return (
    <>
      {/* key: filter dimulai ulang dari isi alamat tiap rentang tanggal berubah */}
      <RekapFilter key={`filter-${start}|${end}`} start={start} end={end} />
      <RekapView key={`isi-${start}|${end}`} recap={recap} />
    </>
  );
}

export default function AdminRekapPage({ searchParams }: PageProps<"/admin/rekap">) {
  return (
    <>
      <div className="ac-page-head cms-head-row">
        <div>
          <h2>
            Rekap <em>Penjualan</em>
          </h2>
          <p>Rekapitulasi penjualan karya untuk kegiatan UKS.</p>
        </div>
        <PrintButton />
      </div>
      <Suspense fallback={<p>Memuat rekap...</p>}>
        <RekapContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
