import {
  createUploadTicket,
  deleteArtworkImageRows,
  deleteArtworkRows,
  fetchAdminArtworks,
  fetchArtworkById,
  fetchArtworkImageRows,
  fetchArtworkStatuses,
  fetchHeldArtworkIds,
  fetchAdminOrders,
  fetchOrderedArtworkIds,
  fetchPaidArtworkIds,
  getPublicImageUrl,
  insertArtwork,
  insertArtworkImages,
  removeStorageFiles,
  updateArtwork,
  updateArtworkImage,
} from "@/gateways/SupabaseGateway";
import { PAYMENT_WINDOW_HOURS } from "@/gateways/MidtransGateway";
import { CATEGORIES } from "@/lib/types/artwork";
import { IMAGE_TYPES, MAX_IMAGES, MAX_IMAGE_BYTES } from "@/lib/utils/artworkImages";
import type {
  AdminActionResult,
  DashboardOrder,
  SalesSeries,
  AdminArtwork,
  AdminArtworkEdit,
  ArtworkFormValues,
  DashboardSummary,
  SaveArtworkInput,
  UploadTicket,
} from "@/lib/types/artwork";
import { getAdminUser } from "./AuthService";
import { parseDescription, toArtwork } from "./CatalogService";

// =========================================================
// AdminArtworkService: aturan kelola karya oleh Admin Utama.
// Setiap fungsi yang mengubah data memeriksa role ADMIN lebih dulu,
// jadi pembeli yang memanggil Server Action-nya tetap ditolak.
// Data di sini TIDAK di-cache: Admin harus selalu melihat data terbaru.
// =========================================================

const DENIED = "Akses ditolak. Hanya Admin Utama yang boleh melakukan ini.";

// ---------------------------------------------------------
// Membaca data
// ---------------------------------------------------------

// Daftar karya untuk tabel Admin, beserta penanda sudah pernah dipesan atau belum
export async function getAdminArtworks(): Promise<AdminArtwork[]> {
  if (!(await getAdminUser())) return [];

  const rows = await fetchAdminArtworks();
  const orderedIds = await fetchOrderedArtworkIds(rows.map((row) => row.id));
  return rows.map((row) => ({ ...toArtwork(row), hasOrders: orderedIds.includes(row.id) }));
}

// Satu karya lengkap untuk form ubah. null bila tidak ditemukan
export async function getArtworkForEdit(id: string): Promise<AdminArtworkEdit | null> {
  if (!(await getAdminUser())) return null;

  const row = await fetchArtworkById(id);
  if (!row) return null;

  // Pecah kolom description kembali menjadi isian form
  const details = parseDescription(row.description ?? "");
  const get = (label: string) => details.find((item) => item.label === label)?.value ?? "";

  const images = await fetchArtworkImageRows(id);
  const ordered = await fetchOrderedArtworkIds([id]);

  return {
    id: row.id,
    values: {
      title: row.title,
      category: row.category,
      price: String(Math.round(Number(row.price))),
      weightGram: String(row.weight_gram),
      status: row.status,
      artist: get("Pembuat"),
      theme: get("Tema"),
      year: get("Tahun"),
      technique: get("Teknik"),
      size: get("Ukuran"),
      meaning: get("Makna"),
      note: get("Deskripsi"),
    },
    // Foto utama diurutkan paling depan
    images: images
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
      .map((image) => ({ id: image.id, url: image.image_url, isPrimary: image.is_primary })),
    hasOrders: ordered.length > 0,
  };
}

// ---------- Dashboard ----------

const PAID_STATUSES = ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// Waktu Indonesia Barat (UTC+7): geser 7 jam, lalu baca bagian UTC-nya
function toWib(date: string | Date): Date {
  return new Date(new Date(date).getTime() + 7 * 60 * 60 * 1000);
}
const dayKey = (d: Date) => d.toISOString().slice(0, 10); // 2026-12-16
const monthKey = (d: Date) => d.toISOString().slice(0, 7); // 2026-12

