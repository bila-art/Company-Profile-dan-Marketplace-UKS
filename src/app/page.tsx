import { Suspense } from "react";
import SectionTitle from "@/components/ui/SectionTitle";
import Icon from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import FeaturedCarousel from "@/components/home/FeaturedCarousel";
import ActivityGrid from "@/components/activities/ActivityGrid";
import ActivityEmptyState from "@/components/activities/ActivityEmptyState";
import { getFeaturedArtworks } from "@/services/CatalogService";
import { getOrgProfile, getUpcomingActivities } from "@/services/ContentService";
import { toInstagramLink, toWhatsAppLink } from "@/lib/utils/socialLinks";

// Keunggulan UKS (teks statis dari desain Figma)
const VALUES = [
  { icon: "star", title: "Asli & Orisinal", text: "Setiap lukisan adalah karya asli anggota UKS, bukan reproduksi." },
  { icon: "user", title: "Seniman Berkualitas", text: "Dikurasi dari seniman mahasiswa berbakat dengan proses berkarya yang serius." },
  { icon: "truck", title: "Pengiriman Aman", text: "Packing kayu pelindung dengan ongkir otomatis dan transparan." },
  { icon: "shield", title: "Sertifikat Keaslian", text: "Karya tertentu dilengkapi sertifikat keaslian dari UKS." },
];

// Dipisah supaya bagian lain Beranda tetap tampil selagi status karya dicek
async function FeaturedArtworks() {
  return <FeaturedCarousel artworks={await getFeaturedArtworks(3)} />;
}

