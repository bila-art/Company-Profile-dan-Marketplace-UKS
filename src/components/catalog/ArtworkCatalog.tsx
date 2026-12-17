"use client";

import { useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { CATEGORIES, type Artwork } from "@/lib/types/artwork";
import Pagination from "@/components/admin/Pagination";
import { EMPTY_FILTERS, matchesFilters } from "@/lib/utils/artworkFilter";
import { paginate } from "@/lib/utils/pagination";
import ArtworkCard from "./ArtworkCard";
import FilterSheet from "./FilterSheet";

const PER_PAGE = 9; // 9 karya per halaman

type ArtworkCatalogProps = {
  artworks: Artwork[];
  basePath: string;
};

// Daftar karya dengan pencarian, kategori, dan pop-up filter.
// "use client" karena hasilnya berubah langsung saat pengguna mengetik atau memilih.
export default function ArtworkCatalog({ artworks, basePath }: ArtworkCatalogProps) {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("Semua");
  const [filters, setFilters] = useState(EMPTY_FILTERS); // filter yang sedang berlaku
  const [draft, setDraft] = useState(EMPTY_FILTERS); // pilihan di pop-up, belum berlaku
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const gridTop = useRef<HTMLDivElement>(null);

  // Gaya bar pencarian berbeda antara halaman pengunjung dan halaman akun
  const inAccount = basePath.startsWith("/akun");

  // Karya ditampilkan bila lolos semua syarat: kata kunci, kategori, dan filter
  const shown = artworks.filter((artwork) => {
    const matchKeyword = `${artwork.title} ${artwork.artist}`
      .toLowerCase()
      .includes(keyword.trim().toLowerCase());
    const matchCategory = category === "Semua" || artwork.category === category;
    return matchKeyword && matchCategory && matchesFilters(artwork, filters);
  });

  // Karya yang tampil di halaman aktif saja
  const paged = paginate(shown, page, PER_PAGE);

  // Pindah halaman: kembali ke bagian atas daftar karya
  const goToPage = (target: number) => {
    setPage(target);
    gridTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openFilter = () => {
    setDraft(filters);
    setFilterOpen(true);
  };

  // Filter baru berlaku setelah tombol "Terapkan Filter" diklik
  const applyFilter = () => {
    setFilters(draft);
    setPage(1);
    setFilterOpen(false);
  };

  return (
    <>
      <div className={inAccount ? "account-collection-tools" : "catalog-sticky"}>
        <div className={inAccount ? undefined : "catalog-tools"}>
          <div className="search">
            <Icon name="search" />
            <input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1); // hasil berubah, kembali ke halaman 1
              }}
              placeholder="Cari judul karya atau nama seniman..."
              aria-label="Cari karya"
            />
            <button type="button" onClick={openFilter}>
              <Icon name="filter" />
              <span>Filter</span>
            </button>
          </div>
          <div className="category-row">
            {["Semua", ...CATEGORIES].map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => {
                  setCategory(item);
                  setPage(1);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={inAccount ? undefined : "catalog-tools"}>
        <div className="results-row">
          <span>
            <strong>{shown.length}</strong> karya ditemukan
          </span>
        </div>
      </div>

      <div ref={gridTop} className={inAccount ? "catalog-layout" : "catalog-layout section-pad"} style={{ scrollMarginTop: 190 }}>
        {shown.length > 0 ? (
          <>
            {/* product-masonry: tinggi kartu mengikuti rasio foto karya, kolom disusun rapat (masonry) */}
            <div className="product-grid product-masonry">
              {paged.items.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} basePath={basePath} />
              ))}
            </div>
            {/* Nomor halaman di paling bawah daftar karya */}
            <Pagination page={paged.page} totalPages={paged.totalPages} onPage={goToPage} />
          </>
        ) : (
          <p className="catalog-empty">
            {artworks.length === 0
              ? "Belum ada karya yang dipajang. Mampir lagi nanti, ya!"
              : "Tidak ada karya yang cocok. Coba kata kunci atau filter lain."}
          </p>
        )}
      </div>

      <FilterSheet
        open={filterOpen}
        filters={draft}
        onChange={setDraft}
        onClose={() => setFilterOpen(false)}
        onApply={applyFilter}
      />
    </>
  );
}
