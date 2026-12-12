import type { Metadata } from "next";
import Icon from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { toInstagramLink, toWhatsAppLink } from "@/lib/utils/socialLinks";
import { getOrgProfile } from "@/services/ContentService";

export const metadata: Metadata = { title: "Hubungi Kami" };

// Nomor WhatsApp narahubung UKS. Dipakai bila kolom phone di org_profile masih kosong.
const WHATSAPP_FALLBACK = "081266043037";

// Halaman Hubungi Kami: semua kontak diambil dari tabel org_profile
// (diubah Admin lewat menu Pengaturan), jadi tidak ada data kontak yang ditulis manual di sini.
export default async function ContactPage() {
  const profile = await getOrgProfile();

  const whatsappLink = toWhatsAppLink(profile.phone || WHATSAPP_FALLBACK) as string;
  const instagramLink = toInstagramLink(profile.instagram);
  // Tombol peta membuka Google Maps dengan pencarian alamat sekretariat
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.address ?? "Politeknik Negeri Padang")}`;

  // Empat kartu kontak. Kolom yang belum diisi Admin tampil sebagai "Belum tersedia"
  const cards = [
    { icon: "pin", label: "Alamat", value: profile.address, href: mapsLink },
    { icon: "phone", label: "Telepon / WhatsApp", value: profile.phone, href: whatsappLink },
    { icon: "receipt", label: "Email", value: profile.email, href: profile.email ? `mailto:${profile.email}` : null },
    { icon: "instagram", label: "Instagram", value: profile.instagram, href: instagramLink },
  ];

  return (
    <main>
      {/* ===== Hero ===== */}
      <section className="contact-hero">
        <div>
          <h1>
            Hubungi <em>Kami</em>
          </h1>
          <p>
            Mau tanya soal karya, pesanan, atau ingin mengundang UKS tampil di acaramu? Sapa kami lewat
            kontak di bawah ini, ya.
          </p>
        </div>
        <div className="contact-art">
          <img src="/assets/minang-dance.jpg" alt="Penari UKS dalam pertunjukan tradisional" />
        </div>
      </section>

      <section className="section-pad">
        {/* ===== Kartu kontak ===== */}
        <div className="contact-cards">
          {cards.map((card) => {
            const content = (
              <>
                <div>
                  <Icon name={card.icon} size={21} />
                </div>
                <span>{card.label}</span>
                <strong>{card.value || "Belum tersedia"}</strong>
              </>
            );
            // Kartu menjadi link bila datanya ada
            return card.value && card.href ? (
              <a key={card.label} href={card.href} target="_blank" rel="noopener noreferrer" style={{ display: "contents" }}>
                <article>{content}</article>
              </a>
            ) : (
              <article key={card.label}>{content}</article>
            );
          })}
        </div>

        {/* ===== Peta lokasi ===== */}
        <div className="contact-main">
          <div className="map-card">
            <span className="road r1" />
            <span className="road r2" />
            <span className="road r3" />
            <span className="map-label">{profile.address}</span>
            <span className="map-pin">
              <Icon name="pin" size={26} />
            </span>
            <ButtonLink href={mapsLink} icon="arrow" external>
              Buka di Google Maps
            </ButtonLink>
          </div>
        </div>

        {/* ===== Ajakan pesan jasa tari ===== */}
        <div className="business-card">
          <div>
            <h2>Ingin UKS tampil di acaramu?</h2>
            <p>Chat kami lewat WhatsApp untuk membahas penampilan tari dan kerja sama lainnya.</p>
          </div>
          <ButtonLink href={whatsappLink} icon="phone" external>
            Chat via WhatsApp
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
