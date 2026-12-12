import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rekap Dana Usaha" };

// Fitur ini dikerjakan di Pertemuan 6
export default function Page() {
  return (
    <div className="ac-panel" style={{ textAlign: "center", padding: "56px 20px" }}>
      <h3>Rekap Dana Usaha</h3>
      <p style={{ marginTop: 8 }}>Fitur ini hadir di Pertemuan 6.</p>
    </div>
  );
}
