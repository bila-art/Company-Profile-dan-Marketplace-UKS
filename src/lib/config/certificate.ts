// =========================================================
// Pengaturan Sertifikat Keaslian Karya.
// Ubah nama / jabatan Ketua Umum di sini saja, halaman sertifikat ikut berubah.
// =========================================================

export const CERTIFICATE_CONFIG = {
  // Penandatangan sebagai Ketua Umum UKS
  chairName: "Nama Ketua Umum UKS", // TODO: ganti dengan nama Ketua Umum yang asli
  chairTitle: "Ketua Umum UKM Seni (UKS) Politeknik Negeri Padang",

  // Letak file PNG tanda tangan (taruh di folder public/, latar transparan lebih bagus).
  // File public/signatures/ketua-umum.png dibuka lewat alamat "/signatures/ketua-umum.png".
  // Kalau file belum ada, halaman sertifikat otomatis menampilkan garis tanda tangan kosong.
  chairSignatureSrc: "/signatures/ketua-umum.png",

  // Tanda tangan pembuat karya: public/signatures/pelukis/<nama-pelukis>.png
  // Nama file = nama pembuat dengan huruf kecil dan spasi diganti "-",
  // contoh: "Andi Pratama" -> public/signatures/pelukis/andi-pratama.png
  artistSignatureFolder: "/signatures/pelukis",

  // Awalan nomor referensi. Contoh hasil: UKS/SKA/2026/4F9A1C2B
  numberPrefix: "UKS/SKA",
};
