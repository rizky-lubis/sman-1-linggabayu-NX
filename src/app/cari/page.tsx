import Link from "next/link";
import { media } from "@/data/media";
import { profile } from "@/data/profile";
import { publishedPosts } from "@/data/news";
export const metadata = { title: "Cari informasi", robots: { index: false } };
type Result = { title: string; href: string; group: string; text: string };
async function search(q: string) {
  const s = await profile(),
    m = await media();
  const rows: Result[] = [];
  const add = (
    group: string,
    href: string,
    title: string,
    ...fields: string[]
  ) => rows.push({ title, href, group, text: fields.join(" ") });
  add(
    "Sekolah",
    "/profil",
    "Profil sekolah",
    s.description,
    s.name,
    s.npsn,
    "akreditasi",
    s.akreditasi,
  );
  add(
    "Sekolah",
    "/profil/sambutan",
    "Sambutan kepala sekolah",
    s.principal,
    s.welcome,
  );
  add("Sekolah", "/profil/sejarah", "Sejarah sekolah", s.history);
  add("Sekolah", "/profil/visi-misi", "Visi dan misi", s.visi, s.misi);
  add(
    "Layanan",
    "/kontak",
    "Hubungi sekolah",
    s.address,
    s.email,
    "alamat lokasi kontak email peta",
  );
  add(
    "Layanan",
    "/ppdb",
    "Penerimaan murid baru",
    "pendaftaran siswa SPMB PPDB jadwal persyaratan",
  );
  for (const [href, title] of [
    ["/guru", "Guru dan tenaga kependidikan"],
    ["/fasilitas", "Fasilitas sekolah"],
    ["/prestasi", "Prestasi siswa"],
    ["/ekstrakurikuler", "Ekstrakurikuler"],
    ["/galeri", "Galeri kegiatan"],
  ])
    add("Direktori", href, title);
  for (const p of await publishedPosts())
    add(p.category, "/berita/" + p.slug, p.title, p.body);
  for (const p of m.staff ?? [])
    add(
      p.group,
      "/guru?q=" + encodeURIComponent(p.name.slice(0, 100)),
      p.name,
      p.position,
      p.subject,
    );
  for (const p of m.facilities ?? [])
    add("Fasilitas", "/fasilitas#" + p.id, p.name, p.description);
  for (const p of m.achievements ?? [])
    add(
      "Prestasi",
      "/prestasi?q=" + encodeURIComponent(p.competition.slice(0, 100)),
      p.competition + " · " + p.student,
      p.level,
      p.rank,
      p.date,
    );
  for (const p of m.clubs ?? [])
    add(
      "Ekstrakurikuler",
      "/ekstrakurikuler?q=" + encodeURIComponent(p.name.slice(0, 100)),
      p.name,
      p.description,
      p.advisor,
      p.schedule,
    );
  for (const p of m.photos)
    add("Galeri", "/galeri#" + p.id, p.title, p.category, p.date);
  const norm = (x: string) => x.toLocaleLowerCase("id");
  const words = norm(q).split(/\s+/);
  return rows
    .filter((r) => {
      const hay = norm([r.group, r.title, r.text].join(" "));
      return words.every((w) => hay.includes(w));
    })
    .sort(
      (a, b) =>
        Number(norm(b.title).includes(norm(q))) -
        Number(norm(a.title).includes(norm(q))),
    );
}
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const q = String((await searchParams).q ?? "")
    .trim()
    .slice(0, 100);
  const results = q ? await search(q) : [];
  return (
    <section className="paper siteSearch">
      <h1>Cari informasi</h1>
      <form action="/cari" role="search" className="actions" key={q}>
        <input
          type="search"
          aria-label="Kata kunci"
          name="q"
          placeholder="Cari guru, berita, kegiatan…"
          defaultValue={q}
          maxLength={100}
          required
        />
        <button>Cari</button>
      </form>
      {q && (
        <p role="status">
          {results.length
            ? results.length + " hasil untuk"
            : "Tidak ada hasil untuk"}{" "}
          “{q}”
        </p>
      )}
      {!results.length && (
        <>
          <h2>Jelajahi sekolah</h2>
          <div className="actions">
            {["SPMB", "Guru", "Prestasi", "Pramuka", "Fasilitas"].map((t) => (
              <Link key={t} className="button secondary" href={"/cari?q=" + t}>
                {t}
              </Link>
            ))}
          </div>
        </>
      )}
      {results.map((r) => (
        <Link href={r.href} key={r.href + r.title} className="row">
          <span>
            <small>{r.group}</small>
            <strong>{r.title}</strong>
          </span>
          <b aria-hidden>→</b>
        </Link>
      ))}
    </section>
  );
}
