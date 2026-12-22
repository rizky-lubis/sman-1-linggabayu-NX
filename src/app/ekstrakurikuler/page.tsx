import SchoolPage from "@/components/SchoolPage";
import SchoolCollection from "@/components/SchoolCollection";

import Link from "next/link";
import { clubs } from "@/data/media";

export const metadata = { title: "Ekstrakurikuler" };
export default async function Activities({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const q = String((await searchParams).q ?? "")
    .trim()
    .slice(0, 100);
  const all = await clubs();
  const items = all.filter((item) =>
    [item.name, item.advisor, item.schedule]
      .join(" ")
      .toLocaleLowerCase("id")
      .includes(q.toLocaleLowerCase("id")),
  );
  return (
    <SchoolPage title="Ekstrakurikuler" news="Ekstrakurikuler">
      {all.length > 0 && (
        <form action="/ekstrakurikuler" className="actions staffSearch" key={q}>
          <input
            type="search"
            name="q"
            aria-label="Cari kegiatan, pembina, atau jadwal"
            placeholder="Kegiatan, pembina, jadwal"
            defaultValue={q}
            maxLength={100}
          />
          <button>Cari</button>
          {q && <Link href="/ekstrakurikuler">Atur ulang</Link>}
        </form>
      )}
      {items.length ? (
        <SchoolCollection items={items} />
      ) : (
        <div className="emptyGallery">
          {all.length ? (
            <p>Tidak ada kegiatan yang cocok. Coba kata kunci lain.</p>
          ) : (
            <>
              <p>Daftar ekstrakurikuler belum diterbitkan.</p>
              <Link href="/kontak">Hubungi sekolah →</Link>
            </>
          )}
        </div>
      )}
    </SchoolPage>
  );
}
