import { io } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ArtworkRow } from "@/lib/types/artwork";
import { ARTWORK_BUCKET } from "@/lib/utils/artworkImages";
import type { UserProfile, UserProfileUpdate } from "@/lib/types/auth";
import type { CartItemRow } from "@/lib/types/cart";
import type { Activity, OrgProfile } from "@/lib/types/content";
import type { Order, OrderDetail, OrderInsert, OrderItemInsert, OrderStatus } from "@/lib/types/order";
import type { PaymentRow } from "@/lib/types/payment";

// =========================================================
// SupabaseGateway: satu-satunya tempat query ke database.
// Service memanggil fungsi di sini, bukan langsung ke Supabase.
// Kalau query gagal, error dicatat di terminal dan fungsi
// mengembalikan nilai kosong supaya halaman tetap tampil.
// =========================================================

// Ambil 1 baris profil organisasi dari tabel org_profile
export async function fetchOrgProfile(): Promise<OrgProfile | null> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase.from("org_profile").select("*").limit(1).maybeSingle();

    if (error) {
      console.error("Gagal mengambil org_profile:", error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error("Koneksi ke Supabase gagal (org_profile):", err);
    return null;
  }
}

// Ambil semua kegiatan dari tabel activities, diurutkan dari tanggal terbaru
export async function fetchActivities(): Promise<Activity[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("activities")
      .select("id, title, description, image_url, activity_date")
      .order("activity_date", { ascending: false });

    if (error) {
      console.error("Gagal mengambil activities:", error.message);
      return [];
    }
    return data ?? [];
  } catch (err) {
    console.error("Koneksi ke Supabase gagal (activities):", err);
    return [];
  }
}

// ---------------------------------------------------------
// Katalog karya (data publik).
// artwork_images(...) = ikut mengambil gambar milik karya tersebut (relasi tabel)
// ---------------------------------------------------------

const ARTWORK_COLUMNS =
  "id, title, description, category, price, weight_gram, status, is_archived, artwork_images(image_url, is_primary, sort_order)";

// Ambil semua karya, yang terbaru dulu
export async function fetchArtworks(): Promise<ArtworkRow[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("artworks")
      .select(ARTWORK_COLUMNS)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal mengambil artworks:", error.message);
      return [];
    }
    return data ?? [];
  } catch (err) {
    console.error("Koneksi ke Supabase gagal (artworks):", err);
    return [];
  }
}

// Ambil 1 karya berdasarkan id. null bila tidak ditemukan
export async function fetchArtworkById(id: string): Promise<ArtworkRow | null> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("artworks")
      .select(ARTWORK_COLUMNS)
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Gagal mengambil karya:", error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error("Koneksi ke Supabase gagal (artworks):", err);
    return null;
  }
}

// ---------------------------------------------------------
// Autentikasi (Supabase Auth). Memakai client SERVER karena
// sesi login disimpan di cookie.
// ---------------------------------------------------------

// Minta alamat halaman login Google
export async function requestGoogleLoginUrl(redirectTo: string): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error) console.error("Gagal memulai login Google:", error.message);
  return data.url;
}

// Tukar "code" dari Google menjadi sesi login. true = berhasil
export async function exchangeCodeForSession(code: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) console.error("Gagal menukar kode login:", error.message);
  return !error;
}

// Login email + kata sandi (khusus Admin). true = berhasil
export async function signInWithPassword(email: string, password: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return !error;
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
}

// Ambil id & email pengguna yang sedang login (token diverifikasi, bukan sekadar dibaca)
export async function fetchSessionUser(): Promise<{ id: string; email: string } | null> {
  // getClaims() membaca jam sekarang (cek token kedaluwarsa).
  // io() memberi tahu Next.js: bagian ini dijalankan saat ada request, bukan saat prerender.
  await io();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  return { id: data.claims.sub, email: data.claims.email ?? "" };
}

// Ambil data pengguna dari tabel users (RLS: hanya boleh membaca baris milik sendiri)
export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("users")
    .select("id, email, full_name, avatar_url, role")
    .eq("id", userId)
    .maybeSingle();

  if (error) console.error("Gagal mengambil data users:", error.message);
  return data;
}

