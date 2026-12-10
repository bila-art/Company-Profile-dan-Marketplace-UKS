import type { Metadata } from "next";
import { Caveat, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import HideOnAuth from "@/components/layout/HideOnAuth";
import Navbar from "@/components/layout/Navbar";
import NavbarSession from "@/components/layout/NavbarSession";
import Footer from "@/components/layout/Footer";
import { getOrgProfile } from "@/services/ContentService";
import "./globals.css";

// Font dari desain Figma. next/font mengunduh font saat build,
// jadi pengunjung tidak perlu memuat font dari Google Fonts.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "UKS Politeknik Negeri Padang",
    template: "%s | UKS PNP", // contoh judul tab: "Tentang Kami | UKS PNP"
  },
  description:
    "Company profile dan marketplace karya seni UKM Seni (UKS) Politeknik Negeri Padang. UKS, satu keluarga.",
};

// Layout utama: membungkus SEMUA halaman dengan Navbar dan Footer
export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Data kontak di Footer diambil dari tabel org_profile
  const profile = await getOrgProfile();

  return (
    <html lang="id" className={`${jakarta.variable} ${caveat.variable}`} data-scroll-behavior="smooth">
      <body>
        <div className="app">
          {/* HideOnAuth membaca alamat halaman. Di halaman dinamis (mis. /koleksi/[id])
              alamatnya baru diketahui saat request, jadi dibungkus Suspense */}
          <Suspense>
            <HideOnAuth>
              {/* Sesi dibaca saat request. Sambil menunggu, tampil Navbar tanpa login */}
              <Suspense fallback={<Navbar user={null} />}>
                <NavbarSession />
              </Suspense>
            </HideOnAuth>
          </Suspense>
          {children}
          <Suspense>
            <HideOnAuth>
              <Footer profile={profile} />
            </HideOnAuth>
          </Suspense>
        </div>
      </body>
    </html>
  );
}
