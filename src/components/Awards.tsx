import Image from "next/image";
import Link from "next/link";
import { achievements, type Achievement } from "@/data/media";
import { photoUrl } from "@/data/photos";
import { dateLabel } from "@/data/news";

export async function LatestAwards() {
  const items = (await achievements()).slice(0, 3);
  if (!items.length) return null;
  return (
    <section className="wrap stories">
      <small>Pencapaian</small>
      <div className="heading">
        <h2>Prestasi siswa</h2>
        <Link href="/prestasi">Semua prestasi →</Link>
      </div>
      <Awards items={items} />
    </section>
  );
}
export function Awards({ items }: { items: Achievement[] }) {
  return (
    <div className="facilityGrid awards">
      {items.map((item) => (
        <article key={item.id}>
          <a
            className="facilityPhoto"
            href={photoUrl(item.image)}
            target="_blank"
            rel="noopener"
            aria-label={"Buka foto " + item.student + " di tab baru"}
          >
            <Image
              unoptimized
              fill
              src={photoUrl(item.image, true)}
              alt={item.student + " — " + item.competition}
            />
            <span aria-hidden>↗</span>
          </a>
          <div className="facilityText">
            <strong className="rank">{item.rank}</strong>
            <h3>{item.competition}</h3>
            <p>{item.student}</p>
            <div className="awardMeta">
              <strong>{item.level}</strong>
              <time dateTime={item.date}>{dateLabel(item.date)}</time>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
