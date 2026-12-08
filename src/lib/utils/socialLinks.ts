// Mengubah username/URL Instagram menjadi link lengkap.
// Contoh: "@uks.pnp" -> "https://instagram.com/uks.pnp"
export function toInstagramLink(instagram: string | null): string | null {
  if (!instagram) return null;
  if (instagram.startsWith("http")) return instagram;
  return `https://instagram.com/${instagram.replace("@", "")}`;
}

// Mengubah nomor HP menjadi link WhatsApp.
// Contoh: "0812-3456-789" -> "https://wa.me/628123456789"
export function toWhatsAppLink(phone: string | null): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, ""); // buang selain angka
  if (digits.startsWith("0")) digits = "62" + digits.slice(1); // 08xx -> 628xx
  return `https://wa.me/${digits}`;
}
