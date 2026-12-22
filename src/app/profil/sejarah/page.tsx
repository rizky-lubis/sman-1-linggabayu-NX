import CampusPhoto from "@/components/CampusPhoto";
import Link from "next/link";
import { profile } from "@/data/profile";
import styles from "../profile.module.css";
export const metadata = { title: "Sejarah sekolah" };
export default async function Page() {
  const { history, name } = await profile();
  const entries = history
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .filter(Boolean)
    .map((text, index) => {
      const match = /^(\d{4}(?:\s*[–/-]\s*\d{4})?)\s*\r?\n([\s\S]+)/.exec(text);
      return {
        year: match?.[1],
        body: match?.[2] ?? text,
        id: "catatan-" + (index + 1),
      };
    });
  const dated = entries.filter((item) => item.year);
  return (
    <article className={"wrap " + styles.page}>
      <div className={styles.intro}>
        <Link href="/profil">← Profil sekolah</Link>
        <h1>Sejarah sekolah</h1>
      </div>
      <section className={styles.vision}>
        <div className={styles.statement}>
          <h2>Arsip sekolah</h2>
          <p>{name}</p>
          {dated.length > 0 && (
            <div
              className={styles.years}
              role="group"
              aria-label="Lompat ke tahun"
            >
              {dated.map((item) => (
                <a key={item.id} href={"#" + item.id}>
                  {item.year}
                </a>
              ))}
            </div>
          )}
        </div>
        <CampusPhoto section="history" />
      </section>
      {entries.length ? (
        <div data-history="" className={styles.timeline}>
          {entries.map((item) => (
            <div key={item.id} id={item.id} tabIndex={-1}>
              {item.year && <h2>{item.year}</h2>}
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      ) : (
        <p>
          Arsip sejarah sekolah belum tersedia di situs ini. Alumni yang
          memiliki dokumentasi atau catatan sejarah dapat{" "}
          <Link href="/kontak">menghubungi sekolah</Link> untuk membantu
          melengkapinya.
        </p>
      )}
    </article>
  );
}
