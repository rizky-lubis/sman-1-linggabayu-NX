import Link from "next/link";
import Image from "next/image";
import { media } from "@/data/media";
import { photoUrl } from "@/data/photos";
import { dateLabel, type Post } from "@/data/news";
import styles from "../profil/profile.module.css";
export default async function NewsFeed({ posts }: { posts: Post[] }) {
  const photos = new Set((await media()).photos.map((p) => p.id));
  const [lead, ...rest] = posts;
  if (!lead)
    return (
      <div className="emptyGallery">Belum ada tulisan untuk ditampilkan.</div>
    );
  return (
    <>
      <Link
        className={styles.vision + " headlineLink"}
        href={"/berita/" + lead.slug}
      >
        <div className={styles.statement}>
          <small className="newsKicker">{lead.category}</small>
          <h2 className="leadTitle">{lead.title}</h2>
          <time dateTime={lead.date}>{dateLabel(lead.date)}</time>
          <span className="readMore">Baca selengkapnya →</span>
        </div>
        {lead.photoId && photos.has(lead.photoId) && (
          <div className="leadImage">
            <Image
              unoptimized
              fill
              loading="eager"
              alt=""
              src={photoUrl(lead.photoId, true)}
            />
          </div>
        )}
      </Link>
      {rest.length > 0 && (
        <div className="moreNews">
          {rest.map((post) => (
            <Link key={post.slug} href={"/berita/" + post.slug}>
              <div>
                <small>{post.category}</small>
                <time dateTime={post.date}>{dateLabel(post.date)}</time>
                <h2>{post.title}</h2>
                <p>{post.body.replace(/\s+/g, " ").slice(0, 260)}</p>
              </div>
              {post.photoId && photos.has(post.photoId) && (
                <Image
                  width={170}
                  height={114}
                  alt=""
                  unoptimized
                  src={photoUrl(post.photoId, true) + "?w=360"}
                />
              )}
              <span aria-hidden>→</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
