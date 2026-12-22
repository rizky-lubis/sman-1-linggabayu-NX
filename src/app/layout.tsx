import Counter from "@/components/Counter";
import { Motion } from "@/components/Experience";
import "./globals.css";
import "./enhancements.css";
import "./office.css";
import "./identity.css";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { profile } from "@/data/profile";
import { media } from "@/data/media";
import { photoUrl, defaults } from "@/data/photos";
export const dynamic = "force-dynamic";
function logoUrl() {
  const logo = media().logo;
  return logo ? photoUrl(logo) : defaults.logo;
}
export function generateMetadata() {
  const s = profile();
  return {
    title: {
      default: s.name + " | " + s.region,
      template: "%s | " + s.name,
    },
    description:
      "Profil, pengumuman, berita, dan informasi penerimaan murid baru " +
      s.name +
      ", " +
      s.region +
      ".",
    icons: { icon: logoUrl() },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) {
  const logo = logoUrl(),
    school = profile();
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{const theme=localStorage.getItem("school-theme");if(theme==="light"||theme==="dark")document.documentElement.dataset.theme=theme}catch{}',
          }}
        />
      </head>
      <body>
        <a className="skip" href="#isi">
          Lewati navigasi
        </a>
        <Navbar logo={logo} name={school.name} region={school.region} />
        <Counter />
        <Motion />
        <main id="isi">{children}</main>
        <Footer logo={logo} />
      </body>
    </html>
  );
}
