"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { CATEGORIES } from "@/lib/types/artwork";
import type { AdminArtwork } from "@/lib/types/artwork";
import { TECHNIQUES, normalizeTechnique } from "@/lib/utils/artworkFilter";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import { paginate } from "@/lib/utils/pagination";
import AdminSelect from "./AdminSelect";
import Pagination from "./Pagination";
import ArchiveArtworkButton from "./ArchiveArtworkButton";
import DeleteArtworkButton from "./DeleteArtworkButton";

// Ambil isi satu label dari keterangan karya, contoh: "Teknik" -> "Akrilik"
function detail(artwork: AdminArtwork, label: string): string {
  return artwork.details.find((item) => item.label === label)?.value ?? "";
}

// 2800 -> "2.8 kg"
function formatKg(gram: number): string {
  return `${Math.round(gram / 100) / 10} kg`;
}

// Daftar karya berbentuk kartu. Pencarian dan filter berjalan langsung di browser
// (jumlah karya UKS sedikit), jadi tidak perlu memuat ulang halaman.
// archived = true: daftar Arsip Karya (is_archived); false: Karya Aktif (tampil di katalog publik).
export default function ArtworkList({ artworks, archived, topBar }: { artworks: AdminArtwork[]; archived: boolean; topBar?: React.ReactNode }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [technique, setTechnique] = useState("");
  const [page, setPage] = useState(1);

  const keyword = query.trim().toLowerCase();
  const shown = artworks.filter(
    (artwork) =>
      (!keyword || artwork.title.toLowerCase().includes(keyword) || artwork.artist.toLowerCase().includes(keyword)) &&
      (!category || artwork.category === category) &&
      (!technique || normalizeTechnique(detail(artwork, "Teknik")) === technique)
  );

  const paged = paginate(shown, page, 12); // 12 karya per halaman

  // Mengubah pencarian / filter selalu kembali ke halaman 1
  const reset = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div>
      {/* Bagian ini menempel di atas saat halaman di-scroll.
          Baris atas: pencarian + filter (kiri) sejajar tombol Tambah Karya (kanan). Di bawahnya tab Aktif / Arsip. */}
      <div className="cms-sticky-bar">
        <div className="cms-karya-bar">
          <div className="ac-panel cms-toolbar-panel">
            <div className="ac-toolbar">
              <label className="ac-search">
                <Icon name="search" size={17} />
                <input
                  value={query}
                  onChange={(e) => reset(setQuery)(e.target.value)}
                  placeholder="Cari judul atau seniman..."
                  aria-label="Cari karya"
                />
              </label>
              <div className="ac-dropdown-filters cms-filters">
                <AdminSelect
                  label="Filter kategori"
                  value={category}
                  onChange={reset(setCategory)}
                  options={[{ value: "", label: "Semua Kategori" }, ...CATEGORIES.map((item) => ({ value: item, label: item }))]}
                />
                <AdminSelect
                  label="Filter teknik"
                  value={technique}
                  onChange={reset(setTechnique)}
                  options={[{ value: "", label: "Semua Teknik" }, ...TECHNIQUES.map((item) => ({ value: item, label: item }))]}
                />
              </div>
            </div>
          </div>
          <Link href="/admin/karya/baru" className="ac-button primary cms-add-btn">
            <Icon name="plus" size={16} /> Tambah Karya
          </Link>
        </div>
        {topBar}
      </div>

      <section className="ac-panel ac-list-panel">
      <div className="ac-catalog-head">
        <div>
          <strong>{shown.length}</strong> karya ditampilkan {archived ? "di arsip" : "dari katalog UKS"}
        </div>
        <span>Urutan: Terbaru</span>
      </div>

      <div className="ac-art-catalog">
        {shown.length === 0 ? (
          <div className="ac-artwork-empty">
            <span>
              <Icon name="image" size={22} />
            </span>
            <strong>{artworks.length === 0 ? (archived ? "Arsip masih kosong" : "Belum ada karya") : "Karya tidak ditemukan"}</strong>
            <p>
              {artworks.length === 0
                ? archived
                  ? "Karya yang diarsipkan akan muncul di sini."
                  : "Klik Tambah Karya untuk memasukkan karya pertama."
                : "Coba ubah kata kunci atau filter pencarian."}
            </p>
          </div>
        ) : (
          paged.items.map((artwork) => {
            // Karya aktif bisa Tersedia / Pending / Terjual, karya arsip selalu "Diarsipkan"
            const badge = archived
              ? { cls: "sold", text: "Diarsipkan" }
              : artwork.status === "SOLD"
                ? { cls: "sold", text: "Terjual" }
                : artwork.held
                  ? { cls: "available", text: "Pending" }
                  : { cls: "available", text: "Tersedia" };
            return (
              <article key={artwork.id} className="ac-artwork-card">
                <div className="ac-artwork-cover">
                  <img src={artwork.images[0]} alt={artwork.title} />
                  <div className="ac-artwork-status">
                    <span className={`ac-status ${badge.cls}`}>{badge.text}</span>
                  </div>
                </div>
                <div className="ac-artwork-content">
                  <div className="ac-artwork-heading">
                    <div>
                      <span className="ac-artwork-category">{artwork.category}</span>
                      <h3>{artwork.title}</h3>
                      <small>Oleh {artwork.artist}</small>
                    </div>
                    <strong>{formatRupiah(artwork.price)}</strong>
                  </div>
                  <p className="ac-artwork-description">{detail(artwork, "Makna") || detail(artwork, "Deskripsi")}</p>
                  <dl className="ac-artwork-meta">
                    <div>
                      <dt>Media</dt>
                      <dd>{detail(artwork, "Teknik") || "-"}</dd>
                    </div>
                    <div>
                      <dt>Ukuran</dt>
                      <dd>{detail(artwork, "Ukuran") || "-"}</dd>
                    </div>
                    <div>
                      <dt>Berat</dt>
                      <dd>{formatKg(artwork.weight_gram)}</dd>
                    </div>
                  </dl>
                  <div className="ac-artwork-actions">
                    <Link href={`/admin/karya/${artwork.id}`} className="ac-artwork-edit">
                      <Icon name="edit" size={15} /> Ubah
                    </Link>
                    <ArchiveArtworkButton id={artwork.id} archived={archived} />
                    <DeleteArtworkButton
                      id={artwork.id}
                      title={artwork.title}
                      hasOrders={artwork.hasOrders}
                      className="ac-artwork-delete"
                    />
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
      <Pagination page={paged.page} totalPages={paged.totalPages} onPage={setPage} />
      </section>
    </div>
  );
}
