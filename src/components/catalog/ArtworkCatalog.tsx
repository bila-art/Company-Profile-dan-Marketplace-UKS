"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { CATEGORIES, type Artwork } from "@/lib/types/artwork";
import { EMPTY_FILTERS, matchesFilters } from "@/lib/utils/artworkFilter";
import ArtworkCard from "./ArtworkCard";
import FilterSheet from "./FilterSheet";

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

  const openFilter = () => {
    setDraft(filters);
    setFilterOpen(true);
  };

  // Filter baru berlaku setelah tombol "Terapkan Filter" diklik
  const applyFilter = () => {
    setFilters(draft);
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
              onChange={(e) => setKeyword(e.target.value)}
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
                onClick={() => setCategory(item)}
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

      <div className={inAccount ? "catalog-layout" : "catalog-layout section-pad"}>
        {shown.length > 0 ? (
          <div className="product-grid">
            {shown.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} basePath={basePath} />
            ))}
          </div>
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
