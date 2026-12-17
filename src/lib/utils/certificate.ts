import { CERTIFICATE_CONFIG } from "@/lib/config/certificate";

// Nomor referensi sertifikat diturunkan dari id karya (tanpa tabel baru),
// jadi karya yang sama selalu mendapat nomor yang sama.
// Contoh: id "4f9a1c2b-...." + tahun "2026" -> "UKS/SKA/2026/4F9A1C2B"
export function makeCertificateNumber(artworkId: string, year: string | undefined): string {
  const code = artworkId.replaceAll("-", "").slice(0, 8).toUpperCase();
  const yearPart = year?.match(/\d{4}/)?.[0]; // ambil 4 angka pertama dari isian "Tahun"
  return [CERTIFICATE_CONFIG.numberPrefix, yearPart, code].filter(Boolean).join("/");
}

// "Andi Pratama" -> "andi-pratama" (nama file tanda tangan pelukis)
export function toSignatureSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // buang tanda aksen
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
