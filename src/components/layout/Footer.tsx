import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { toInstagramLink } from "@/lib/utils/socialLinks";
import type { OrgProfile } from "@/lib/types/content";
import { NAV_LINKS } from "./navLinks";

// Akun media sosial UKS. Instagram diambil dari org_profile (bisa diubah Admin di Pengaturan);
// bila kosong dipakai alamat di bawah. YouTube dan TikTok tidak punya kolom di database, jadi tetap di sini.
const INSTAGRAM_FALLBACK = "https://www.instagram.com/ukspnp";
const YOUTUBE_LINK = "https://www.youtube.com/@UKMSENIPNP";
const TIKTOK_LINK = "https://www.tiktok.com/@ukspnp";

type FooterProps = {
  profile: OrgProfile; // data kontak diambil dari tabel org_profile
};

export default function Footer({ profile }: FooterProps) {
  const socials = [
    { name: "Instagram", icon: "instagram", href: toInstagramLink(profile.instagram) ?? INSTAGRAM_FALLBACK },
    { name: "YouTube", icon: "youtube", href: YOUTUBE_LINK },
    { name: "TikTok", icon: "tiktok", href: TIKTOK_LINK },
  ];

  return (
    <footer>
      <div className="footer-main">
        <div className="footer-brand">
          <Logo light transparent />
          <p>{profile.name}. Dengan seni, berpikir akademis, bertindak profesional.</p>
          <div className="socials">
            {socials.map((social) => (
              <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.name} title={social.name}>
                <Icon name={social.icon} size={19} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4>Tautan Cepat</h4>
          {NAV_LINKS.map((link) => (
            <Link className="footer-link" key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </div>

        <div>
          <h4>Kontak</h4>
          {profile.address && <p>{profile.address}</p>}
          {profile.phone && <p>{profile.phone}</p>}
          {profile.email && <p>{profile.email}</p>}
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 UKS Politeknik Negeri Padang. Hak cipta dilindungi.</span>
        <div className="footer-admin-links">
          <Link className="footer-admin-login" href="/admin/login">
            <Icon name="lock" size={14} /> Login Admin
          </Link>
          <Link href="/syarat-ketentuan">Syarat & Ketentuan</Link>
        </div>
      </div>
    </footer>
  );
}