// Grafik penjualan: total dana masuk per hari (7 / 30 hari) dan per bulan (12 bulan)
function buildSales(paid: { date: Date; total: number }[]): SalesSeries[] {
  const today = toWib(new Date());

  const daily = (days: number, label: string, key: string): SalesSeries => {
    const sums = new Map<string, number>();
    for (const order of paid) sums.set(dayKey(order.date), (sums.get(dayKey(order.date)) ?? 0) + order.total);

    const points = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      points.push({ label: `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`, value: sums.get(dayKey(day)) ?? 0 });
    }
    return { key, label, points };
  };

  const sums = new Map<string, number>();
  for (const order of paid) sums.set(monthKey(order.date), (sums.get(monthKey(order.date)) ?? 0) + order.total);
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const month = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1));
    months.push({ label: MONTHS[month.getUTCMonth()], value: sums.get(monthKey(month)) ?? 0 });
  }

  return [daily(7, "7 Hari", "7d"), daily(30, "30 Hari", "30d"), { key: "12m", label: "12 Bulan", points: months }];
}

// Angka ringkasan untuk dashboard
export async function getDashboardSummary(): Promise<DashboardSummary | null> {
  if (!(await getAdminUser())) return null;

  const statuses = await fetchArtworkStatuses();
  const orders = await fetchAdminOrders();

  // Tanggal pesanan dihitung "terjual" saat dibayar (paid_at); bila kosong pakai tanggal dibuat
  const paid = orders
    .filter((order) => PAID_STATUSES.includes(order.status))
    .map((order) => ({ date: toWib(order.payments[0]?.paid_at ?? order.created_at), total: order.total_amount }));

  const now = toWib(new Date());
  const thisMonth = monthKey(now);
  const lastMonth = monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)));
  const sumMonth = (key: string) => paid.filter((o) => monthKey(o.date) === key).reduce((t, o) => t + o.total, 0);

  const revenueThisMonth = sumMonth(thisMonth);
  const revenueLastMonth = sumMonth(lastMonth);

  const toItem = (order: (typeof orders)[number]): DashboardOrder => ({
    code: order.order_code,
    status: order.status,
    recipient: order.recipient_name,
    total: order.total_amount,
    itemCount: order.order_items.length,
    createdAt: order.created_at,
  });
  const counted = orders.filter((order) => order.status !== "CANCELLED");

  return {
    totalRevenue: paid.reduce((total, order) => total + order.total, 0),
    revenueThisMonth,
    revenueGrowth: revenueLastMonth > 0 ? ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100 : null,
    totalOrders: counted.length,
    ordersThisMonth: counted.filter((order) => monthKey(toWib(order.created_at)) === thisMonth).length,
    totalArtworks: statuses.length,
    availableArtworks: statuses.filter((status) => status === "AVAILABLE").length,
    paidOrders: orders.filter((order) => order.status === "PAID").length,
    awaitingProcess: orders.filter((order) => ["PAID", "PROCESSING"].includes(order.status)).slice(0, 5).map(toItem),
    recentOrders: orders.slice(0, 5).map(toItem),
    sales: buildSales(paid),
  };
}

// ---------------------------------------------------------
// Validasi & penyusunan data
// ---------------------------------------------------------

