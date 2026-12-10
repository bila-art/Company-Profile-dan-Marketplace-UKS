"use client";

import { Button } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import {
  EMPTY_FILTERS,
  MAX_PRICE,
  MIN_PRICE,
  SIZE_OPTIONS,
  TECHNIQUES,
  type Filters,
} from "@/lib/utils/artworkFilter";

type FilterSheetProps = {
  open: boolean;
  filters: Filters; // pilihan yang sedang diatur (belum diterapkan)
  onChange: (filters: Filters) => void;
  onClose: () => void;
  onApply: () => void;
};

// Centang -> tambahkan ke daftar. Sudah ada -> keluarkan.
function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

// Pop-up "Filter Koleksi" sesuai desain Figma (di HP muncul dari bawah layar)
export default function FilterSheet({ open, filters, onChange, onClose, onApply }: FilterSheetProps) {
  return (
    <div className={`filter-sheet ${open ? "open" : ""}`} inert={!open}>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet-content" role="dialog" aria-label="Filter Koleksi">
        <div className="sheet-handle" />
        <div className="sheet-title">
          <h3>Filter Koleksi</h3>
          <button type="button" onClick={onClose} aria-label="Tutup filter">
            <Icon name="close" />
          </button>
        </div>

        <div className="filters">
          <div>
            <h4>Harga</h4>
            <input
              type="range"
              min={MIN_PRICE}
              max={MAX_PRICE}
              step={50000}
              value={filters.maxPrice}
              onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
              aria-label="Harga maksimal"
            />
            <p>
              <span>Rp500 rb</span>
              <strong>{formatRupiah(filters.maxPrice)}</strong>
            </p>
          </div>
          <div>
            <h4>Ukuran</h4>
            <div className="check-list">
              {SIZE_OPTIONS.map((size) => (
                <label key={size.value}>
                  <input
                    type="checkbox"
                    checked={filters.sizes.includes(size.value)}
                    onChange={() => onChange({ ...filters, sizes: toggle(filters.sizes, size.value) })}
                  />
                  <span>{size.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <h4>Teknik</h4>
            <div className="check-list">
              {TECHNIQUES.map((technique) => (
                <label key={technique}>
                  <input
                    type="checkbox"
                    checked={filters.techniques.includes(technique)}
                    onChange={() =>
                      onChange({ ...filters, techniques: toggle(filters.techniques, technique) })
                    }
                  />
                  <span>{technique}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="filter-actions">
          <button type="button" onClick={() => onChange(EMPTY_FILTERS)}>
            Atur Ulang
          </button>
          <Button onClick={onApply}>Terapkan Filter</Button>
        </div>
      </div>
    </div>
  );
}
