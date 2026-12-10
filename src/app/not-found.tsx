import { ButtonLink } from "@/components/ui/Button";

// Halaman 404: dipakai bila alamat atau karya tidak ditemukan
export default function NotFound() {
  return (
    <main className="section-pad" style={{ minHeight: "60vh", textAlign: "center" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, color: "var(--navy)" }}>Waduh, nggak ketemu</h1>
      <p style={{ margin: "12px 0 28px", color: "var(--muted)" }}>
        Halaman atau karya yang kamu cari tidak ada.
      </p>
      <ButtonLink href="/koleksi" icon="arrow">
        Lihat Koleksi
      </ButtonLink>
    </main>
  );
}