// Gabungkan isian terstruktur menjadi satu teks berlabel untuk kolom description.
// Satu label per baris, contoh: "Tahun: 2026". Format yang sama dibaca CatalogService.
function buildDescription(v: ArtworkFormValues): string {
  const lines: [string, string][] = [
    ["Pembuat", v.artist],
    ["Tema", v.theme],
    ["Tahun", v.year],
    ["Teknik", v.technique],
    ["Ukuran", v.size],
    ["Makna", v.meaning],
    ["Deskripsi", v.note],
  ];
  return lines
    .map(([label, value]) => [label, value.replace(/\s*\n\s*/g, " ").trim()])
    .filter(([, value]) => value) // isian kosong tidak ditulis
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

// Mengembalikan pesan error pertama yang ditemukan, atau null bila semua isian benar
function validateValues(v: ArtworkFormValues): string | null {
  if (!v.title.trim()) return "Judul karya wajib diisi.";
  if (v.title.trim().length > 120) return "Judul maksimal 120 karakter.";
  if (!CATEGORIES.includes(v.category)) return "Pilih kategori karya.";

  const price = Number(v.price);
  if (!Number.isInteger(price) || price <= 0) return "Harga harus berupa angka rupiah lebih dari 0.";
  if (price >= 1_000_000_000) return "Harga terlalu besar.";

  const weight = Number(v.weightGram);
  if (!Number.isInteger(weight) || weight <= 0) return "Berat packing harus berupa angka gram lebih dari 0.";
  if (weight > 100_000) return "Berat packing maksimal 100.000 gram.";

  if (!["AVAILABLE", "SOLD"].includes(v.status)) return "Status karya tidak valid.";

  // Data wajib dari hasil wawancara
  if (!v.artist.trim()) return "Nama pembuat karya wajib diisi.";
  if (!v.theme.trim()) return "Tema karya wajib diisi.";
  if (!v.year.trim()) return "Tahun pembuatan wajib diisi.";
  if (!v.size.trim()) return "Ukuran karya wajib diisi.";
  if (!v.meaning.trim()) return "Makna karya wajib diisi.";
  return null;
}

// ---------------------------------------------------------
// Unggah foto
// ---------------------------------------------------------

// Langkah 1: browser menyebutkan file yang mau diunggah, server memeriksa lalu
// memberi satu tiket unggah per file. Langkah 2 (kirim file ke Storage) dilakukan browser.
export async function prepareUploads(
  files: { type: string; size: number }[]
): Promise<{ error: string | null; tickets: UploadTicket[] }> {
  if (!(await getAdminUser())) return { error: DENIED, tickets: [] };

  const tickets: UploadTicket[] = [];
  for (const file of files) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return { error: "Foto harus berformat JPEG, PNG, atau WebP.", tickets: [] };
    if (file.size > MAX_IMAGE_BYTES) return { error: "Ukuran satu foto maksimal 5 MB.", tickets: [] };

    // Nama file diacak supaya tidak bentrok dan tidak bisa ditebak
    const ticket = await createUploadTicket(`artworks/${crypto.randomUUID()}.${ext}`);
    if (!ticket) return { error: "Gagal menyiapkan unggah foto. Coba lagi, ya.", tickets: [] };
    tickets.push(ticket);
  }
  return { error: null, tickets };
}

// ---------------------------------------------------------
// Simpan (tambah / ubah) karya
// ---------------------------------------------------------
export async function saveArtwork(input: SaveArtworkInput): Promise<AdminActionResult> {
  if (!(await getAdminUser())) return { error: DENIED };

  // 1) Validasi isian dan foto
  const valueError = validateValues(input.values);
  if (valueError) return { error: valueError };

  const { images, primaryIndex } = input;
  if (images.length === 0) return { error: "Unggah minimal 1 foto karya." };
  if (images.length > MAX_IMAGES) return { error: `Foto maksimal ${MAX_IMAGES} per karya.` };
  if (!Number.isInteger(primaryIndex) || primaryIndex < 0 || primaryIndex >= images.length) {
    return { error: "Pilih satu foto utama." };
  }
  // Foto baru hanya boleh berasal dari tiket unggah kita (folder artworks/, nama acak)
  const pathPattern = /^artworks\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
  if (images.some((image) => !image.id && !pathPattern.test(image.path ?? ""))) {
    return { error: "Ada foto yang belum selesai diunggah." };
  }

  const v = input.values;
  const fields = {
    title: v.title.trim(),
    description: buildDescription(v),
    category: v.category,
    price: Number(v.price),
    weight_gram: Number(v.weightGram),
    status: v.status,
  };

  // 2) Aturan status
  const since = new Date(Date.now() - PAYMENT_WINDOW_HOURS * 60 * 60 * 1000).toISOString();
  const current = input.id ? await fetchArtworkById(input.id) : null;
  if (input.id && !current) return { error: "Karya tidak ditemukan." };

  if (input.id && current && current.status !== v.status) {
    if (v.status === "SOLD" && (await fetchHeldArtworkIds([input.id], since)).length > 0) {
      return { error: "Karya ini sedang ditahan pesanan yang menunggu pembayaran, jadi belum bisa ditandai terjual." };
    }
    if (v.status === "AVAILABLE" && (await fetchPaidArtworkIds([input.id])).length > 0) {
      return { error: "Karya ini sudah terjual lewat pesanan yang lunas, jadi tidak bisa dibuka lagi." };
    }
  }

  // 3) Simpan data karya
  const artworkId = input.id ?? crypto.randomUUID();
  if (input.id) {
    if (!(await updateArtwork(artworkId, fields))) return { error: "Gagal menyimpan perubahan. Coba lagi, ya." };
  } else if (!(await insertArtwork(artworkId, fields))) {
    return { error: "Gagal menyimpan karya. Coba lagi, ya." };
  }

  // 4) Simpan foto. Foto lama diatur ulang urutannya, foto baru ditambahkan,
  //    foto yang dibuang dihapus dari tabel dan dari Storage.
  const existing = await fetchArtworkImageRows(artworkId);
  const existingIds = existing.map((image) => image.id);
  if (images.some((image) => image.id && !existingIds.includes(image.id))) {
    return { error: "Foto tidak cocok dengan karya ini. Muat ulang halaman, ya." };
  }

  const keptIds = images.flatMap((image) => (image.id ? [image.id] : []));
  const removed = existing.filter((image) => !keptIds.includes(image.id));

  const newRows: { artwork_id: string; image_url: string; is_primary: boolean; sort_order: number }[] = [];
  for (const [index, image] of images.entries()) {
    const position = { is_primary: index === primaryIndex, sort_order: index + 1 };
    if (image.id) {
      await updateArtworkImage(image.id, position);
    } else {
      newRows.push({ artwork_id: artworkId, image_url: getPublicImageUrl(image.path!), ...position });
    }
  }

  if (!(await insertArtworkImages(newRows))) {
    if (!input.id) await deleteArtworkRows(artworkId); // karya baru dibatalkan, jangan tersisa tanpa foto
    return { error: "Foto gagal disimpan. Coba lagi, ya." };
  }

  await deleteArtworkImageRows(removed.map((image) => image.id));
  await removeStorageFiles(removed.map((image) => image.image_url));

  return { error: null };
}