// Ubah nama / foto profil. Memakai client ADMIN karena pembeli tidak punya izin tulis di tabel users (RLS).
// Pemeriksaan "yang diubah adalah milik pengguna yang login" dilakukan di AuthService.
// Tipe UserProfileUpdate tidak punya kolom email, jadi email tidak mungkin ikut diubah.
export async function updateUserProfileFields(userId: string, fields: UserProfileUpdate): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("users").update(fields).eq("id", userId);

  if (error) console.error("Gagal memperbarui users:", error.message);
  return !error;
}

// Unggah foto profil ke bucket yang sama dengan foto karya (folder avatars/), kembalikan alamat publiknya
export async function uploadAvatarFile(path: string, bytes: ArrayBuffer, contentType: string): Promise<string | null> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.storage.from(ARTWORK_BUCKET).upload(path, bytes, { contentType, upsert: false });

  if (error) {
    console.error("Gagal mengunggah foto profil:", error.message);
    return null;
  }
  return supabase.storage.from(ARTWORK_BUCKET).getPublicUrl(path).data.publicUrl;
}

// ---------------------------------------------------------
// Keranjang. Memakai client SERVER supaya database tahu siapa yang login.
// RLS memastikan pembeli hanya bisa mengakses keranjangnya sendiri.
// ---------------------------------------------------------

// Cari id keranjang milik pengguna. null bila belum punya
export async function fetchCartId(userId: string): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .order("created_at")
    .limit(1)
    .maybeSingle();

  if (error) console.error("Gagal mengambil carts:", error.message);
  return data?.id ?? null;
}

// Buat keranjang baru, kembalikan id-nya
export async function insertCart(userId: string): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const id = crypto.randomUUID();
  const { error } = await supabase
    .from("carts")
    .insert({ id, user_id: userId, created_at: new Date().toISOString() });

  if (error) console.error("Gagal membuat carts:", error.message);
  return error ? null : id;
}

// Isi keranjang beserta data karyanya (relasi cart_items -> artworks)
export async function fetchCartItems(cartId: string): Promise<CartItemRow[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("cart_items")
    .select(`id, artworks(${ARTWORK_COLUMNS})`)
    .eq("cart_id", cartId)
    .order("added_at", { ascending: false });

  if (error) console.error("Gagal mengambil cart_items:", error.message);
  // Tiap item hanya punya 1 karya (objek), tetapi Supabase menebak tipenya sebagai daftar
  return (data ?? []) as unknown as CartItemRow[];
}

export async function insertCartItem(cartId: string, artworkId: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("cart_items").insert({
    id: crypto.randomUUID(),
    cart_id: cartId,
    artwork_id: artworkId,
    added_at: new Date().toISOString(),
  });

  if (error) console.error("Gagal menambah cart_items:", error.message);
  return !error;
}

export async function deleteCartItem(cartId: string, itemId: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("cart_items").delete().eq("id", itemId).eq("cart_id", cartId);

  if (error) console.error("Gagal menghapus cart_items:", error.message);
}

// ---------------------------------------------------------
// Pesanan.
// Menulis memakai client ADMIN (kunci rahasia), membaca memakai client SERVER (kena RLS).
// ---------------------------------------------------------

// Simpan pesanan beserta isinya. true = berhasil
export async function insertOrder(order: OrderInsert, items: OrderItemInsert[]): Promise<boolean> {
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.from("orders").insert(order);
  if (error) {
    console.error("Gagal menyimpan orders:", error.message);
    return false;
  }

  const { error: itemError } = await supabase.from("order_items").insert(items);
  if (itemError) {
    console.error("Gagal menyimpan order_items:", itemError.message);
    // Hapus lagi pesanannya supaya tidak ada pesanan tanpa isi
    await supabase.from("orders").delete().eq("id", order.id);
    return false;
  }
  return true;
}

// Semua pesanan milik pembeli, yang terbaru dulu. null bila gagal dimuat
export async function fetchOrders(userId: string): Promise<Order[] | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `id, order_code, status, courier, courier_service, shipping_cost, total_amount, tracking_number, created_at, cancelled_at,
       order_items(id, price, artworks(${ARTWORK_COLUMNS}))`
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil orders:", error.message);
    return null;
  }
  return data as unknown as Order[];
}

