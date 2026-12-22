import Image from "next/image";
import { photoUrl } from "@/data/photos";
import { dateLabel } from "@/data/news";
import type { Achievement, facilities, clubs } from "@/data/media";
import styles from "@/app/profil/profile.module.css";
type Listing =
  | Awaited<ReturnType<typeof facilities>>[number]
  | Awaited<ReturnType<typeof clubs>>[number]
  | Achievement;
function Details({ item }: { item: Listing }) {
  if ("competition" in item)
    return (
      <>
        <strong className="placeBadge">
          <svg
            width="18"
            height="18"
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          >
            <path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H2q0 7 6 7m9-7h5q0 7-6 7m-4 3v6m-5 0h10" />
          </svg>
          {item.rank}
        </strong>
        <h2>{item.competition}</h2>
        <p>{item.student}</p>
        <div className="resultMeta">
          <strong>{item.level}</strong>
          <time dateTime={item.date}>{dateLabel(item.date)}</time>
        </div>
      </>
    );
  return (
    <>
      <h2>{item.name}</h2>
      <p>{item.description}</p>
      {"advisor" in item && (
        <dl className="activityFacts">
          <div>
            <dt>Pembina</dt>
            <dd>{item.advisor}</dd>
          </div>
          <div>
            <dt>Jadwal kegiatan</dt>
            <dd>{item.schedule}</dd>
          </div>
        </dl>
      )}
    </>
  );
}
export default function SchoolCollection({ items }: { items: Listing[] }) {
  return (
    <div className="schoolCollection">
      {items.map((item, index) => {
        const label =
          "competition" in item
            ? item.competition + " — " + item.student
            : item.name;
        return (
          <article
            id={item.id}
            key={item.id}
            className={index === 0 ? styles.vision : undefined}
          >
            <a
              className="facilityPhoto"
              href={photoUrl(item.image)}
              target="_blank"
              rel="noopener"
              aria-label={"Buka foto " + label + " di tab baru"}
            >
              <Image
                fill
                unoptimized
                src={photoUrl(item.image, true)}
                alt={label}
                loading={index === 0 ? "eager" : "lazy"}
              />
              <span aria-hidden>↗</span>
            </a>
            <div className="listingInfo">
              <Details item={item} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
