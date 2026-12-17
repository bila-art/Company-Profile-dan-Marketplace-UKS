import Link from "next/link";

// Sub-tab di dalam menu Karya: Karya Aktif | Arsip Karya (tombol Tambah Karya ada di ArtworkList)
export default function KaryaTabs({ active, activeCount, archivedCount }: { active: "aktif" | "arsip"; activeCount: number; archivedCount: number }) {
  return (
    <nav className="cms-subtabs" aria-label="Daftar karya">
      <Link href="/admin/karya" className={active === "aktif" ? "active" : ""}>
        Karya Aktif <span>{activeCount}</span>
      </Link>
      <Link href="/admin/karya/arsip" className={active === "arsip" ? "active" : ""}>
        Arsip Karya <span>{archivedCount}</span>
      </Link>
    </nav>
  );
}
