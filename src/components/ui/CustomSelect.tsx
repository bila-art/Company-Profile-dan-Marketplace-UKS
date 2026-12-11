"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

type CustomSelectProps = {
  label: string;
  options: { id: number; name: string }[];
  value: number; // id yang dipilih, 0 = belum memilih
  placeholder: string;
  emptyText: string; // tampil di dalam dropdown bila belum ada pilihan
  error?: string;
  onChange: (id: number) => void;
};

// Dropdown dengan kotak pencarian (adaptasi dari desain Figma)
export default function CustomSelect({
  label,
  options,
  value,
  placeholder,
  emptyText,
  error,
  onChange,
}: CustomSelectProps) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = options.find((option) => option.id === value);
  const filtered = options.filter((option) =>
    option.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  // Klik di luar dropdown -> tutup
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div
      className={`custom-select ${open ? "is-open" : ""} ${error ? "has-error" : ""}`}
      ref={root}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <button
        type="button"
        className="custom-select-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className={selected ? "" : "placeholder"}>{selected?.name ?? placeholder}</span>
        <span className="custom-select-chevron">
          <Icon name="down" size={18} />
        </span>
      </button>

      {open && (
        <div className="custom-select-menu" role="listbox">
          {options.length > 0 && (
            <div className="custom-select-search">
              <Icon name="search" size={16} />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari..."
                aria-label={`Cari ${label}`}
              />
            </div>
          )}
          <div className="custom-select-options">
            {filtered.map((option) => (
              <button
                type="button"
                role="option"
                aria-selected={option.id === value}
                className={`custom-select-option ${option.id === value ? "selected" : ""}`}
                key={option.id}
                onClick={() => {
                  onChange(option.id);
                  close();
                }}
              >
                <span>{option.name}</span>
                {option.id === value && <Icon name="check" size={17} />}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="custom-select-empty">{options.length === 0 ? emptyText : "Tidak ada hasil."}</p>
            )}
          </div>
        </div>
      )}

      {error && <small className="custom-select-error">{error}</small>}
    </div>
  );
}
