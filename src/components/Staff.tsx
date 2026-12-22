import Image from "next/image";
import Link from "next/link";
import { staffList, type Member } from "@/data/media";
import { photoUrl } from "@/data/photos";

export type Query = {
  q?: string;
  jenis?: string;
  edit?: string;
  status?: string;
};
export async function filterStaff(params: Query) {
  const all = await staffList();
  const q = String(params.q ?? "")
    .trim()
    .slice(0, 100);
  const group =
    params.jenis === "Guru" || params.jenis === "Tenaga Kependidikan"
      ? params.jenis
      : "";
  const results = all.filter(
    (m) =>
      (!group || m.group === group) &&
      [m.name, m.position, m.subject]
        .join(" ")
        .toLocaleLowerCase("id")
        .includes(q.toLocaleLowerCase("id")),
  );
  return { all, results, q, group };
}
export function Search({
  q,
  group,
  admin = false,
}: {
  q: string;
  group: string;
  admin?: boolean;
}) {
  const path = admin ? "/admin/guru" : "/guru#daftar";
  return (
    <form className="actions staffSearch" key={q + group} action={path}>
      <input
        type="search"
        name="q"
        aria-label="Cari nama, jabatan atau mata pelajaran"
        placeholder="Nama, jabatan, atau mapel"
        defaultValue={q}
        maxLength={100}
      />
      <select name="jenis" aria-label="Jenis pegawai" defaultValue={group}>
        <option value="">Semua</option>
        <option>Guru</option>
        <option>Tenaga Kependidikan</option>
      </select>
      <button>Cari</button>
      {(q || group) && <Link href={path}>Atur ulang</Link>}
    </form>
  );
}
export function Portrait({ member: m }: { member: Member }) {
  return (
    <div className="staffPortrait">
      {m.image ? (
        <Image
          alt={"Foto " + m.name}
          src={photoUrl(m.image)}
          unoptimized
          fill
        />
      ) : (
        <span aria-hidden>
          {m.name
            .split(",")[0]
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0])
            .join("")
            .toUpperCase()}
        </span>
      )}
    </div>
  );
}
