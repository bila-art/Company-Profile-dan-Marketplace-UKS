"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

type AdminSelectProps = {
  label: string; // nama dropdown untuk pembaca layar
  options: { value: string; label: string }[];
  value: string;
  placeholder?: string; // tampil bila belum ada pilihan yang cocok
  onChange: (value: string) => void;
  error?: boolean; // true = border merah
};

// Dropdown bergaya desain Figma (pengganti <select> bawaan browser).
// Memakai kelas CSS .custom-select yang sudah ada dari Figma.
export default function AdminSelect({ label, options, value, placeholder = "Pilih", onChange, error }: AdminSelectProps) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  // Klik di luar dropdown -> tutup
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className={`custom-select cms-select ${open ? "is-open" : ""} ${error ? "has-error" : ""}`} ref={root} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button
        type="button"
        className="custom-select-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={selected ? "" : "placeholder"}>{selected?.label ?? placeholder}</span>
        <span className="custom-select-chevron">
          <Icon name="down" size={18} />
        </span>
      </button>

      {open && (
        <div className="custom-select-menu" role="listbox" aria-label={label}>
          <div className="custom-select-options">
            {options.map((option) => (
              <button
                type="button"
                role="option"
                key={option.value}
                aria-selected={option.value === value}
                className={`custom-select-option ${option.value === value ? "selected" : ""}`}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                <span>{option.label}</span>
                {option.value === value && <Icon name="check" size={17} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
