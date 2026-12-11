"use client";

import { useState, useTransition } from "react";
import { getCitiesAction, getDistrictsAction } from "@/app/akun/checkout/actions";
import { Button } from "@/components/ui/Button";
import CustomSelect from "@/components/ui/CustomSelect";
import type { Region } from "@/lib/types/shipping";
import type { RegionResult } from "@/services/ShippingService";

// Alamat yang sudah lengkap, dikirim ke langkah pengiriman
export type Address = {
  name: string;
  phone: string;
  fullAddress: string;
  postalCode: string;
  districtId: number;
};

type AddressFormProps = {
  buyerName: string;
  provinces: RegionResult;
  onNext: (address: Address) => void;
};

// Langkah 2 checkout: form alamat sesuai desain Figma
export default function AddressForm({ buyerName, provinces, onNext }: AddressFormProps) {
  const [name, setName] = useState(buyerName);
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [provinceId, setProvinceId] = useState(0);
  const [cityId, setCityId] = useState(0);
  const [districtId, setDistrictId] = useState(0);
  const [cities, setCities] = useState<Region[]>([]);
  const [districts, setDistricts] = useState<Region[]>([]);
  const [loadError, setLoadError] = useState(provinces.error ?? "");
  const [submitted, setSubmitted] = useState(false); // pesan error baru muncul setelah tombol ditekan
  const [loading, startTransition] = useTransition();

  // Provinsi berganti -> kota dan kecamatan lama dikosongkan, lalu ambil daftar kota
  const chooseProvince = (id: number) => {
    setProvinceId(id);
    setCityId(0);
    setDistrictId(0);
    setCities([]);
    setDistricts([]);
    startTransition(async () => {
      const result = await getCitiesAction(id);
      setCities(result.regions);
      setLoadError(result.error ?? "");
    });
  };

  const chooseCity = (id: number) => {
    setCityId(id);
    setDistrictId(0);
    setDistricts([]);
    startTransition(async () => {
      const result = await getDistrictsAction(id);
      setDistricts(result.regions);
      setLoadError(result.error ?? "");
    });
  };

  // Validasi: string kosong berarti isiannya sudah benar
  const errors = {
    name: name.trim() ? "" : "Nama wajib diisi.",
    phone: phone.replace(/\D/g, "").length >= 9 ? "" : "Isi nomor HP yang aktif, ya.",
    street: street.trim() ? "" : "Alamat wajib diisi.",
    city: cityId ? "" : "Pilih kota tujuan dulu, ya.",
    province: provinceId ? "" : "Provinsi wajib dipilih.",
    postalCode: /^\d{5}$/.test(postalCode.trim()) ? "" : "Kode pos harus 5 angka.",
    district: districtId ? "" : "Pilih kecamatan untuk menghitung ongkir.",
  };
  const show = (message: string) => (submitted ? message : "");

  const submit = () => {
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;

    const nameOf = (list: Region[], id: number) => list.find((item) => item.id === id)?.name ?? "";
    const area = [
      nameOf(districts, districtId),
      nameOf(cities, cityId),
      nameOf(provinces.regions, provinceId),
    ].join(", ");

    onNext({ name, phone, districtId, postalCode, fullAddress: `${street}, ${area} ${postalCode}` });
  };

  return (
    <>
      <h2>Alamat Pengiriman</h2>
      <p>Ongkir dihitung otomatis oleh RajaOngkir berdasarkan berat kemasan kayu.</p>

      <div className="form-grid address-grid">
        <label>
          Nama Lengkap
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="[Nama Lengkap]" />
          {show(errors.name) && <small>{errors.name}</small>}
        </label>
        <label>
          Nomor HP
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="[+62 ...]" />
          {show(errors.phone) && <small>{errors.phone}</small>}
        </label>
        <label className="wide">
          Alamat Lengkap
          <input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="[Tulis alamat lengkapmu]" />
          {show(errors.street) && <small>{errors.street}</small>}
        </label>

        <div className="field">
          Kota
          <CustomSelect
            label="Kota"
            options={cities}
            value={cityId}
            placeholder="Pilih kota"
            emptyText={loading ? "Memuat..." : "Pilih provinsi dahulu"}
            error={show(errors.city)}
            onChange={chooseCity}
          />
        </div>
        <div className="field">
          Provinsi
          <CustomSelect
            label="Provinsi"
            options={provinces.regions}
            value={provinceId}
            placeholder="Pilih provinsi"
            emptyText="Daftar provinsi belum tersedia"
            error={show(errors.province)}
            onChange={chooseProvince}
          />
        </div>

        <label>
          Kode Pos
          <input inputMode="numeric" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="[Kode Pos]" />
          {show(errors.postalCode) && <small>{errors.postalCode}</small>}
        </label>

        <div className="field wide">
          Kecamatan
          <CustomSelect
            label="Kecamatan"
            options={districts}
            value={districtId}
            placeholder="Pilih kecamatan"
            emptyText={loading ? "Memuat..." : "Pilih kota dahulu"}
            error={show(errors.district)}
            onChange={setDistrictId}
          />
        </div>
      </div>

      {loadError && (
        <p className="form-warning" role="alert">
          {loadError}
        </p>
      )}

      <Button onClick={submit} icon="arrow">
        Lanjut ke Pengiriman
      </Button>
    </>
  );
}
