import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { toInstagramLink } from "@/lib/utils/socialLinks";
import type { OrgProfile } from "@/lib/types/content";
import { NAV_LINKS } from "./navLinks";

type FooterProps = {
  profile: OrgProfile; // data kontak diambil dari tabel org_profile
};

export default function Footer({ profile }: FooterProps) {
  const instagramLink = toInstagramLink(profile.instagram);

  return (
    <footer>
      <div className="footer-main">
        <div className="footer-brand">
          <Logo light transparent />
          <p>{profile.name}. Dengan seni, berpikir akademis, bertindak profesional.</p>
          {instagramLink && (
            <div className="socials">
              <a href={instagramLink} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <Icon name="instagram" size={19} />
              </a>
            </div>
          )}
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