// Satu pesanan lengkap berdasarkan kode. Memakai client SERVER, jadi RLS memastikan
// pesanan milik orang lain tidak ikut terbaca (hasilnya null)
export async function fetchOrderByCode(orderCode: string): Promise<OrderDetail | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `id, order_code, status, recipient_name, phone, address, postal_code, courier, courier_service,
       subtotal, shipping_cost, total_amount, tracking_number, created_at, cancelled_at,
       order_items(id, price, artworks(${ARTWORK_COLUMNS})),
       payments(payment_type, transaction_status, paid_at)`
    )
    .eq("order_code", orderCode)
    .maybeSingle();

  if (error) console.error("Gagal mengambil orders:", error.message);
  return (data as unknown as OrderDetail) ?? null;
}

// ---------------------------------------------------------
// Pembayaran. Semuanya memakai client ADMIN karena ditulis server / webhook.
// ---------------------------------------------------------

const PAYMENT_COLUMNS =
  "id, order_id, midtrans_order_id, transaction_id, payment_type, transaction_status, gross_amount, snap_token, paid_at";

export async function fetchPaymentByOrderId(orderId: string): Promise<PaymentRow | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("payments")
    .select(PAYMENT_COLUMNS)
    .eq("order_id", orderId)
    .maybeSingle();

  if (error) console.error("Gagal mengambil payments:", error.message);
  return (data as PaymentRow | null) ?? null;
}

export async function fetchPaymentByMidtransOrderId(midtransOrderId: string): Promise<PaymentRow | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("payments")
    .select(PAYMENT_COLUMNS)
    .eq("midtrans_order_id", midtransOrderId)
    .maybeSingle();

  if (error) console.error("Gagal mengambil payments:", error.message);
  return (data as PaymentRow | null) ?? null;
}

export async function insertPayment(payment: Omit<PaymentRow, "transaction_id" | "payment_type" | "transaction_status" | "paid_at">): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("payments").insert(payment);

  if (error) console.error("Gagal menyimpan payments:", error.message);
  return !error;
}

export async function updatePayment(
  paymentId: string,
  fields: Partial<Omit<PaymentRow, "id" | "order_id" | "midtrans_order_id">> & { notification_payload?: unknown }
): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("payments").update(fields).eq("id", paymentId);

  if (error) console.error("Gagal memperbarui payments:", error.message);
}

// Ubah status pesanan HANYA bila sekarang masih PENDING.
// true = baris berhasil diubah. Notifikasi ulang akan mendapat false, jadi tidak diproses dua kali.
export async function updateOrderStatusIfPending(orderId: string, status: OrderStatus): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("orders")
    // Pesanan dibatalkan: catat juga kapan terjadinya
    .update({ status, ...(status === "CANCELLED" && { cancelled_at: new Date().toISOString() }) })
    .eq("id", orderId)
    .eq("status", "PENDING")
    .select("id");

  if (error) console.error("Gagal memperbarui orders:", error.message);
  return (data?.length ?? 0) > 0;
}

// Tandai semua karya dalam pesanan sebagai SOLD (setelah pembayaran lunas)
export async function markOrderArtworksSold(orderId: string): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { data: items, error } = await supabase.from("order_items").select("artwork_id").eq("order_id", orderId);
  if (error || !items) {
    console.error("Gagal mengambil order_items:", error?.message);
    return;
  }

  const { error: updateError } = await supabase
    .from("artworks")
    .update({ status: "SOLD", updated_at: new Date().toISOString() })
    .in("id", items.map((item) => item.artwork_id));
  if (updateError) console.error("Gagal mengubah artworks menjadi SOLD:", updateError.message);
}

// Dari daftar karya, mana yang sedang "ditahan" pesanan lain yang menunggu pembayaran.
// Pesanan PENDING yang lebih lama dari batas waktu bayar tidak dihitung lagi.
export async function fetchHeldArtworkIds(artworkIds: string[], since: string): Promise<string[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("order_items")
    .select("artwork_id, orders!inner(status, created_at)")
    .in("artwork_id", artworkIds)
    .eq("orders.status", "PENDING")
    .gte("orders.created_at", since);

  if (error) console.error("Gagal mengecek karya yang ditahan:", error.message);
  return (data ?? []).map((row) => row.artwork_id);
}

