import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { CERTIFICATE_CONFIG } from "@/lib/config/certificate";
import { makeCertificateNumber, toSignatureSlug } from "@/lib/utils/certificate";
import { getArtworkById } from "@/services/CatalogService";
import CertificatePrintButton from "./CertificatePrintButton";
import SignatureSlot from "./SignatureSlot";

type CertificateContentProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  basePath: string; // "/koleksi" (pengunjung) atau "/akun/koleksi" (pembeli)
};

// Halaman Sertifikat Keaslian. Datanya diambil dari karya yang sama dengan halaman detail.
export default async function CertificateContent({ params, searchParams, basePath }: CertificateContentProps) {
  const { id } = await params;
  const { from } = await searchParams;

  const artwork = await getArtworkById(id);
  if (!artwork) notFound();

  // Tombol Kembali ke detail karya. Penanda ?from=keranjang dibawa terus supaya alur kembali tidak putus
  const fromCart = from === "keranjang" && basePath.startsWith("/akun");
  const backHref = `${basePath}/${artwork.id}${fromCart ? "?from=keranjang" : ""}`;

  // Data dari kolom description (sudah di-parse CatalogService)
  const getDetail = (label: string) => artwork.details.find((item) => item.label === label)?.value;
  const year = getDetail("Tahun");
  const rows = [
    { label: "Pembuat Karya", value: artwork.artist },
    { label: "Tema", value: getDetail("Tema") },
    { label: "Kategori", value: artwork.category },
    { label: "Teknik", value: getDetail("Teknik") },
    { label: "Tahun Pembuatan", value: year },
    { label: "Ukuran", value: getDetail("Ukuran") },
  ].filter((row) => row.value); // isian yang kosong tidak ditampilkan

  const artistSignature = `${CERTIFICATE_CONFIG.artistSignatureFolder}/${toSignatureSlug(artwork.artist)}.png`;

  return (
    <div className="cert-page">
      {/* Bar atas: Kembali di kiri, cetak di kanan. Disembunyikan saat dicetak */}
      <div className="cert-toolbar">
        <Link href={backHref} className="button button-ghost">
          <Icon name="left" size={18} />
          Kembali
        </Link>
        <CertificatePrintButton />
      </div>

      <article className="cert-sheet" aria-label={`Sertifikat keaslian ${artwork.title}`}>
        <div className="cert-frame">
          <header className="cert-head">
            <img src="/assets/uks-logo-transparent.png" alt="Logo UKS" />
            <div className="cert-org">UKM Seni (UKS) Politeknik Negeri Padang</div>
            <div className="cert-slogan">UKS, satu keluarga</div>
          </header>

          <div className="cert-title-block">
            <h1 className="cert-title">Sertifikat Keaslian Karya</h1>
            <div className="cert-number">Nomor: {makeCertificateNumber(artwork.id, year)}</div>
          </div>

          <div className="cert-statement">
            Dengan ini UKM Seni (UKS) Politeknik Negeri Padang menerangkan bahwa karya seni berikut adalah karya asli
            yang dibuat oleh anggota UKS.
          </div>

          <div className="cert-body">
            <img className="cert-image" src={artwork.images[0]} alt={artwork.title} />
            <div className="cert-data">
              <div className="cert-artwork-title">{artwork.title}</div>
              <dl>
                {rows.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="cert-signatures">
            <div className="cert-signer">
              <div className="cert-signer-role">Pembuat Karya</div>
              <SignatureSlot src={artistSignature} alt={`Tanda tangan ${artwork.artist}`} />
              <div className="cert-signer-name">{artwork.artist}</div>
              <div className="cert-signer-title">Pelukis / Pembuat Karya</div>
            </div>
            <div className="cert-signer">
              <div className="cert-signer-role">Mengetahui</div>
              <SignatureSlot src={CERTIFICATE_CONFIG.chairSignatureSrc} alt="Tanda tangan Ketua Umum UKS" />
              <div className="cert-signer-name">{CERTIFICATE_CONFIG.chairName}</div>
              <div className="cert-signer-title">{CERTIFICATE_CONFIG.chairTitle}</div>
            </div>
          </div>

          <div className="cert-motto">Dengan seni, berpikir akademis, bertindak profesional</div>
        </div>
      </article>
    </div>
  );
}
