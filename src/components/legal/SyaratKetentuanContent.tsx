import Link from "next/link";
import Icon from "@/components/ui/Icon";

// Daftar bagian. id dipakai untuk tautan daftar isi di sebelah kiri
const SECTIONS = [
  { id: "karya", title: "Karya eksklusif" },
  { id: "harga", title: "Harga & pembayaran" },
  { id: "pengiriman", title: "Pengemasan & pengiriman" },
  { id: "dipamerkan", title: "Karya yang sedang dipamerkan" },
  { id: "garansi", title: "Garansi & klaim kerusakan" },
];

// Isi Syarat & Ketentuan. Dipakai bersama oleh halaman pengunjung (/syarat-ketentuan)
// dan halaman akun pembeli (/akun/syarat-ketentuan), supaya isinya tidak ditulis dua kali.
export default function SyaratKetentuanContent() {
  return (
    <>
      <section className="terms-hero">
        <span className="eyebrow">SYARAT & KETENTUAN</span>
        <h1>
          Aturan main <em>belanja di UKS</em>
        </h1>
        <p>Baca sebentar sebelum memesan, ya. Biar sama-sama enak.</p>
      </section>

      <div className="terms-layout">
        <nav className="terms-toc" aria-label="Daftar isi">
          <span>DAFTAR ISI</span>
          {SECTIONS.map((section) => (
            <a href={`#${section.id}`} key={section.id}>
              {section.title}
            </a>
          ))}
        </nav>

        <div className="terms-content">
          <section id="karya">
            <span>01</span>
            <h2>Karya eksklusif</h2>
            <p>
              Setiap karya hanya ada satu. Karya yang berstatus <strong>Tersedia</strong> bisa dipesan, sedangkan
              karya <strong>Terjual</strong> tidak bisa dibeli lagi. Karena itu jumlah di keranjang selalu satu.
            </p>
            <p>
              Karya yang sudah ada di pesanan orang lain dan belum dibayar akan ditahan sementara. Kalau pesanan itu
              batal atau kedaluwarsa, karyanya otomatis bisa dipesan lagi.
            </p>
          </section>

          <section id="harga">
            <span>02</span>
            <h2>Harga & pembayaran</h2>
            <ul>
              <li>Harga ditetapkan oleh seniman dan sudah termasuk biaya packing kayu. Tidak ada biaya packing terpisah.</li>
              <li>Ongkos kirim dihitung otomatis dari total berat karya, kurir, dan kecamatan tujuan.</li>
              <li>Pembayaran lewat Midtrans (transfer bank, QRIS, e-wallet, dan metode lain yang tersedia).</li>
              <li>
                Selesaikan pembayaran maksimal <strong>24 jam</strong> setelah pesanan dibuat. Lewat dari itu pesanan
                dibatalkan otomatis.
              </li>
              <li>
                Pesanan hanya bisa dibatalkan <strong>sebelum pembayaran dilakukan</strong>, lewat tombol Batalkan
                Pesanan di halaman detail pesanan. Setelah pembayaran lunas, pesanan tidak bisa dibatalkan.
              </li>
            </ul>
          </section>

          <section id="pengiriman">
            <span>03</span>
            <h2>Pengemasan & pengiriman</h2>
            <div className="terms-info-card">
              <Icon name="truck" size={22} />
              <strong>Dikemas dan diserahkan ke kurir maksimal 2 hari kerja setelah pembayaran lunas.</strong>
            </div>
            <p>
              Karya dikemas dengan packing kayu supaya aman di perjalanan. Nomor resi muncul di halaman Pesanan Saya
              begitu pesananmu dikirim.
            </p>
          </section>

          <section id="dipamerkan">
            <span>04</span>
            <h2>Karya yang sedang dipamerkan</h2>
            <div className="terms-info-card">
              <Icon name="pin" size={22} />
              <strong>Sedang Dipamerkan - Pengiriman Ditunda</strong>
            </div>
            <p>
              Beberapa karya sedang ikut pameran. Kamu tetap bisa memesan dan membayarnya, tetapi karya baru dikirim
              setelah pameran selesai. UKS akan memberi kabar kalau jadwalnya sudah pasti.
            </p>
          </section>

          <section id="garansi">
            <span>05</span>
            <h2>Garansi & klaim kerusakan</h2>
            <p>Kalau karya rusak di perjalanan, UKS bertanggung jawab. Begini prosedur klaimnya:</p>
            <ol>
              <li>Rekam video saat membuka paket, dari kemasan masih tertutup sampai karya terlihat.</li>
              <li>Foto bagian yang rusak, kemasan luar, dan label pengiriman.</li>
              <li>
                Segera hubungi UKS lewat halaman <Link href="/kontak">Hubungi Kami</Link> dengan menyertakan nomor
                pesanan, video, dan foto tadi.
              </li>
              <li>UKS memeriksa bukti klaim, lalu memberi kabar penyelesaiannya.</li>
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
