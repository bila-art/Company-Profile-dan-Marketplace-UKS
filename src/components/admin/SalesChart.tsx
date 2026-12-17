"use client";

import { useState } from "react";
import type { SalesSeries } from "@/lib/types/artwork";
import { formatRupiah } from "@/lib/utils/formatRupiah";

// Batas atas sumbu Y dibulatkan ke angka "cantik" supaya label rapi (Rp 2jt, Rp 4jt, ...)
function niceStep(max: number): number {
  const steps = [250_000, 500_000, 1_000_000, 2_000_000, 2_500_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000];
  return steps.find((step) => step * 4 >= max) ?? Math.ceil(max / 4 / 10_000_000) * 10_000_000;
}

function formatAxis(value: number): string {
  if (value === 0) return "Rp 0";
  if (value >= 1_000_000) return `Rp ${String(value / 1_000_000).replace(".", ",")}jt`;
  return `Rp ${value / 1_000}rb`;
}

const WIDTH = 600;
const HEIGHT = 220;
const TOP = 12; // ruang kosong di atas garis tertinggi

// Grafik garis penjualan dengan tab 7 Hari / 30 Hari / 12 Bulan
export default function SalesChart({ series }: { series: SalesSeries[] }) {
  const [activeKey, setActiveKey] = useState(series[1]?.key ?? series[0].key);
  const active = series.find((item) => item.key === activeKey) ?? series[0];
  // Indeks titik yang sedang disorot kursor (null = kursor di luar grafik)
  const [hovered, setHovered] = useState<number | null>(null);

  const max = Math.max(...active.points.map((p) => p.value), 0);
  const step = niceStep(max || 1_000_000);
  const top = step * 4;

  // Titik koordinat tiap data
  const coords = active.points.map((point, i) => ({
    x: (i / Math.max(active.points.length - 1, 1)) * WIDTH,
    y: HEIGHT - (point.value / top) * (HEIGHT - TOP),
  }));

  // Garis mulus: tiap ruas dihubungkan kurva dengan garis singgung mendatar (tidak melenceng di bawah nol)
  let line = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 1; i < coords.length; i++) {
    const mid = (coords[i - 1].x + coords[i].x) / 2;
    line += ` C ${mid} ${coords[i - 1].y}, ${mid} ${coords[i].y}, ${coords[i].x} ${coords[i].y}`;
  }
  const area = `${line} L ${WIDTH} ${HEIGHT} L 0 ${HEIGHT} Z`;
  const last = coords[coords.length - 1];

  // Label tanggal: paling banyak 7 buah, rata di sepanjang sumbu
  const labelCount = Math.min(active.points.length, 7);
  const labelIndexes = Array.from({ length: labelCount }, (_, i) =>
    Math.round((i * (active.points.length - 1)) / Math.max(labelCount - 1, 1))
  );

  // Kursor bergerak di atas grafik: cari titik data yang x-nya paling dekat
  function handleMove(event: React.MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientX - box.left) / box.width;
    const index = Math.round(fraction * (active.points.length - 1));
    setHovered(Math.min(Math.max(index, 0), active.points.length - 1));
  }

  const hoverPoint = hovered === null ? null : active.points[hovered];
  const hoverCoord = hovered === null ? null : coords[hovered];

  const yLabels = [4, 3, 2, 1, 0].map((n) => formatAxis(step * n));

  return (
    <section className="ac-panel ac-sales-chart">
      <div className="ac-panel-head">
        <div>
          <h3>Ringkasan Penjualan</h3>
          <p>Perkembangan penjualan karya UKS.</p>
        </div>
        <div className="ac-segment" role="tablist" aria-label="Rentang waktu">
          {series.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={item.key === active.key}
              className={item.key === active.key ? "active" : ""}
              onClick={() => {
                setActiveKey(item.key);
                setHovered(null);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="ac-chart-area">
        <div className="ac-chart-labels" aria-hidden="true">
          {yLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" role="img" aria-label={`Grafik penjualan ${active.label}`}>
          <defs>
            <linearGradient id="cms-sales-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5bb8e8" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#5bb8e8" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((n) => {
            const y = HEIGHT - (n / 4) * (HEIGHT - TOP);
            return <line key={n} x1="0" x2={WIDTH} y1={y} y2={y} stroke="#e7edf2" strokeWidth="1" vectorEffect="non-scaling-stroke" />;
          })}
          <path d={area} fill="url(#cms-sales-fill)" />
          <path d={line} fill="none" stroke="#168fc9" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* Titik terakhir dibuat dari div supaya tetap bulat (SVG di atas diregangkan) */}
        <span
          className="cms-chart-dot"
          style={{
            left: `calc(38px + (100% - 38px) * ${last.x / WIDTH})`,
            top: `calc((100% - 22px) * ${last.y / HEIGHT})`,
          }}
        />
        {/* Lapisan transparan di atas area grafik: menangkap gerakan kursor lalu menampilkan popup pendapatan */}
        <div className="cms-chart-hover" onMouseMove={handleMove} onMouseLeave={() => setHovered(null)}>
          {hoverPoint && hoverCoord && (
            <>
              <span className="cms-chart-guide" style={{ left: `${(hoverCoord.x / WIDTH) * 100}%` }} />
              <span
                className="cms-chart-hover-dot"
                style={{ left: `${(hoverCoord.x / WIDTH) * 100}%`, top: `${(hoverCoord.y / HEIGHT) * 100}%` }}
              />
              <div
                className={`cms-chart-tooltip ${hoverCoord.x / WIDTH < 0.15 ? "to-right" : hoverCoord.x / WIDTH > 0.85 ? "to-left" : ""}`}
                style={{ left: `${(hoverCoord.x / WIDTH) * 100}%`, top: `${(hoverCoord.y / HEIGHT) * 100}%` }}
                role="status"
              >
                <small>{hoverPoint.label}</small>
                <strong>{formatRupiah(hoverPoint.value)}</strong>
              </div>
            </>
          )}
        </div>
        <div className="cms-chart-days" aria-hidden="true">
          {labelIndexes.map((index) => (
            <span key={index}>{active.points[index].label}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
