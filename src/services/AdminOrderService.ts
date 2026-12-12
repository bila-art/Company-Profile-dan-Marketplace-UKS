import { fetchAdminOrderByCode, fetchAdminOrders, updateOrderStatusFrom } from "@/gateways/SupabaseGateway";
import type { AdminOrderDetail, AdminOrderList } from "@/lib/types/adminOrder";
import type { AdminActionResult } from "@/lib/types/artwork";
import type { OrderStatus } from "@/lib/types/order";
import { NEXT_STATUS, ORDER_STATUS } from "@/lib/utils/orderStatus";
import { paginate } from "@/lib/utils/pagination";
import { addWorkingDays } from "@/lib/utils/wibDate";
import { getAdminUser } from "./AuthService";
import { toArtwork } from "./CatalogService";

// =========================================================
// AdminOrderService: aturan kelola pesanan oleh Admin Utama (REQ-SRS-018, BR-07).
// Setiap fungsi memeriksa role ADMIN lebih dulu, jadi pembeli yang
// memanggil Server Action-nya tetap ditolak. Data tidak di-cache.
// =========================================================

const DENIED = "Akses ditolak. Hanya Admin Utama yang boleh melakukan ini.";

// Batas pengemasan: maksimal 2 hari kerja sejak pesanan lunas (BR-07)
const SLA_WORKING_DAYS = 2;

// Hitung batas pengemasan. Hanya relevan selama pesanan belum diserahkan ke kurir
// (PAID / PROCESSING) dan sudah punya waktu pelunasan.
function buildSla(status: string, paidAt: string | null): { deadline: string | null; overdue: boolean } {
  if (!paidAt || !["PAID", "PROCESSING"].includes(status)) return { deadline: null, overdue: false };
  const deadline = addWorkingDays(new Date(paidAt), SLA_WORKING_DAYS);
  return { deadline: deadline.toISOString(), overdue: Date.now() > deadline.getTime() };
}

// ---------------------------------------------------------
// Membaca data
// ---------------------------------------------------------

// Daftar pesanan untuk tabel Admin. status kosong / tidak dikenal = tampilkan semua.
// Angka per status dihitung dari seluruh pesanan, jadi tab filter selalu menampilkan jumlah yang benar.
export async function getAdminOrderList(status?: string, page = 1): Promise<AdminOrderList | null> {
  if (!(await getAdminUser())) return null;

  const rows = await fetchAdminOrders();

  const counts: Record<string, number> = { ALL: rows.length };
  for (const key of Object.keys(ORDER_STATUS)) counts[key] = rows.filter((row) => row.status === key).length;

  const filtered = status && status in ORDER_STATUS ? rows.filter((row) => row.status === status) : rows;
  const paged = paginate(filtered, page); // hanya 10 pesanan per halaman
  const orders = paged.items.map((row) => {
    const paidAt = row.payments[0]?.paid_at ?? null;
    const sla = buildSla(row.status, paidAt);
    return {
      code: row.order_code,
      status: row.status as OrderStatus,
      recipient: row.recipient_name,
      itemCount: row.order_items.length,
      total: row.total_amount,
      createdAt: row.created_at,
      paidAt,
      slaDeadline: sla.deadline,
      slaOverdue: sla.overdue,
    };
  });
  return { orders, page: paged.page, totalPages: paged.totalPages, counts };
}

// Satu pesanan lengkap untuk halaman detail. null bila tidak ditemukan
export async function getAdminOrderDetail(orderCode: string): Promise<AdminOrderDetail | null> {
  if (!(await getAdminUser())) return null;

  const row = await fetchAdminOrderByCode(orderCode);
  if (!row) return null;

  const paidAt = row.payments[0]?.paid_at ?? null;
  const sla = buildSla(row.status, paidAt);

  const items = row.order_items.flatMap((item) => {
    if (!item.artworks) return [];
    const artwork = toArtwork(item.artworks);
    return [
      {
        id: item.id,
        title: artwork.title,
        artist: artwork.artist,
        image: artwork.images[0],
        price: Number(item.price), // harga saat dipesan, bukan harga karya sekarang
        weightGram: item.weight_gram,
      },
    ];
  });

  return {
    code: row.order_code,
    status: row.status,
    createdAt: row.created_at,
    cancelledAt: row.cancelled_at,
    recipient: row.recipient_name,
    phone: row.phone,
    address: row.address,
    postalCode: row.postal_code,
    courier: row.courier,
    courierService: row.courier_service,
    trackingNumber: row.tracking_number,
    subtotal: Number(row.subtotal),
    shippingCost: Number(row.shipping_cost),
    total: Number(row.total_amount),
    totalWeight: row.order_items.reduce((total, item) => total + item.weight_gram, 0),
    paymentType: row.payments[0]?.payment_type ?? null,
    paidAt,
    slaDeadline: sla.deadline,
    slaOverdue: sla.overdue,
    items,
  };
}

