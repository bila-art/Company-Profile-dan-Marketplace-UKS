import { ButtonLink } from "./Button";

type ComingSoonProps = {
  title: string;
  meeting: string; // contoh: "Pertemuan 2"
};

// Halaman sementara untuk menu yang belum dibangun,
// supaya link di Navbar/Footer tidak menghasilkan error 404.
export default function ComingSoon({ title, meeting }: ComingSoonProps) {
  return (
    <main className="section-pad" style={{ minHeight: "60vh", textAlign: "center" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, color: "var(--navy)" }}>{title}</h1>
      <p style={{ margin: "12px 0 28px", color: "var(--muted)" }}>
        Halaman ini lagi disiapkan dan akan hadir di {meeting}. Sabar ya!
      </p>
      <ButtonLink href="/" variant="outline" icon="arrow">
        Kembali ke Beranda
      </ButtonLink>
    </main>
  );
}
