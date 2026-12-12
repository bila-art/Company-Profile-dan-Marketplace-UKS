// Aturan foto karya. File ini dipakai bersama oleh form (browser) dan server,
// supaya batas di layar dan batas di server selalu sama.

export const ARTWORK_BUCKET = "artwork-images"; // nama bucket di Supabase Storage
export const MAX_IMAGES = 6; // foto per karya
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB per foto
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
