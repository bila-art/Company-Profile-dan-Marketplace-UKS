import type { Metadata } from "next";
import SectionTitle from "@/components/ui/SectionTitle";
import Icon from "@/components/ui/Icon";
import { getActivities, getOrgProfile } from "@/services/ContentService";

export const metadata: Metadata = { title: "Tentang Kami" };

// Foto cadangan bila belum ada kegiatan yang punya gambar
const DEFAULT_PHOTOS = [
  "/assets/minang-dance.jpg",
  "/assets/guitarist.jpg",
  "/assets/mime.jpg",
  "/assets/keyboardist.jpg",
];

// Nilai utama UKS (teks statis dari desain Figma)
const CORE_VALUES = [
  { icon: "star", title: "Kreativitas", text: "Membuka ruang bagi gagasan segar dan keberanian bereksperimen." },
  { icon: "shield", title: "Orisinalitas", text: "Menjaga keaslian suara dan karya setiap seniman mahasiswa." },
  { icon: "heart", title: "Apresiasi Seni", text: "Mendekatkan karya mahasiswa dengan masyarakat secara bermakna." },
];

// Halaman Tentang Kami: cerita, visi, dan misi diambil dari tabel org_profile
export default async function AboutPage() {
  const profile = await getOrgProfile();
  const activities = await getActivities();

  // Ambil 4 foto kegiatan terbaru untuk galeri di bagian atas
  const activityPhotos = activities
    .map((activity) => activity.image_url)
    .filter((url): url is string => Boolean(url))
    .slice(0, 4);
  const photos = activityPhotos.length === 4 ? activityPhotos : DEFAULT_PHOTOS;

  return (
    <main>
      <section className="page-hero about-hero">
        <h1>
          Seni Hidup di Setiap <em>Perjalanan</em>
        </h1>
        <p>Tari, musik, pantomim, dan seni rupa: keseharian UKS.</p>
        <div className="journey-gallery">
          {photos.map((photo, index) => (
            <img src={photo} alt="Kegiatan UKS" key={photo + index} className={`journey-${index}`} />
          ))}
        </div>
      </section>

      {/* Cerita organisasi (kolom about) */}
      <section className="story section-pad">
        <div>
          <SectionTitle accent="Kami">Cerita</SectionTitle>
          <p className="big-copy">{profile.name}</p>
        </div>
        <div className="story-text">
          {/* whiteSpace pre-line: baris baru dari database tetap tampil sebagai paragraf */}
          <p style={{ whiteSpace: "pre-line" }}>{profile.about}</p>
        </div>
      </section>

      {/* Visi & misi (kolom vision dan mission) */}
      <section className="vision section-pad">
        <div className="vision-photo">
          <img src="/assets/dance-group.jpg" alt="Penari Minangkabau UKS" />
          <span>
            Budaya menjadi akar.
            <br />
            Digital membuka ruang.
          </span>
        </div>
        <div>
          <SectionTitle accent="Kami">Visi</SectionTitle>
          <p>{profile.vision}</p>
          <div className="mission-quote">
            <span>MISI KAMI</span>
            <blockquote style={{ whiteSpace: "pre-line" }}>{profile.mission}</blockquote>
          </div>
        </div>
      </section>

      <section className="values section-pad">
        <SectionTitle center accent="Kami">
          Nilai Utama
        </SectionTitle>
        <div className="value-grid three">
          {CORE_VALUES.map((value) => (
            <article key={value.title}>
              <div className="value-icon">
                <Icon name={value.icon} size={27} />
              </div>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
