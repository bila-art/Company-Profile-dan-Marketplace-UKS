import Link from "next/link";
import Icon from "@/components/ui/Icon";

// Sub-tab di dalam menu Karya: Karya Aktif | Arsip Karya
export default function KaryaTabs({ active, activeCount, archivedCount }: { active: "aktif" | "arsip"; activeCount: number; archivedCount: number }) {
  return (
    <div className="cms-karya-bar">
    <nav className="cms-subtabs" aria-label="Daftar karya">
      <Link href="/admin/karya" className={active === "aktif" ? "active" : ""}>
        Karya Aktif <span>{activeCount}</span>
      </Link>
      <Link href="/admin/karya/arsip" className={active === "arsip" ? "active" : ""}>
        Arsip Karya <span>{archivedCount}</span>
      </Link>
    </nav>
    <Link href="/admin/karya/baru" className="ac-button primary cms-add-btn">
      <Icon name="plus" size={16} /> Tambah Karya
    </Link>
    </div>
  );
}
