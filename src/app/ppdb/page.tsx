import CampusPhoto from "@/components/CampusPhoto";
import SchoolPage from "@/components/SchoolPage";
import Link from "next/link";
import { profile } from "@/data/profile";
import { portal } from "@/data/ppdb";
import styles from "../profil/profile.module.css";
export const metadata = { title: "Penerimaan murid baru" };
const steps = [
  [
    "Periksa jalur dan jadwal",
    "Pilih tahun ajaran dan jalur pendaftaran di portal SPMB Sumatera Utara. Periksa tanggal pendaftaran dan persyaratan tiap jalur.",
  ],
  [
    "Temukan sekolah",
    "Pilih jenjang SMA, lalu cocokkan nama sekolah dan NPSN sebelum menentukan pilihan.",
  ],
  [
    "Unggah dokumen",
    "Ikuti petunjuk di portal provinsi. Simpan bukti pendaftaran untuk memeriksa hasil seleksi.",
  ],
];
export default async function Page() {
  const s = await profile();
  return (
    <SchoolPage title="Penerimaan murid baru">
      <section className={styles.vision + " infoBanner"}>
        <div className={styles.statement}>
          <h2>SPMB Sumatera Utara</h2>
          <p>{s.name}</p>
          <div className={styles.schoolName}>
            Jenjang SMA · NPSN <strong>{s.npsn}</strong>
          </div>
          <a className="button gold" href={portal}>
            Buka portal SPMB Sumut ↗
          </a>
        </div>
        <CampusPhoto section="admissions" />
      </section>
      <div className="serviceColumns">
        <section>
          <h2>Persiapan pendaftaran</h2>
          <ol className="admissionSteps">
            {steps.map(([title, body], i) => (
              <li key={title}>
                <span aria-hidden="true">0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="serviceBox">
          <h2>Jadwal dan persyaratan</h2>
          <p>
            Informasi 2026/2027 tersedia sebagai arsip. Jadwal berikutnya belum
            dimuat di situs sekolah. Periksa tahun ajaran di portal provinsi.
          </p>
          <div className="serviceLinks">
            {[
              [
                "Persyaratan pendaftaran",
                "information/prinsip-dan-persyaratan-spmb",
              ],
              ["Panduan aplikasi", "information/panduan-spmb"],
              ["Hasil seleksi SMA", "hasil-seleksi/sma"],
            ].map(([label, path]) => (
              <a key={path} href={portal + path}>
                {label}
                <span aria-hidden>↗</span>
              </a>
            ))}
          </div>
        </section>
      </div>
      <p className="supportLine">
        Berkas pendaftaran hanya diunggah melalui portal provinsi. Jika
        mengalami kendala, <Link href="/kontak">hubungi sekolah</Link>.
      </p>
    </SchoolPage>
  );
}
