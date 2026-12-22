import CampusPhoto from "@/components/CampusPhoto";
import Principal from "@/components/Principal";
import SchoolPage from "@/components/SchoolPage";
import Link from "next/link";
import { profile } from "@/data/profile";
import styles from "./profile.module.css";
export const metadata = { title: "Profil sekolah" };
export default async function Page() {
  const s = await profile();
  return (
    <SchoolPage title="Profil sekolah">
      <section className={styles.vision}>
        <div className={styles.statement}>
          <h2>{s.region}</h2>
          <p>{s.name}</p>
          <div className={styles.schoolName}>{s.address}</div>
          <div className={styles.years}>
            <Link href="/profil/visi-misi">Visi dan misi</Link>
            <Link href="/profil/sejarah">Sejarah sekolah</Link>
          </div>
        </div>
        <CampusPhoto section="about" />
      </section>
      <div className="profileColumns">
        <section>
          <h2>Tentang sekolah</h2>
          <p className="proseProfile">{s.description}</p>
          <Principal name={s.principal} summary />
        </section>
        <section>
          <h2>Identitas sekolah</h2>
          <dl>
            {Object.entries({
              NPSN: s.npsn,
              Akreditasi: s.akreditasi,
              Naungan: s.naungan,
              "Luas tanah": s.luasTanah,
            }).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <a
            href={
              "https://referensi.data.kemendikdasmen.go.id/tabs.php?npsn=" +
              s.npsn
            }
          >
            Data Kemendikdasmen ↗
          </a>
        </section>
      </div>
      <div className={styles.links}>
        <Link href="/guru">Guru dan tenaga kependidikan →</Link>
        <Link href="/fasilitas">Fasilitas sekolah →</Link>
        <Link href="/kontak">Lokasi dan kontak →</Link>
      </div>
    </SchoolPage>
  );
}
