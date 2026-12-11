import type { Region, ShippingOption } from "@/lib/types/shipping";

// =========================================================
// RajaOngkirGateway: satu-satunya tempat memanggil API RajaOngkir (Komerce).
// Hanya berjalan di SERVER, supaya API key tidak pernah sampai ke browser.
// Dokumentasi: https://rajaongkir.com/docs
// =========================================================

const BASE_URL = "https://rajaongkir.komerce.id/api/v1";

// Semua jawaban API berbentuk { meta: {...}, data: [...] }
async function callRajaOngkir<T>(path: string, init: RequestInit = {}): Promise<T[]> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { ...init.headers, key: process.env.RAJAONGKIR_API_KEY ?? "" },
  });
  const result = await response.json();
  const message: string = result?.meta?.message ?? "";

  // "Tidak ditemukan" bukan kerusakan, cukup daftar kosong
  if (response.status === 404 || (response.status === 400 && /not found/i.test(message))) return [];
  if (!response.ok) throw new Error(`RajaOngkir ${response.status}: ${message}`);

  return result.data ?? [];
}

export function fetchProvinces(): Promise<Region[]> {
  return callRajaOngkir<Region>("/destination/province");
}

export function fetchCities(provinceId: number): Promise<Region[]> {
  return callRajaOngkir<Region>(`/destination/city/${provinceId}`);
}

export function fetchDistricts(cityId: number): Promise<Region[]> {
  return callRajaOngkir<Region>(`/destination/district/${cityId}`);
}

// Hitung ongkir antar kecamatan. Berat dalam gram, kurir dipisah titik dua (jne:jnt)
export function fetchShippingCosts(
  originDistrictId: string,
  destinationDistrictId: number,
  weightGram: number,
  couriers: string
): Promise<ShippingOption[]> {
  return callRajaOngkir<ShippingOption>("/calculate/district/domestic-cost", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      origin: originDistrictId,
      destination: String(destinationDistrictId),
      weight: String(weightGram),
      courier: couriers,
      price: "lowest", // diurutkan dari yang termurah
    }),
  });
}