// ---------------------------------------------------------
// Panel Admin: kelola karya (Pertemuan 5).
// Semua memakai client ADMIN (kunci rahasia). Pemeriksaan role ADMIN
// dilakukan di AdminArtworkService SEBELUM fungsi-fungsi ini dipanggil.
// ---------------------------------------------------------

export type ArtworkWrite = {
  title: string;
  description: string;
  category: string;
  price: number;
  weight_gram: number;
  status: "AVAILABLE" | "SOLD";
  is_archived?: boolean; // tidak diisi saat tambah karya baru (otomatis false)
};

export type ArtworkImageRow = { id: string; image_url: string; is_primary: boolean; sort_order: number };

// Semua karya untuk tabel Admin (yang terbaru dulu)
export async function fetchAdminArtworks(): Promise<ArtworkRow[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("artworks")
    .select(ARTWORK_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) console.error("Gagal mengambil artworks (admin):", error.message);
  return (data ?? []) as ArtworkRow[];
}

// Foto sebuah karya lengkap dengan id-nya (dibutuhkan form ubah)
export async function fetchArtworkImageRows(artworkId: string): Promise<ArtworkImageRow[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("artwork_images")
    .select("id, image_url, is_primary, sort_order")
    .eq("artwork_id", artworkId)
    .order("sort_order");

  if (error) console.error("Gagal mengambil artwork_images:", error.message);
  return (data ?? []) as ArtworkImageRow[];
}

// Dari daftar karya, mana yang sudah tercatat di order_items (riwayat pesanan)
export async function fetchOrderedArtworkIds(artworkIds: string[]): Promise<string[]> {
  if (artworkIds.length === 0) return [];
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("order_items").select("artwork_id").in("artwork_id", artworkIds);

  if (error) console.error("Gagal mengecek order_items:", error.message);
  return [...new Set((data ?? []).map((row) => row.artwork_id as string))];
}

// Dari daftar karya, mana yang ada di pesanan yang SUDAH DIBAYAR (bukan menunggu / batal)
export async function fetchPaidArtworkIds(artworkIds: string[]): Promise<string[]> {
  if (artworkIds.length === 0) return [];
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("order_items")
    .select("artwork_id, orders!inner(status)")
    .in("artwork_id", artworkIds)
    .in("orders.status", ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"]);

  if (error) console.error("Gagal mengecek pesanan lunas:", error.message);
  return [...new Set((data ?? []).map((row) => row.artwork_id as string))];
}

export async function insertArtwork(id: string, fields: ArtworkWrite): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const now = new Date().toISOString();
  const { error } = await supabase.from("artworks").insert({ id, ...fields, created_at: now, updated_at: now });

  if (error) console.error("Gagal menyimpan artworks:", error.message);
  return !error;
}

export async function updateArtwork(id: string, fields: Partial<ArtworkWrite>): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("artworks")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) console.error("Gagal memperbarui artworks:", error.message);
  return !error;
}

// Hapus permanen: isi keranjang & foto dihapus dulu, baru karyanya
export async function deleteArtworkRows(id: string): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  await supabase.from("cart_items").delete().eq("artwork_id", id);
  await supabase.from("artwork_images").delete().eq("artwork_id", id);
  const { error } = await supabase.from("artworks").delete().eq("id", id);

  if (error) console.error("Gagal menghapus artworks:", error.message);
  return !error;
}

export async function insertArtworkImages(
  rows: { artwork_id: string; image_url: string; is_primary: boolean; sort_order: number }[]
): Promise<boolean> {
  if (rows.length === 0) return true;
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("artwork_images").insert(rows.map((row) => ({ id: crypto.randomUUID(), ...row })));

  if (error) console.error("Gagal menyimpan artwork_images:", error.message);
  return !error;
}

export async function updateArtworkImage(id: string, fields: { is_primary: boolean; sort_order: number }): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("artwork_images").update(fields).eq("id", id);

  if (error) console.error("Gagal memperbarui artwork_images:", error.message);
}

export async function deleteArtworkImageRows(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("artwork_images").delete().in("id", ids);

  if (error) console.error("Gagal menghapus artwork_images:", error.message);
}

