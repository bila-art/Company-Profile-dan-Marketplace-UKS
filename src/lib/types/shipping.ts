// Wilayah dari RajaOngkir: dipakai untuk dropdown provinsi, kota, dan kecamatan
export type Region = { id: number; name: string };

// Satu pilihan layanan kirim, contoh: JNE REG
export type ShippingOption = {
  name: string;
  code: string;
  service: string;
  description: string;
  cost: number;
  etd: string; // perkiraan lama sampai, contoh "2-3 day" (kadang kosong)
};
