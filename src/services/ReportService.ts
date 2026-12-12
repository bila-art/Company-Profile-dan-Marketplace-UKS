import { fetchPaidOrdersForRecap } from "@/gateways/SupabaseGateway";
import type { RecapArtist, RecapOrder, RecapRow, SalesRecap } from "@/lib/types/adminOrder";
import { isValidDayKey, wibDayKey } from "@/lib/utils/wibDate";
import { getAdminUser } from "./AuthService";
import { parseDescription } from "./CatalogService";

// =========================================================
// ReportService: Rekap Dana Usaha (REQ-SRS-019, BR-04).
// Hanya menjumlahkan penjualan yang sudah lunas. Pembagian dana 30/40/30
// dilakukan manual oleh Bendahara, jadi di sini hanya ada ESTIMASI untuk tampilan:
// tidak ada tabel atau kolom bagi hasil di database.
// =========================================================

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const ONE_DAY = 24 * 60 * 60 * 1000;

// Grafik: rentang pendek (<= 62 hari) per hari, rentang panjang per bulan.
// sums = total penjualan per hari ("2026-12-16" -> nominal)
function buildChart(sums: Map<string, number>, from: string, to: string): SalesRecap["chart"] {
  const today = wibDayKey(new Date());
  const days = [...sums.keys()].sort();
  const start = from || days[0] || today;
  const end = to || today;

  const first = Date.parse(`${start}T00:00:00Z`);
  const last = Date.parse(`${end}T00:00:00Z`);
  const points: { label: string; value: number }[] = [];

  if (last >= first && (last - first) / ONE_DAY <= 62) {
    for (let t = first; t <= last; t += ONE_DAY) {
      const date = new Date(t);
      const key = date.toISOString().slice(0, 10);
      points.push({ label: `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`, value: sums.get(key) ?? 0 });
    }
  } else {
    // Per bulan, paling banyak 24 bulan terakhir sebelum tanggal akhir
    const endDate = new Date(Math.max(last, first));
    const startDate = new Date(first);
    let month = Math.max(
      startDate.getUTCFullYear() * 12 + startDate.getUTCMonth(),
      endDate.getUTCFullYear() * 12 + endDate.getUTCMonth() - 23
    );
    for (; month <= endDate.getUTCFullYear() * 12 + endDate.getUTCMonth(); month++) {
      const prefix = `${Math.floor(month / 12)}-${String((month % 12) + 1).padStart(2, "0")}`;
      let value = 0;
      for (const [key, amount] of sums) if (key.startsWith(prefix)) value += amount;
      points.push({ label: `${MONTHS[month % 12]} ${String(Math.floor(month / 12)).slice(2)}`, value });
    }
  }
  if (points.length === 1) points.push(points[0]); // grafik butuh minimal 2 titik
  return [{ key: "periode", label: "Periode Terpilih", points }];
}

// start / end berbentuk "2026-12-16" (boleh kosong = tanpa batas)
export async function getSalesRecap(start?: string, end?: string): Promise<SalesRecap | null> {
  if (!(await getAdminUser())) return null;

  // Tanggal yang formatnya salah diabaikan, bukan menyebabkan error
  const from = start && isValidDayKey(start) ? start : "";
  const to = end && isValidDayKey(end) ? end : "";

  const orders = await fetchPaidOrdersForRecap();

  const rows: RecapRow[] = [];
  const recapOrders: RecapOrder[] = [];
  const perArtist = new Map<string, { count: number; sales: number }>();
  const perDay = new Map<string, number>();
  let itemsTotal = 0;
  let incomeTotal = 0;

  for (const order of orders) {
    // Tanggal transaksi = saat dibayar (paid_at); bila kosong pakai tanggal pesanan dibuat
    const paidDate = order.payments[0]?.paid_at ?? order.created_at;
    const day = wibDayKey(paidDate);

    // Filter rentang tanggal (perbandingan teks "YYYY-MM-DD" sudah berurutan benar)
    if (from && day < from) continue;
    if (to && day > to) continue;

    itemsTotal += order.subtotal; // nilai karya saja, tanpa ongkir
    incomeTotal += order.total_amount; // dana masuk, termasuk ongkir
    perDay.set(day, (perDay.get(day) ?? 0) + order.subtotal);
    recapOrders.push({
      code: order.order_code,
      recipient: order.recipient_name,
      status: order.status,
      total: order.total_amount,
      date: paidDate,
    });

    for (const item of order.order_items) {
      rows.push({ date: paidDate, orderCode: order.order_code, title: item.artworks?.title ?? "Karya tidak ditemukan", price: item.price });

      // Nama seniman dibaca dari baris "Pembuat:" di kolom description
      const artist =
        parseDescription(item.artworks?.description ?? "").find((detail) => detail.label === "Pembuat")?.value ??
        "Anggota UKS";
      const entry = perArtist.get(artist) ?? { count: 0, sales: 0 };
      perArtist.set(artist, { count: entry.count + 1, sales: entry.sales + item.price });
    }
  }

  // Tabel diurutkan dari transaksi terbaru
  const newestFirst = (a: { date: string }, b: { date: string }) => new Date(b.date).getTime() - new Date(a.date).getTime();
  rows.sort(newestFirst);
  recapOrders.sort(newestFirst);

  // Per seniman: hak 30% dari nilai penjualannya (hanya hitungan tampilan)
  const artists: RecapArtist[] = [...perArtist.entries()]
    .map(([name, value]) => ({ name, count: value.count, sales: value.sales, share: Math.round(value.sales * 0.3) }))
    .sort((a, b) => b.sales - a.sales);

  // Estimasi pembagian dari nilai karya terjual (ongkir diteruskan ke kurir, bukan dana usaha).
  // Bagian seniman = sisa, supaya jumlah ketiganya selalu pas dengan totalnya.
  const equipment = Math.round(itemsTotal * 0.3);
  const cash = Math.round(itemsTotal * 0.4);
  const artist = itemsTotal - equipment - cash;

  return {
    orderCount: recapOrders.length,
    itemsTotal,
    shippingTotal: incomeTotal - itemsTotal,
    incomeTotal,
    rows,
    orders: recapOrders,
    artists,
    chart: buildChart(perDay, from, to),
    estimate: { equipment, cash, artist },
  };
}
