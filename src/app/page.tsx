import { events, today } from "@/data/office";
import CampusSlides from "@/components/CampusSlides";
import { LatestAwards } from "@/components/Awards";
import Gallery from "@/components/Gallery";
import { media } from "@/data/media";
import { photoUrl, defaults } from "@/data/photos";
import Link from "next/link";
import Image from "next/image";
import { publishedPosts, dateLabel, type Post } from "@/data/news";
import { profile } from "@/data/profile";
export const dynamic = "force-dynamic";

function Stories({
  livePhotos,
  posts,
  students = false,
}: {
  posts: Post[];
  livePhotos: Set<string>;
  students?: boolean;
}) {
  if (!posts.length) return null;

  const cover = (p: Post) =>
    p.photoId && livePhotos.has(p.photoId) ? photoUrl(p.photoId, true) : null;
  const featured = cover(posts[0]);
  return (
    <section className="stories wrap">
      <small>{students ? "Pojok siswa" : "Kabar sekolah"}</small>
      <div className="heading">
        <h2>{students ? "Cerita siswa" : "Berita dan pengumuman"}</h2>
        <Link href="/berita">Lihat semua →</Link>
      </div>
      <div className={featured && posts.length > 1 ? "headlines" : "cards"}>
        {posts.slice(0, 3).map((p, i) => (
          <Link className="story" key={p.slug} href={"/berita/" + p.slug}>
            {featured && posts.length > 1 && cover(p) && (
              <Image
                className="storyCover"
                width={800}
                height={460}
                unoptimized
                src={cover(p)! + (i === 0 ? "" : "?w=360")}
                alt=""
              />
            )}
            <div className="storyText" data-lead={i === 0}>
              <div>
                <small>{p.category}</small>
                <time dateTime={p.date}>{dateLabel(p.date)}</time>
              </div>
              <h3>{p.title}</h3>
              <p>{p.body.slice(0, 240)}</p>
              <strong>Baca selengkapnya →</strong>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
export default async function Home() {
  const upcoming = (await events()).find((e) => e.date >= today());
  const posts = await publishedPosts();
  const s = await profile();
  const { hero, photos, about } = await media();
  const livePhotos = new Set(photos.map((p) => p.id));
  const student = (p: Post) =>
    p.category === "Prestasi" || p.category === "Ekstrakurikuler";
  return (
    <>
      <section className="hero">
        <CampusSlides
          slides={[
            { src: hero ? photoUrl(hero) : defaults.hero, title: s.name },
            ...photos
              .slice(0, 3)
              .map((p) => ({ src: photoUrl(p.id), title: p.title })),
          ]}
        />
        <div className="welcome wrap">
          <div className="location">
            {s.village} · {s.region}
          </div>
          <h1>
            <span>Selamat datang di</span>
            <strong style={{ fontWeight: "inherit" }}>{s.name}</strong>
          </h1>
          <p className="motto">{s.motto}</p>
          <div className="actions">
            <Link className="button gold" href="/profil">
              Profil sekolah <span aria-hidden>→</span>
            </Link>
            <Link className="button outline" href="/berita">
              Lihat berita
            </Link>
          </div>
        </div>
      </section>
      <div
        role="navigation"
        className="quickLinks wrap"
        aria-label="Akses cepat"
      >
        {[
          [
            "/guru",
            "Guru & staf",
            "M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M16 4a4 4 0 0 1 0 7m2 3a4 4 0 0 1 3 4v2",
          ],
          [
            "/fasilitas",
            "Fasilitas",
            "M2 21h20M5 21V9l7-6 7 6v12M10 21v-6h4v6m-3-11h2",
          ],
          [
            "/prestasi",
            "Prestasi",
            "M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v2a5 5 0 0 0 4 5m10-7h4v2a5 5 0 0 1-4 5m-5 3v6M8 21h8",
          ],
          [
            "/galeri",
            "Galeri",
            "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 17l5-5 4 4 4-5 5 6M15 8h.1",
          ],
        ].map(([href, label, d]) => (
          <Link href={href} key={href}>
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={d} />
            </svg>
            {label}
          </Link>
        ))}
      </div>
      <section id="tentang" className="wrap about">
        <figure>
          <Image
            src={about ? photoUrl(about) : "/belajar.webp"}
            fill
            unoptimized
            alt={
              about ? "Profil " + s.name : "Buku dan catatan di meja belajar"
            }
          />
          <figcaption>
            <strong>{s.npsn}</strong>NPSN sekolah
          </figcaption>
        </figure>
        <div>
          <small>Tentang sekolah</small>
          <h2>
            Mengenal <em>{s.name}</em>
          </h2>
          <p className="proseProfile">{s.description}</p>
          <p className="proseProfile">{s.visi}</p>
          <Link className="welcomeLink" href="/profil/sambutan">
            Sambutan kepala sekolah →
          </Link>
          <Link href="/profil/visi-misi">Visi dan misi sekolah →</Link>
        </div>
      </section>
      <Stories
        livePhotos={livePhotos}
        posts={posts.filter((p) => !student(p))}
      />
      <section className="wrap homeAgenda">
        <small>Agenda sekolah</small>
        <strong>
          {upcoming
            ? new Date(upcoming.date).toLocaleDateString("id-ID", {
                dateStyle: "medium",
              }) +
              " · " +
              upcoming.title
            : "Kalender kegiatan sekolah"}
        </strong>
        <Link href="/agenda">Lihat kalender →</Link>
      </section>
      <LatestAwards />
      <Stories livePhotos={livePhotos} posts={posts.filter(student)} students />
      {photos.length > 0 && (
        <section className="stories wrap">
          <small>Momen bersama</small>
          <div className="heading">
            <h2>Galeri kegiatan</h2>
            <Link href="/galeri">Lihat semua foto →</Link>
          </div>
          <Gallery photos={photos.slice(0, 5)} compact />
        </section>
      )}

      <section className="enrol">
        <div className="wrap">
          <small>Informasi SPMB</small>
          <h2>Penerimaan murid baru</h2>
          <p>
            Temukan panduan, persyaratan, dan tautan pendaftaran SMA Negeri di
            Sumatera Utara.
          </p>
          <div className="actions">
            <Link className="button gold" href="/ppdb">
              Panduan SPMB →
            </Link>
            <Link className="button outline" href="/kontak">
              Hubungi kami
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
