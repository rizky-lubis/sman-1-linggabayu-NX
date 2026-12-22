import Image from "next/image";
import { media } from "@/data/media";
import { photoUrl } from "@/data/photos";
import Link from "next/link";
import { dateLabel, type Post } from "@/data/news";
export async function List({ posts }: { posts: Post[] }) {
  const photos = new Set((await media()).photos.map((p) => p.id));
  return posts.length ? (
    posts.map((p) => (
      <Link className="row" href={"/berita/" + p.slug} key={p.slug}>
        {p.photoId && photos.has(p.photoId) && (
          <Image
            className="newsThumb"
            width={140}
            height={100}
            unoptimized
            alt=""
            src={photoUrl(p.photoId, true) + "?w=360"}
          />
        )}
        <span style={{ flex: 1 }}>
          <small>{p.category}</small>{" "}
          <time dateTime={p.date}>{dateLabel(p.date)}</time>
          <strong>{p.title}</strong>
        </span>
        <b aria-hidden>→</b>
      </Link>
    ))
  ) : (
    <p>Belum ada tulisan untuk ditampilkan.</p>
  );
}
