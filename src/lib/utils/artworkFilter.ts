import type { Artwork } from "@/lib/types/artwork";

// Pilihan dan aturan filter di pop-up "Filter Koleksi"

export const MIN_PRICE = 500000;
export const MAX_PRICE = 3000000; // geser mentok kanan = tanpa batas harga

export const SIZE_OPTIONS = [
  { value: "kecil", label: "Kecil — di bawah 50 cm" },
  { value: "medium", label: "Medium — 50–80 cm" },
  { value: "besar", label: "Besar — di atas 80 cm" },
];

export const TECHNIQUES = ["Cat minyak", "Akrilik", "Cat air", "Arang", "Media campuran"];

// Nama teknik lama yang panjang (contoh: "Akrilik di atas kanvas") disamakan dengan nama pendek di atas.
// Teknik di luar daftar dibiarkan apa adanya.
export function normalizeTechnique(value: string): string {
  const text = value.toLowerCase();
  return TECHNIQUES.find((item) => text.includes(item.toLowerCase())) ?? value;
}

export type Filters = { maxPrice: number; sizes: string[]; techniques: string[] };

export const EMPTY_FILTERS: Filters = { maxPrice: MAX_PRICE, sizes: [], techniques: [] };

// Ambil isi satu label dari keterangan karya, contoh: "Ukuran" -> "60 x 80 cm"
function getDetail(artwork: Artwork, label: string): string {
  return artwork.details.find((item) => item.label === label)?.value ?? "";
}

// Kelompok ukuran dilihat dari angka pertama (lebar karya)
function getSizeGroup(artwork: Artwork): string {
  const width = parseInt(getDetail(artwork, "Ukuran"), 10);
  if (Number.isNaN(width)) return ""; // karya tanpa ukuran
  if (width < 50) return "kecil";
  return width <= 80 ? "medium" : "besar";
}

// true bila karya lolos filter harga, ukuran, dan teknik.
// Kelompok yang tidak dicentang sama sekali berarti tidak disaring.
export function matchesFilters(artwork: Artwork, filters: Filters): boolean {
  const matchPrice = filters.maxPrice >= MAX_PRICE || artwork.price <= filters.maxPrice;
  const matchSize = filters.sizes.length === 0 || filters.sizes.includes(getSizeGroup(artwork));

  const technique = getDetail(artwork, "Teknik").toLowerCase();
  const matchTechnique =
    filters.techniques.length === 0 ||
    filters.techniques.some((item) => technique.includes(item.toLowerCase()));

  return matchPrice && matchSize && matchTechnique;
}
