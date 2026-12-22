import CampusPhoto from "@/components/CampusPhoto";
import SchoolPage from "@/components/SchoolPage";
import { profile } from "@/data/profile";
import Draft from "./Draft";
import styles from "../profil/profile.module.css";
export const metadata = { title: "Hubungi kami" };
export default async function Page() {
  const s = await profile();
  return (
    <SchoolPage title="Hubungi kami">
      <section className={styles.vision + " infoBanner"}>
        <div className={styles.statement}>
          <h2>Lokasi sekolah</h2>
          <p>{s.name}</p>
          <address className={styles.schoolName}>{s.address}</address>
          <a
            className="button gold"
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              s.lat +
              "," +
              s.lng
            }
          >
            Buka Google Maps ↗
          </a>
        </div>
        <CampusPhoto section="hero" />
      </section>
      <div className="serviceColumns contactColumns">
        <div>
          <section>
            <h2>Email sekolah</h2>
            <a className="schoolEmail" href={"mailto:" + s.email}>
              {s.email}
            </a>
          </section>
          <section>
            <h2>Kegiatan di Facebook</h2>
            <div className="serviceLinks">
              {[
                ["OSIS", "100079764558308"],
                ["Pramuka", "100079505067489"],
              ].map(([name, id]) => (
                <a
                  key={id}
                  href={"https://www.facebook.com/profile.php?id=" + id}
                >
                  {name} {s.name}
                  <span aria-hidden>↗</span>
                </a>
              ))}
            </div>
          </section>
        </div>
        <section className="serviceBox">
          <h2>Kirim pesan</h2>
          <Draft email={s.email} />
        </section>
      </div>
    </SchoolPage>
  );
}
