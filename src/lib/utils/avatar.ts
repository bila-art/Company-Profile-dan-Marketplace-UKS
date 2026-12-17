// Aturan foto profil dan nama. Dipakai bersama oleh form (browser) dan server,
// supaya batas di layar dan batas di server selalu sama.

export const MAX_AVATAR_BYTES = 1024 * 1024; // 1 MB (browser mengecilkan foto lebih dulu)
export const AVATAR_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const MAX_NAME_LENGTH = 80;
