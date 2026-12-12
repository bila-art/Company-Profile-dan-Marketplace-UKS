"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { MONTHS_LONG, isoToDisplay, makeIso, todayIso } from "@/lib/utils/dateInput";
import AdminSelect from "./AdminSelect";

type AdminDatePickerProps = {
  label: string;
  value: string; // "2025-11-28" atau "" bila belum dipilih
  onChange: (iso: string) => void;
  error?: boolean;
  maxToday?: boolean; // true = tanggal setelah hari ini tidak bisa dipilih
};

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

// Pemilih tanggal bergaya Figma (kalender kecil), memakai kelas .custom-date-* yang sudah ada
export default function AdminDatePicker({ label, value, onChange, error, maxToday = true }: AdminDatePickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const today = todayIso();
  const [open, setOpen] = useState(false);
  // Bulan yang sedang ditampilkan di kalender
  const start = value || today;
  const [view, setView] = useState({ year: Number(start.slice(0, 4)), month: Number(start.slice(5, 7)) - 1 });

  // Klik di luar -> tutup
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // 42 kotak tanggal (6 minggu), minggu pertama dimulai hari Senin
  const firstWeekday = (new Date(view.year, view.month, 1).getDay() + 6) % 7; // Senin = 0
  const cells = Array.from({ length: 42 }, (_, i) => {
    const date = new Date(view.year, view.month, i - firstWeekday + 1);
    return { iso: makeIso(date.getFullYear(), date.getMonth(), date.getDate()), day: date.getDate(), other: date.getMonth() !== view.month };
  });

  function shiftMonth(step: number) {
    const date = new Date(view.year, view.month + step, 1);
    setView({ year: date.getFullYear(), month: date.getMonth() });
  }

  function pick(iso: string) {
    onChange(iso);
    setOpen(false);
  }

  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 60 }, (_, i) => thisYear - i);

  return (
    <div className={`custom-date-picker ${open ? "is-open" : ""} ${error ? "has-error" : ""}`} ref={root} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="custom-date-trigger">
        <button type="button" className="custom-date-trigger-main" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name="calendar" size={17} />
          <span className={value ? "" : "placeholder"}>{value ? isoToDisplay(value) : "Pilih tanggal"}</span>
        </button>
        {value && (
          <button type="button" className="custom-date-clear" aria-label="Hapus tanggal" onClick={() => onChange("")}>
            <Icon name="close" size={14} />
          </button>
        )}
      </div>

      {open && (
        <div className="custom-date-popover" role="dialog" aria-label={`Pilih ${label}`}>
          <div className="custom-date-quick-picks">
            <button type="button" onClick={() => pick(today)}>
              Hari ini
            </button>
          </div>

          <div className="custom-date-header">
            <button type="button" aria-label="Bulan sebelumnya" onClick={() => shiftMonth(-1)}>
              <Icon name="left" size={16} />
            </button>
            <div>
              <AdminSelect
                label="Bulan"
                value={String(view.month)}
                onChange={(month) => setView({ ...view, month: Number(month) })}
                options={MONTHS_LONG.map((name, index) => ({ value: String(index), label: name }))}
              />
              <AdminSelect
                label="Tahun"
                value={String(view.year)}
                onChange={(year) => setView({ ...view, year: Number(year) })}
                options={years.map((year) => ({ value: String(year), label: String(year) }))}
              />
            </div>
            <button type="button" aria-label="Bulan berikutnya" onClick={() => shiftMonth(1)}>
              <Icon name="right" size={16} />
            </button>
          </div>

          <div className="custom-date-weekdays">
            {WEEKDAYS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <div className="custom-date-grid">
            {cells.map((cell) => (
              <button
                key={cell.iso}
                type="button"
                disabled={maxToday && cell.iso > today}
                className={`${cell.other ? "other-month" : ""} ${cell.iso === today ? "today" : ""} ${cell.iso === value ? "selected" : ""}`}
                onClick={() => pick(cell.iso)}
              >
                <span>{cell.day}</span>
              </button>
            ))}
          </div>

          <div className="custom-date-footer">
            <button type="button" onClick={() => pick("")}>
              Hapus
            </button>
            <button type="button" onClick={() => setOpen(false)}>
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