// Halaman Beranda (Server Component: data diambil di server sebelum dikirim ke browser)
export default async function HomePage() {
  // Ambil data dari Supabase lewat service
  const profile = await getOrgProfile();
  const upcomingActivities = await getUpcomingActivities(3);

  const whatsappLink = toWhatsAppLink(profile.phone);
  const instagramLink = toInstagramLink(profile.instagram);

  return (
    <main>
      {/* ===== Hero: slogan & moto UKS ===== */}
      <section className="hero">
        <div className="paint-splash splash-one" />
        <div className="hero-copy">
          <h1>
            Temukan Seni yang Bicara ke <em>Jiwamu</em>
          </h1>
          <p>Dengan seni, berpikir akademis, bertindak profesional</p>
          <div className="button-row">
            <ButtonLink href="/koleksi" icon="arrow">
              Jelajahi Koleksi
            </ButtonLink>
            <ButtonLink href="/tentang" variant="ghost" icon="play">
              Selengkapnya
            </ButtonLink>
          </div>
          <div className="hero-meta">
            <div>
              <strong>100%</strong>
              <span>Karya Orisinal</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Packing Kayu Aman · Buka 24/7</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-image">
            <img src="/assets/dance-stage.jpg" alt="Pertunjukan tari tradisional UKS" />
            <div className="image-label">
              <span>UKS, SATU KELUARGA</span>
              <strong>Karya mahasiswa, cerita Ranah Minang.</strong>
            </div>
          </div>
          <div className="spark spark-a">✦</div>
          <div className="spark spark-b">✦</div>
        </div>
        <div className="scroll-note">
          GULIR UNTUK JELAJAHI <span />
        </div>
      </section>

      {/* ===== Koleksi pilihan (3 karya terbaru dari tabel artworks) ===== */}
      <section className="featured section-pad">
        <SectionTitle center accent="Pilihan">
          Koleksi
        </SectionTitle>
        <p className="section-intro">Karya terbaru dari teman-teman UKS.</p>
        <Suspense fallback={<p className="section-intro">Memuat karya...</p>}>
          <FeaturedArtworks />
        </Suspense>
        <ButtonLink href="/koleksi" variant="outline" icon="arrow">
          Lihat Semua Koleksi
        </ButtonLink>
      </section>

      {/* ===== Ringkasan organisasi (dari org_profile) ===== */}
      <section className="about-preview section-pad">
        <div className="about-title">
          <SectionTitle>
            Tentang <em>galeri</em> kami
          </SectionTitle>
          <p className="big-copy">Visi kami: {profile.vision}</p>
          <ButtonLink href="/tentang" variant="dark" icon="arrow">
            Selengkapnya
          </ButtonLink>
        </div>
        <div className="about-story">
          <p>
            <strong>{profile.name}</strong>. {profile.about}
          </p>
          <div className="photo-stack">
            <img src="/assets/guitarist.jpg" alt="Gitaris UKS" />
            <img src="/assets/mime.jpg" alt="Pantomim UKS" />
            <span>
              Buka
              <br />
              <strong>24/7</strong>
            </span>
          </div>
        </div>
      </section>

      {/* ===== Promo jasa tari ===== */}
      <section className="dance-promo section-pad">
        <div className="dance-promo-visual">
          <img src="/assets/minang-dance.jpg" alt="Penari UKS dalam pertunjukan tradisional" />
          <div className="dance-promo-photo">
            <img src="/assets/dance-stage.jpg" alt="Pertunjukan tari UKS di panggung" />
          </div>
          <span className="dance-promo-badge">
            UKS
            <strong>TAMPIL</strong>
          </span>
        </div>
        <div className="dance-promo-copy">
          <h2>
            Hadirkan keindahan seni <em>tari</em> di acaramu.
          </h2>
          <p>
            Setiap gerak membawa cerita, setiap langkah menjaga warisan. Penari UKS memadukan
            ketelitian tradisi dengan profesionalisme panggung untuk menciptakan pertunjukan yang
            hangat, berkesan, dan dirancang khusus untuk momenmu.
          </p>
          <div className="dance-promo-tags">
            <span>Tradisional</span>
            <span>Profesional</span>
            <span>Penampilan Khusus</span>
          </div>
          {/* Nomor WhatsApp diambil dari kolom phone di org_profile */}
          {whatsappLink && (
            <ButtonLink href={whatsappLink} icon="phone" external>
              Pesan Jasa Tari via WhatsApp
            </ButtonLink>
          )}
        </div>
      </section>

      {/* ===== Kenapa pilih UKS ===== */}
      <section className="why section-pad">
        <SectionTitle center accent="Kami">
          Kenapa Pilih
        </SectionTitle>
        <div className="value-grid">
          {VALUES.map((value) => (
            <article key={value.title}>
              <div className="value-icon">
                <Icon name={value.icon} size={26} />
              </div>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ===== Kegiatan terdekat (dari tabel activities) ===== */}
      <section className="home-events section-pad">
        <div className="home-events-head">
          <div>
            <h2>
              Kegiatan yang Akan <em>Datang</em>
            </h2>
            <p>Yuk, datang dan lihat langsung karya serta penampilan UKS.</p>
          </div>
          <ButtonLink href="/galeri" variant="outline" icon="arrow">
            Lihat Semua Kegiatan
          </ButtonLink>
        </div>
        {upcomingActivities.length > 0 ? (
          <ActivityGrid activities={upcomingActivities} className="home-events-row" />
        ) : (
          <ActivityEmptyState instagramLink={instagramLink} />
        )}
      </section>

      {/* ===== Ajakan membeli ===== */}
      <section className="cta section-pad">
        <div className="cta-copy">
          <h2>
            Miliki Karya dari <em>Kreativitas</em> Mahasiswa.
          </h2>
          <p>
            Setiap pembelian mendukung seniman muda dan keberlanjutan kegiatan seni UKS (Dana
            Usaha).
          </p>
          <div className="button-row">
            <ButtonLink href="/koleksi" icon="arrow">
              Beli Sekarang
            </ButtonLink>
          </div>
        </div>
        <div className="cta-collage">
          <img src="/assets/painting-birds.jpg" alt="Burung Pagi" />
          <img src="/assets/painting-orange-hair.jpg" alt="Rambut Samudra" />
        </div>
      </section>
    </main>
  );
}
