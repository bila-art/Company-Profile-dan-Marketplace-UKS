"use client";

import type { ShippingOption } from "@/lib/types/shipping";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import type { ShippingResult } from "@/services/ShippingService";

type ShippingPickerProps = {
  result: ShippingResult | null; // null = masih menunggu jawaban RajaOngkir
  selected: ShippingOption | null;
  onSelect: (option: ShippingOption) => void;
};

// Daftar layanan kirim beserta ongkirnya
export default function ShippingPicker({ result, selected, onSelect }: ShippingPickerProps) {
  if (!result) return <p role="status">Menghitung ongkir...</p>;
  if (result.error) {
    return (
      <p className="form-warning" role="alert">
        {result.error}
      </p>
    );
  }

  return (
    <div className="payment-list shipping-options">
      {result.options.map((option) => (
        <button
          type="button"
          key={`${option.code}-${option.service}`}
          className={selected === option ? "active" : ""}
          aria-pressed={selected === option}
          onClick={() => onSelect(option)}
        >
          <span className="radio" />
          <strong>
            {option.code.toUpperCase()} {option.service}
            {option.etd && <small> · estimasi {option.etd.replace(/days?/i, "hari")}</small>}
          </strong>
          <b>{formatRupiah(option.cost)}</b>
        </button>
      ))}
    </div>
  );
}
