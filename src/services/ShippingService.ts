import { cacheLife } from "next/cache";
import {
  fetchCities,
  fetchDistricts,
  fetchProvinces,
  fetchShippingCosts,
} from "@/gateways/RajaOngkirGateway";
import type { Region, ShippingOption } from "@/lib/types/shipping";
import { getLatestArtworks } from "./CatalogService";

// =========================================================
// ShippingService: aturan wilayah dan ongkir.
// - Ongkir dihitung murni dari total berat karya (packing kayu sudah termasuk harga).
// - Berat selalu diambil dari database, bukan dikirim dari browser.
// =========================================================

const COURIERS = "jne:jnt:sicepat";
// Id kecamatan asal bila .env.local tidak mengisinya: 4036 = Pauh, Padang (kampus PNP)
const DEFAULT_ORIGIN = "4036";
const NOT_READY = "Cek ongkir belum bisa dipakai karena RajaOngkir belum diatur.";
const FAILED = "Gagal menghubungi RajaOngkir. Coba lagi sebentar, ya.";

export type RegionResult = { regions: Region[]; error: string | null };
export type ShippingResult = { options: ShippingOption[]; error: string | null };

// Daftar wilayah jarang berubah, jadi disimpan (cache) supaya kuota RajaOngkir hemat
async function cachedProvinces() {
  "use cache";
  cacheLife("days");
  return fetchProvinces();
}

async function cachedCities(provinceId: number) {
  "use cache";
  cacheLife("days");
  return fetchCities(provinceId);
}

async function cachedDistricts(cityId: number) {
  "use cache";
  cacheLife("days");
  return fetchDistricts(cityId);
}

// "SUMATERA BARAT" -> "Sumatera Barat" (singkatan tetap huruf besar)
function toTitleCase(name: string): string {
  return name.toLowerCase().replace(/[a-z]+/g, (word) =>
    ["dki", "di", "ntb", "ntt"].includes(word)
      ? word.toUpperCase()
      : word[0].toUpperCase() + word.slice(1)
  );
}

// Rapikan nama dan urutkan sesuai abjad
async function loadRegions(load: () => Promise<Region[]>): Promise<RegionResult> {
  if (!process.env.RAJAONGKIR_API_KEY) return { regions: [], error: NOT_READY };

  try {
    const regions = (await load())
      .map((region) => ({ id: region.id, name: toTitleCase(region.name) }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return { regions, error: null };
  } catch (err) {
    console.error("Gagal mengambil wilayah:", err);
    return { regions: [], error: FAILED };
  }
}

export async function getProvinces(): Promise<RegionResult> {
  return loadRegions(cachedProvinces);
}

export async function getCities(provinceId: number): Promise<RegionResult> {
  return loadRegions(() => cachedCities(Number(provinceId)));
}

export async function getDistricts(cityId: number): Promise<RegionResult> {
  return loadRegions(() => cachedDistricts(Number(cityId)));
}

export async function getShippingOptions(
  districtId: number,
  artworkIds: string[]
): Promise<ShippingResult> {
  const fail = (error: string) => ({ options: [], error });

  if (!process.env.RAJAONGKIR_API_KEY) return fail(NOT_READY);
  const origin = process.env.RAJAONGKIR_ORIGIN_CITY_ID || DEFAULT_ORIGIN; // id KECAMATAN asal (UKS)

  // Total berat karya yang masih tersedia
  const artworks = await getLatestArtworks(artworkIds);
  const weightGram = artworks
    .filter((artwork) => artwork.status === "AVAILABLE" && !artwork.isArchived)
    .reduce((total, artwork) => total + artwork.weight_gram, 0);
  if (weightGram <= 0) return fail("Tidak ada karya yang bisa dikirim.");

  try {
    const allOptions = await fetchShippingCosts(origin, Number(districtId), weightGram, COURIERS);
    // Layanan seperti "JTR<130" khusus kirim motor, jadi tidak ditampilkan
    const options = allOptions.filter((option) => !/[<>]/.test(option.service));
    const error = options.length === 0 ? "Belum ada kurir yang melayani kecamatan ini." : null;
    return { options, error };
  } catch (err) {
    console.error("Gagal menghitung ongkir:", err);
    return fail(FAILED);
  }
}
