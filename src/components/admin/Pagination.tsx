import Link from "next/link";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPage?: (page: number) => void; // dipakai komponen client (tombol)
  getHref?: (page: number) => string; // dipakai halaman server (tautan)
};

// Nomor yang ditampilkan: halaman pertama, terakhir, dan tetangga halaman aktif. Sisanya "…"
function pageNumbers(page: number, total: number): (number | "gap")[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, total])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  wanted.forEach((n, i) => {
    if (i > 0 && n - wanted[i - 1] > 1) result.push("gap");
    result.push(n);
  });
  return result;
}

// Navigasi halaman: Sebelumnya | 1 2 3 … 9 | Berikutnya
export default function Pagination({ page, totalPages, onPage, getHref }: PaginationProps) {
  if (totalPages <= 1) return null;

  const item = (target: number, label: React.ReactNode, className: string, disabled = false) => {
    if (disabled) return <span className={`${className} disabled`}>{label}</span>;
    if (getHref) return <Link href={getHref(target)} className={className}>{label}</Link>;
    return (
      <button type="button" className={className} onClick={() => onPage?.(target)}>
        {label}
      </button>
    );
  };

  return (
    <nav className="cms-pager" aria-label="Halaman">
      {item(page - 1, "Sebelumnya", "cms-pager-step", page <= 1)}
      {pageNumbers(page, totalPages).map((n, i) =>
        n === "gap" ? (
          <span key={`gap-${i}`} className="cms-pager-gap">…</span>
        ) : (
          <span key={n}>{item(n, n, n === page ? "cms-pager-num active" : "cms-pager-num")}</span>
        )
      )}
      {item(page + 1, "Berikutnya", "cms-pager-step", page >= totalPages)}
    </nav>
  );
}
