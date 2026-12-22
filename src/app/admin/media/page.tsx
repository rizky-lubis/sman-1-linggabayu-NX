import Notice from "@/app/admin/Notice";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { authorized } from "../actions";
import { media } from "@/data/media";
import { categories, photoUrl, defaults } from "@/data/photos";
import { updateMedia } from "./actions";
import { Picker, Submit } from "./Picker";

export const metadata = {
  title: "Kelola foto",
  robots: { index: false, follow: false },
};
const messages: Record<string, string> = {
  saved: "Perubahan sudah tampil di situs.",
  reset: "Gambar bawaan sudah dipulihkan.",
  deleted: "Foto sudah dihapus dari galeri.",
  invalid: "Periksa judul, tanggal kegiatan, kategori, dan konfirmasi.",
  image:
    "Gambar tidak dapat dibaca. Pilih JPG, PNG, atau WebP statis hingga 50 megapiksel.",
  size: "Ukuran gambar melebihi 8 MB.",
  conflict: "Data sudah berubah. Buka kembali halaman sebelum menyimpan.",
  disk: "Gagal menyimpan. Periksa ruang dan izin penyimpanan server.",
};
function Remove({
  kind,
  id,
  version = "",
}: {
  kind: string;
  id: string;
  version?: string;
}) {
  const text = kind === "photo" ? "Hapus foto" : "Pulihkan gambar bawaan";
  return (
    <details>
      <summary>{text}</summary>
      <form action={updateMedia}>
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="action" value="remove" />
        <input type="hidden" name="version" value={version} />
        <label className="check">
          <input type="checkbox" name="confirm" value="yes" required /> Hapus
          permanen gambar yang diunggah
        </label>
        <Submit text={text} />
      </form>
    </details>
  );
}
export default async function Manage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; status?: string }>;
}) {
  if (!(await authorized())) redirect("/admin");
  const { edit, status } = await searchParams;
  const data = await media();
  const selected = data.photos.find((p) => p.id === edit);

  return (
    <section className="paper manage">
      <Link href="/admin">← Pengelola sekolah</Link>
      <h1>Logo, beranda dan galeri</h1>
      {status && Object.hasOwn(messages, status) && (
        <Notice key={status} status={status}>
          {messages[status]}
        </Notice>
      )}
      <p>
        JPG, PNG atau WebP hingga 8 MB per gambar. Gunakan foto yang sudah
        diizinkan untuk publikasi. Gambar baru langsung menggantikan gambar lama
        setelah disimpan.
      </p>
      <div className="actions">
        <Link href="#foto">Tambah foto kegiatan ↓</Link>
        <Link href="/galeri">Lihat galeri →</Link>
      </div>
      <div className="branding">
        {(["logo", "hero"] as const).map((kind) => {
          const id = data[kind];
          return (
            <section key={kind + (id || "")}>
              <h2>{kind === "logo" ? "Logo sekolah" : "Foto beranda"}</h2>
              <p>
                {kind === "logo"
                  ? "Disarankan PNG persegi transparan."
                  : "Gunakan foto lebar dengan objek di tengah."}
              </p>
              <form action={updateMedia}>
                <input type="hidden" name="kind" value={kind} />
                <input type="hidden" name="id" value={id || ""} />
                <input type="hidden" name="action" value="save" />
                <Picker
                  kind={kind}
                  current={id ? photoUrl(id) : defaults[kind]}
                />
                <Submit
                  text={kind === "logo" ? "Simpan logo" : "Simpan foto beranda"}
                />
              </form>
              {id && <Remove kind={kind} id={id} />}
            </section>
          );
        })}
      </div>
      <section id="foto">
        <h2>{selected ? "Sunting foto kegiatan" : "Tambah foto kegiatan"}</h2>
        <form
          action={updateMedia}
          key={selected?.version || data.photos.length}
        >
          <input type="hidden" name="kind" value="photo" />
          <input type="hidden" name="id" value={selected?.id || ""} />
          <input type="hidden" name="version" value={selected?.version || ""} />
          <input type="hidden" name="action" value="save" />
          <Picker
            kind="photo"
            current={selected ? photoUrl(selected.id, true) : undefined}
          />
          <label>
            Judul kegiatan
            <input
              name="title"
              required
              maxLength={110}
              defaultValue={selected?.title}
            />
          </label>
          <label>
            Tanggal kegiatan
            <input
              type="date"
              name="date"
              required
              defaultValue={selected?.date || ""}
            />
          </label>
          <label>
            Kategori
            <select name="category" defaultValue={selected?.category}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <div className="actions">
            <Submit text={selected ? "Simpan perubahan" : "Terbitkan foto"} />
            {selected && <Link href="/admin/media#foto">Batal</Link>}
          </div>
        </form>
      </section>
      <h2>Foto terbit ({data.photos.length})</h2>
      {data.photos.map((p) => (
        <section className="photoEntry" key={p.version}>
          <Image
            src={photoUrl(p.id, true)}
            width={110}
            height={90}
            alt=""
            unoptimized
          />
          <div>
            <strong>{p.title}</strong>
            <br />
            {p.category} · {p.date}
            <br />
            <Link href={"/admin/media?edit=" + p.id + "#foto"}>Sunting</Link>
            <Remove kind="photo" id={p.id} version={p.version} />
          </div>
        </section>
      ))}
    </section>
  );
}
