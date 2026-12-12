import Link from "next/link";
import { ORDER_STATUS } from "@/lib/utils/orderStatus";

// Tab filter pesanan berdasarkan status. Filter berjalan lewat alamat (?status=PAID),
// jadi hasilnya dihitung di server dan bisa di-bookmark.
export default function OrderStatusTabs({ active, counts }: { active: string; counts: Record<string, number> }) {
  const tabs = [{ key: "", label: "Semua", count: counts.ALL ?? 0 }].concat(
    Object.entries(ORDER_STATUS).map(([key, value]) => ({ key, label: value.label, count: counts[key] ?? 0 }))
  );

  return (
    <nav className="cms-subtabs" aria-label="Filter status pesanan">
      {tabs.map((tab) => (
        <Link
          key={tab.key || "all"}
          href={tab.key ? `/admin/pesanan?status=${tab.key}` : "/admin/pesanan"}
          className={active === tab.key ? "active" : ""}
        >
          {tab.label} <span>{tab.count}</span>
        </Link>
      ))}
    </nav>
  );
}