// ---------------------------------------------------------
// Hapus karya
// ---------------------------------------------------------
// Karya yang sudah ada di order_items TIDAK dihapus permanen supaya riwayat pesanan utuh.
// Karya seperti itu diarsipkan: statusnya diubah menjadi SOLD (tampil "Terjual", tidak bisa dibeli).
export async function deleteArtwork(id: string): Promise<AdminActionResult> {
  if (!(await getAdminUser())) return { error: DENIED };

  const row = await fetchArtworkById(id);
  if (!row) return { error: "Karya tidak ditemukan." };

  const ordered = await fetchOrderedArtworkIds([id]);
  if (ordered.length > 0) {
    const since = new Date(Date.now() - PAYMENT_WINDOW_HOURS * 60 * 60 * 1000).toISOString();
    if ((await fetchHeldArtworkIds([id], since)).length > 0) {
      return { error: "Karya ini masih ditahan pesanan yang menunggu pembayaran. Tunggu sampai pesanannya selesai." };
    }
    if (!(await updateArtwork(id, { status: "SOLD" }))) return { error: "Gagal mengarsipkan karya." };
    return { error: null, message: "Karya sudah pernah dipesan, jadi diarsipkan (status Terjual) dan riwayat pesanan tetap utuh." };
  }

  const images = await fetchArtworkImageRows(id);
  if (!(await deleteArtworkRows(id))) return { error: "Gagal menghapus karya." };
  await removeStorageFiles(images.map((image) => image.image_url));
  return { error: null, message: "Karya dihapus." };
}

// ---------------------------------------------------------
// Arsip karya
// ---------------------------------------------------------
// Tabel artworks tidak punya kolom "arsip", jadi arsip = status SOLD.
// Arsipkan: AVAILABLE -> SOLD. Aktifkan kembali: SOLD -> AVAILABLE.
export async function setArtworkArchived(id: string, archived: boolean): Promise<AdminActionResult> {
  if (!(await getAdminUser())) return { error: DENIED };

  const row = await fetchArtworkById(id);
  if (!row) return { error: "Karya tidak ditemukan." };

  if (archived) {
    // Karya yang sedang ditahan pesanan menunggu bayar tidak boleh diarsipkan dulu
    const since = new Date(Date.now() - PAYMENT_WINDOW_HOURS * 60 * 60 * 1000).toISOString();
    if ((await fetchHeldArtworkIds([id], since)).length > 0) {
      return { error: "Karya ini sedang ditahan pesanan yang menunggu pembayaran, jadi belum bisa diarsipkan." };
    }
  } else if ((await fetchPaidArtworkIds([id])).length > 0) {
    return { error: "Karya ini sudah terjual lewat pesanan yang lunas, jadi tidak bisa diaktifkan kembali." };
  }

  if (!(await updateArtwork(id, { status: archived ? "SOLD" : "AVAILABLE" }))) {
    return { error: "Gagal mengubah status karya. Coba lagi, ya." };
  }
  return { error: null, message: archived ? "Karya dipindahkan ke Arsip Karya." : "Karya diaktifkan kembali." };
}