// ---------------------------------------------------------
// Ubah status pesanan
// ---------------------------------------------------------

// Nomor resi: huruf, angka, dan tanda hubung saja
const TRACKING_PATTERN = /^[A-Za-z0-9-]{5,40}$/;

// Admin memajukan status pesanan satu langkah.
// Urutan yang boleh: PAID -> PROCESSING -> SHIPPED (wajib nomor resi) -> COMPLETED.
export async function updateOrderStatus(
  orderCode: string,
  nextStatus: string,
  trackingNumber?: string
): Promise<AdminActionResult> {
  // 1) Hanya ADMIN yang boleh
  if (!(await getAdminUser())) return { error: DENIED };

  // 2) Pesanan harus ada
  const order = await fetchAdminOrderByCode(orderCode);
  if (!order) return { error: "Pesanan tidak ditemukan." };

  // 3) Validasi transisi berurutan: status baru harus tepat satu langkah setelah status sekarang
  const allowed = NEXT_STATUS[order.status];
  if (!allowed) {
    return { error: `Pesanan berstatus "${ORDER_STATUS[order.status].label}" tidak bisa diubah lagi.` };
  }
  if (nextStatus !== allowed) {
    return {
      error: `Status harus berurutan. Dari "${ORDER_STATUS[order.status].label}" hanya bisa lanjut ke "${ORDER_STATUS[allowed].label}".`,
    };
  }

  // 4) Diserahkan ke kurir (SHIPPED): nomor resi wajib diisi dan formatnya benar
  const resi = trackingNumber?.trim() ?? "";
  if (allowed === "SHIPPED" && !TRACKING_PATTERN.test(resi)) {
    return { error: "Nomor resi wajib diisi (5-40 karakter: huruf, angka, atau tanda hubung)." };
  }

  // 5) Simpan. Update memakai syarat "status masih sama", jadi klik ganda tidak melompati langkah
  const saved = await updateOrderStatusFrom(
    order.id,
    order.status,
    allowed as OrderStatus,
    allowed === "SHIPPED" ? resi : undefined
  );
  if (!saved) return { error: "Status pesanan sudah berubah. Muat ulang halaman, ya." };

  return { error: null, message: `Status pesanan diubah menjadi "${ORDER_STATUS[allowed].label}".` };
}

// ---------------------------------------------------------
// Batalkan pesanan oleh Admin
// ---------------------------------------------------------

// Admin menolak menerima pesanan yang sudah dibayar. Hanya boleh sebelum diserahkan ke kurir
// (PAID / PROCESSING). Pesanan PENDING sudah punya jalurnya sendiri: dibatalkan pembeli atau kedaluwarsa otomatis.
// Catatan: pengembalian dana ke pembeli dilakukan manual lewat dashboard Midtrans.
export async function cancelOrderByAdmin(orderCode: string): Promise<AdminActionResult> {
  if (!(await getAdminUser())) return { error: DENIED };

  const order = await fetchAdminOrderByCode(orderCode);
  if (!order) return { error: "Pesanan tidak ditemukan." };

  if (!["PAID", "PROCESSING"].includes(order.status)) {
    return { error: "Pesanan hanya bisa dibatalkan Admin saat berstatus Sudah dibayar atau Dikemas." };
  }

  // Syarat "status masih sama" mencegah pesanan yang baru saja dikirim ikut terbatalkan
  const saved = await updateOrderStatusFrom(order.id, order.status, "CANCELLED");
  if (!saved) return { error: "Status pesanan sudah berubah. Muat ulang halaman, ya." };

  return { error: null, message: "Pesanan dibatalkan." };
}
