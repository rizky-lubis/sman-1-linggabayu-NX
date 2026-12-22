import SchoolPage from "@/components/SchoolPage";
import SchoolCollection from "@/components/SchoolCollection";
import Link from "next/link";
import { achievements } from "@/data/media";

export const metadata = { title: "Prestasi siswa" };
export default async function Prestasi({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tahun?: string; tingkat?: string }>;
}) {
  const params = await searchParams;
  const q = String(params.q ?? "")
      .trim()
      .slice(0, 100),
    tahun = String(params.tahun ?? ""),
    tingkat = String(params.tingkat ?? "");
  const all = await achievements();
  const items = all.filter(
    (a) =>
      (!tahun || a.date.slice(0, 4) === tahun) &&
      (!tingkat || a.level === tingkat) &&
      [a.student, a.competition, a.rank, a.level]
        .join(" ")
        .toLocaleLowerCase("id")
        .includes(q.toLocaleLowerCase("id")),
  );
  return (
    <SchoolPage title="Prestasi siswa" news="Prestasi">
      {all.length > 0 && (
        <form
          action="/prestasi"
          className="actions staffSearch awardFilters"
          key={JSON.stringify([q, tahun, tingkat])}
        >
          <input
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            aria-label="Cari siswa atau perlombaan"
            placeholder="Cari siswa atau perlombaan"
          />
          <select name="tahun" aria-label="Tahun" defaultValue={tahun}>
            <option value="">Semua tahun</option>
            {[...new Set(all.map((a) => a.date.slice(0, 4)))].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select
            name="tingkat"
            aria-label="Tingkat perlombaan"
            defaultValue={tingkat}
          >
            <option value="">Semua tingkat</option>
            {[...new Set(all.map((a) => a.level))].sort().map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <button>Cari</button>
          {(q || tahun || tingkat) && <Link href="/prestasi">Atur ulang</Link>}
        </form>
      )}
      {items.length ? (
        <SchoolCollection items={items} />
      ) : (
        <div className="emptyGallery">
          {all.length ? (
            <p>Tidak ada prestasi yang cocok. Coba ubah pencarian.</p>
          ) : (
            <>
              <p>Belum ada prestasi yang diterbitkan.</p>
              <Link href="/kontak">Kirim informasi prestasi ke sekolah →</Link>
            </>
          )}
        </div>
      )}
    </SchoolPage>
  );
}
