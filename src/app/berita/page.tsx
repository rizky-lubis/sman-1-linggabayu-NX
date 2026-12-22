import NewsFeed from "./NewsFeed";
import SchoolPage from "@/components/SchoolPage";
import { publishedPosts } from "@/data/news";
import Link from "next/link";
export const metadata = { title: "Berita dan pengumuman" };
export default async function News({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; jenis?: string }>;
}) {
  const params = await searchParams;
  const q = String(params.q ?? "")
    .trim()
    .slice(0, 100);
  const jenis = [
    "Berita",
    "Pengumuman",
    "Prestasi",
    "Ekstrakurikuler",
  ].includes(String(params.jenis))
    ? String(params.jenis)
    : "";
  const posts = (await publishedPosts()).filter(
    (p) =>
      (!jenis || p.category === jenis) &&
      (p.title + " " + p.body).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <SchoolPage title="Berita dan pengumuman">
      <form action="/berita" className="actions staffSearch" key={q + jenis}>
        <input
          aria-label="Kata kunci"
          maxLength={100}
          name="q"
          type="search"
          placeholder="Cari informasi…"
          defaultValue={q}
        />
        <select name="jenis" aria-label="Kategori" defaultValue={jenis}>
          <option value="">Semua kategori</option>
          <option>Pengumuman</option>
          <option>Prestasi</option>
          <option>Ekstrakurikuler</option>
          <option>Berita</option>
        </select>
        <button>Cari</button>
        {(jenis || q) && <Link href="/berita">Atur ulang</Link>}
      </form>
      {posts.length ? (
        <NewsFeed posts={posts} />
      ) : (
        <div className="emptyGallery">
          {q || jenis
            ? "Tidak ada tulisan yang cocok. Coba kata kunci atau kategori lain."
            : "Belum ada tulisan untuk ditampilkan."}
        </div>
      )}
    </SchoolPage>
  );
}
