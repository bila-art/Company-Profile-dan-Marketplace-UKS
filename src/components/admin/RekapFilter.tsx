"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { makeIso, todayIso } from "@/lib/utils/dateInput";
import AdminDatePicker from "./AdminDatePicker";
import AdminSelect from "./AdminSelect";

// Pilihan periode cepat. days = berapa hari ke belakang (null = tanpa batas / isi tanggal sendiri)
const PERIODS = [
  { value: "all", label: "Semua Periode", days: null },
  { value: "7", label: "7 Hari Terakhir", days: 7 },
  { value: "30", label: "30 Hari Terakhir", days: 30 },
  { value: "90", label: "90 Hari Terakhir", days: 90 },
  { value: "custom", label: "Pilih Tanggal Sendiri", days: null },
];

// Tanggal "N hari lalu" dalam bentuk 2026-12-16
function daysAgoIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - (days - 1));
  return makeIso(date.getFullYear(), date.getMonth(), date.getDate());
}

// Filter rekap: periode cepat atau tanggal sendiri. "Terapkan" memindahkan pilihan ke alamat
// halaman (?mulai=...&sampai=...), lalu server menghitung ulang rekapnya.
export default function RekapFilter({ start, end }: { start: string; end: string }) {
  const router = useRouter();
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState(end);
  const [period, setPeriod] = useState(start || end ? "custom" : "all");

  const invalidRange = Boolean(from && to && from > to);

  // Memilih periode cepat mengisi tanggal otomatis
  function choosePeriod(value: string) {
    setPeriod(value);
    const days = PERIODS.find((item) => item.value === value)?.days;
    if (days) {
      setFrom(daysAgoIso(days));
      setTo(todayIso());
    } else if (value === "all") {
      setFrom("");
      setTo("");
    }
  }

  // Mengubah tanggal manual otomatis menjadi "tanggal sendiri"
  function chooseDate(setter: (iso: string) => void, iso: string) {
    setter(iso);
    setPeriod("custom");
  }

  function apply() {
    if (invalidRange) return;
    const params = new URLSearchParams();
    if (from) params.set("mulai", from);
    if (to) params.set("sampai", to);
    const query = params.toString();
    router.push(query ? `/admin/rekap?${query}` : "/admin/rekap");
  }

  return (
    <div className="cms-sticky-bar cms-rekap-sticky">
    <section className="ac-panel cms-rekap-filter">
      <div className="ac-field">
        <span>Periode</span>
        <AdminSelect
          label="Periode"
          value={period}
          onChange={choosePeriod}
          options={PERIODS.map(({ value, label }) => ({ value, label }))}
        />
      </div>
      <div className="ac-field">
        <span>Dari</span>
        <AdminDatePicker label="Tanggal mulai" value={from} onChange={(iso) => chooseDate(setFrom, iso)} error={invalidRange} />
      </div>
      <div className="ac-field">
        <span>Sampai</span>
        <AdminDatePicker label="Tanggal akhir" value={to} onChange={(iso) => chooseDate(setTo, iso)} error={invalidRange} />
      </div>
      <button type="button" className="ac-button primary cms-apply" onClick={apply} disabled={invalidRange}>
        Terapkan
      </button>
      {invalidRange && <p className="cms-archive-error">Tanggal mulai tidak boleh setelah tanggal akhir.</p>}
    </section>
    </div>
  );
}
