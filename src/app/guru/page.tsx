import SchoolPage from "@/components/SchoolPage";
import styles from "../profil/profile.module.css";
import { profile } from "@/data/profile";
import CampusPhoto from "@/components/CampusPhoto";
import Link from "next/link";
import { filterStaff, Search, Portrait, type Query } from "@/components/Staff";
export const metadata = { title: "Guru dan Tenaga Kependidikan" };
export default async function Directory({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const { all, results, q, group } = await filterStaff(await searchParams);
  return (
    <SchoolPage title="Guru dan Tenaga Kependidikan" back="/profil">
      <section className={styles.vision}>
        <div className={styles.statement}>
          <h2>Direktori sekolah</h2>
          <p>{(await profile()).name}</p>
          {all.length > 0 && (
            <div className="staffNumbers">
              {["Guru", "Tenaga Kependidikan"].map((label) => (
                <Link
                  href={"/guru?jenis=" + encodeURIComponent(label) + "#daftar"}
                  key={label}
                >
                  <b>{all.filter((person) => person.group === label).length}</b>
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>
        <CampusPhoto section="staff" />
      </section>
      <div className="directory" id="daftar">
        {all.length ? (
          <>
            <Search q={q} group={group} />
            {!results.length && (
              <p>
                Tidak ada data yang cocok. Coba kata kunci atau kategori lain.
              </p>
            )}
            {["Guru", "Tenaga Kependidikan"].map((type) => {
              const rows = results.filter((m) => m.group === type);
              if (!rows.length) return null;
              return (
                <section className="staffGroup" key={type}>
                  <h2>
                    {type} <span>({rows.length})</span>
                  </h2>
                  <div className="staffGrid">
                    {rows.map((m) => (
                      <article key={m.id}>
                        <Portrait member={m} />
                        <div className="staffInfo">
                          <h3>{m.name}</h3>
                          <p>{m.position}</p>
                          {m.subject && (
                            <div>
                              <small>Mata pelajaran</small>
                              <br />
                              {m.subject}
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </>
        ) : (
          <div className="emptyGallery">
            <p>Daftar guru dan tenaga kependidikan belum diterbitkan.</p>
            <Link href="/kontak">Hubungi sekolah →</Link>
          </div>
        )}
      </div>
    </SchoolPage>
  );
}