// ---------- Storage (bucket artwork-images) ----------

// Buat tiket unggah: browser Admin mengirim file LANGSUNG ke Storage dengan token ini,
// jadi file besar tidak lewat server (Vercel membatasi ukuran request ke server).
export async function createUploadTicket(path: string): Promise<{ path: string; token: string } | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.storage.from(ARTWORK_BUCKET).createSignedUploadUrl(path);

  if (error || !data) {
    console.error("Gagal membuat tiket unggah:", error?.message);
    return null;
  }
  return { path: data.path, token: data.token };
}

// Alamat publik sebuah file di Storage
export function getPublicImageUrl(path: string): string {
  const supabase = createSupabaseAdminClient();
  return supabase.storage.from(ARTWORK_BUCKET).getPublicUrl(path).data.publicUrl;
}

// Hapus file di Storage. Alamat yang bukan milik bucket ini (contoh: /assets/...) dilewati
export async function removeStorageFiles(imageUrls: string[]): Promise<void> {
  const marker = `/object/public/${ARTWORK_BUCKET}/`;
  const paths = imageUrls
    .filter((url) => url.includes(marker))
    .map((url) => decodeURIComponent(url.split(marker)[1]));
  if (paths.length === 0) return;

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.storage.from(ARTWORK_BUCKET).remove(paths);
  if (error) console.error("Gagal menghapus file Storage:", error.message);
}

// ---------------------------------------------------------
// Konten Company Profile untuk panel Admin (tabel org_profile & activities).
// Memakai client dengan kunci rahasia, jadi HANYA boleh dipanggil dari service
// setelah role ADMIN diperiksa. Pembeli / pengunjung tidak punya izin tulis (RLS).
// ---------------------------------------------------------

export type OrgProfileWrite = Partial<Omit<OrgProfile, "id">>;
export type ActivityWrite = {
  title: string;
  description: string | null;
  image_url: string | null;
  activity_date: string;
};

// Baca profil organisasi langsung dari database (tanpa cache) untuk form Admin
export async function fetchOrgProfileForAdmin(): Promise<OrgProfile | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("org_profile").select("*").limit(1).maybeSingle();

  if (error) console.error("Gagal mengambil org_profile (admin):", error.message);
  return data;
}

// Ubah baris tunggal org_profile. Bila barisnya belum ada, dibuat baru.
export async function saveOrgProfileFields(fields: OrgProfileWrite): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const existing = await fetchOrgProfileForAdmin();

  const { error } = existing
    ? await supabase.from("org_profile").update(fields).eq("id", existing.id)
    : await supabase.from("org_profile").insert({ id: crypto.randomUUID(), ...fields });

  if (error) console.error("Gagal menyimpan org_profile:", error.message);
  return !error;
}

// Semua kegiatan untuk tabel Admin (tanggal terbaru dulu), tanpa cache
export async function fetchAdminActivities(): Promise<Activity[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("activities")
    .select("id, title, description, image_url, activity_date")
    .order("activity_date", { ascending: false });

  if (error) console.error("Gagal mengambil activities (admin):", error.message);
  return (data ?? []) as Activity[];
}

export async function fetchActivityById(id: string): Promise<Activity | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("activities")
    .select("id, title, description, image_url, activity_date")
    .eq("id", id)
    .maybeSingle();

  if (error) console.error("Gagal mengambil activities berdasarkan id:", error.message);
  return (data as Activity | null) ?? null;
}

export async function insertActivity(id: string, fields: ActivityWrite): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("activities").insert({ id, ...fields });

  if (error) console.error("Gagal menyimpan activities:", error.message);
  return !error;
}

export async function updateActivity(id: string, fields: ActivityWrite): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("activities").update(fields).eq("id", id);

  if (error) console.error("Gagal memperbarui activities:", error.message);
  return !error;
}

export async function deleteActivityRow(id: string): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("activities").delete().eq("id", id);

  if (error) console.error("Gagal menghapus activities:", error.message);
  return !error;
}

// ---------- Dashboard ----------

// Status dan penanda arsip semua karya (untuk menghitung jumlah di dashboard)
export async function fetchArtworkStatuses(): Promise<{ status: string; is_archived: boolean }[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("artworks").select("status, is_archived");

  if (error) console.error("Gagal menghitung artworks:", error.message);
  return (data ?? []) as { status: string; is_archived: boolean }[];
}

