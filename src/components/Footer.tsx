import { Theme } from "./Experience";
import Crest from "./Crest";
import Link from "next/link";
import { profile } from "@/data/profile";
export default async function Footer({ logo }: { logo: string }) {
  const s = await profile();
  return (
    <footer>
      <div className="wrap foot">
        <div>
          <div className="footerBrand">
            <Crest src={logo} />
            <div>
              <strong>{s.name}</strong>
              <p>{s.motto}</p>
            </div>
          </div>
          <p>{s.address}</p>
        </div>
        <div>
          <strong>Navigasi</strong>
          <Link href="/profil">Profil sekolah</Link>
          <Link href="/prestasi">Prestasi siswa</Link>
          <Link href="/ekstrakurikuler">Ekstrakurikuler</Link>
          <Link href="/fasilitas">Fasilitas sekolah</Link>
          <Link href="/guru">Guru dan tenaga kependidikan</Link>
          <Link href="/berita">Berita</Link>
          <Link href="/agenda">Agenda sekolah</Link>
          <Link href="/galeri">Galeri</Link>
          <Link href="/ppdb">SPMB</Link>
        </div>
        <div>
          <strong>Kontak</strong>
          <a href={"mailto:" + s.email}>{s.email}</a>
          <Link href="/kontak">Petunjuk arah</Link>
          <Theme />
        </div>
      </div>
      <div className="wrap legal">
        <span>
          © {new Date().getFullYear()} {s.name}
        </span>
        <Link href="/kebijakan-privasi">Privasi</Link>
        <Link href="/syarat-ketentuan">Ketentuan</Link>
        <Link href="/admin" prefetch={false}>
          Pengelola
        </Link>
      </div>
    </footer>
  );
}