// Semua pesanan untuk dashboard (yang terbaru dulu). Angkanya dihitung di service.
export type AdminOrderRow = {
  order_code: string;
  status: string;
  recipient_name: string;
  total_amount: number;
  created_at: string;
  order_items: { id: string }[];
  payments: { paid_at: string | null }[];
};

export async function fetchAdminOrders(): Promise<AdminOrderRow[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("order_code, status, recipient_name, total_amount, created_at, order_items(id), payments(paid_at)")
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) console.error("Gagal mengambil orders (admin):", error.message);
  return ((data ?? []) as unknown as AdminOrderRow[]).map((row) => ({ ...row, total_amount: Number(row.total_amount) }));
}

// ---------------------------------------------------------
// Panel Admin: pesanan & rekap (Pertemuan 6).
// Memakai client ADMIN. Pemeriksaan role ADMIN dilakukan di service sebelum fungsi ini dipanggil.
// ---------------------------------------------------------

// Satu pesanan lengkap untuk halaman detail Admin (boleh pesanan milik siapa saja)
export type AdminOrderDetailRow = {
  id: string;
  order_code: string;
  status: OrderStatus;
  recipient_name: string;
  phone: string;
  address: string;
  postal_code: string | null;
  courier: string;
  courier_service: string;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  tracking_number: string | null;
  created_at: string;
  cancelled_at: string | null;
  order_items: { id: string; price: number; weight_gram: number; artworks: ArtworkRow | null }[];
  payments: { payment_type: string | null; paid_at: string | null }[];
};

export async function fetchAdminOrderByCode(orderCode: string): Promise<AdminOrderDetailRow | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `id, order_code, status, recipient_name, phone, address, postal_code, courier, courier_service,
       subtotal, shipping_cost, total_amount, tracking_number, created_at, cancelled_at,
       order_items(id, price, weight_gram, artworks(${ARTWORK_COLUMNS})),
       payments(payment_type, paid_at)`
    )
    .eq("order_code", orderCode)
    .maybeSingle();

  if (error) console.error("Gagal mengambil detail orders (admin):", error.message);
  return (data as unknown as AdminOrderDetailRow) ?? null;
}

// Ubah status pesanan HANYA bila status sekarang masih sama dengan "from".
// Kalau dua tab / dua klik datang bersamaan, hanya satu yang berhasil (true), yang lain false.
export async function updateOrderStatusFrom(
  orderId: string,
  from: OrderStatus,
  to: OrderStatus,
  trackingNumber?: string
): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .update({
      status: to,
      ...(trackingNumber ? { tracking_number: trackingNumber } : {}),
      // Pesanan dibatalkan: catat juga kapan terjadinya
      ...(to === "CANCELLED" ? { cancelled_at: new Date().toISOString() } : {}),
    })
    .eq("id", orderId)
    .eq("status", from)
    .select("id");

  if (error) console.error("Gagal mengubah status orders:", error.message);
  return (data?.length ?? 0) > 0;
}

// Pesanan yang sudah lunas (PAID, PROCESSING, SHIPPED, COMPLETED) beserta karyanya, untuk Rekap Dana Usaha
export type RecapOrderRow = {
  order_code: string;
  status: string;
  recipient_name: string;
  subtotal: number;
  total_amount: number;
  created_at: string;
  payments: { paid_at: string | null }[];
  order_items: { id: string; price: number; artworks: { title: string; description: string | null } | null }[];
};

export async function fetchPaidOrdersForRecap(): Promise<RecapOrderRow[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "order_code, status, recipient_name, subtotal, total_amount, created_at, payments(paid_at), order_items(id, price, artworks(title, description))"
    )
    .in("status", ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"])
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) console.error("Gagal mengambil pesanan lunas (rekap):", error.message);
  return ((data ?? []) as unknown as RecapOrderRow[]).map((row) => ({
    ...row,
    subtotal: Number(row.subtotal),
    total_amount: Number(row.total_amount),
    order_items: row.order_items.map((item) => ({ ...item, price: Number(item.price) })),
  }));
}
