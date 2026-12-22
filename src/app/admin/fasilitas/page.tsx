import Notice from "@/app/admin/Notice";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../actions";
import { Picker, Submit } from "../media/Picker";
import { facilities } from "@/data/media";
import { photoUrl } from "@/data/photos";
import { updateFacility } from "./actions";

export const metadata = {
  title: "Kelola fasilitas sekolah",
  robots: { index: false, follow: false },
};
const messages: Record<string, string> = {
  added: "Fasilitas sudah terbit di situs.",
  edited: "Perubahan sudah disimpan.",
  deleted: "Fasilitas dan fotonya sudah dihapus.",
  conflict: "Data sudah diubah atau dihapus. Periksa kembali daftar fasilitas.",
  confirm: "Centang konfirmasi sebelum menghapus.",
  invalid: "Periksa nama dan deskripsi fasilitas.",
  image: "Pilih satu foto JPG, PNG atau WebP statis hingga 50 megapiksel.",
  size: "Ukuran foto melebihi 8 MB.",
  disk: "Penyimpanan gagal. Periksa ruang dan izin penyimpanan server.",
};
export default async function ManageFacilities({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; status?: string }>;
}) {
  if (!(await authorized())) redirect("/admin");
  const { edit, status } = await searchParams;
  const list = await facilities();
  const selected = list.find((f) => f.id === edit);
  return (
    <section className="paper manage facilityAdmin">
      <Link href="/admin">← Pengelola sekolah</Link>
      <h1>Fasilitas sekolah</h1>
      <div className="actions">
        <Link href="/fasilitas" target="_blank">
          Lihat halaman publik ↗
        </Link>
        <Link href="#daftar">Daftar fasilitas ({list.length}) ↓</Link>
      </div>
      {status && Object.hasOwn(messages, status) && (
        <Notice key={status} status={status}>
          {messages[status]}
        </Notice>
      )}
      {edit && !selected ? (
        <p>
          Fasilitas tidak ditemukan.{" "}
          <Link href="/admin/fasilitas">Kembali</Link>
        </p>
      ) : (
        <>
          <h2>{selected ? "Edit fasilitas" : "Tambah fasilitas"}</h2>
          <form
            action={updateFacility}
            key={selected?.version ?? "new"}
            className="facilityForm"
          >
            <input type="hidden" name="action" value="save" />
            <input type="hidden" name="id" value={selected?.id ?? ""} />
            <input
              type="hidden"
              name="version"
              value={selected?.version ?? ""}
            />
            <label>
              Nama fasilitas
              <input
                name="name"
                required
                maxLength={120}
                defaultValue={selected?.name}
              />
            </label>
            <label>
              Deskripsi fasilitas
              <textarea
                name="description"
                required
                rows={6}
                maxLength={3000}
                defaultValue={selected?.description}
              />
            </label>
            <Picker
              kind="photo"
              current={selected ? photoUrl(selected.image, true) : undefined}
            />
            <p>
              Gunakan foto horizontal JPG, PNG atau WebP hingga 8 MB.{" "}
              {selected
                ? "Biarkan pilihan berkas kosong untuk mempertahankan foto lama."
                : "Foto dan keterangan akan langsung tampil di situs."}
            </p>
            <div className="actions">
              <Submit
                text={selected ? "Simpan perubahan" : "Tambah dan terbitkan"}
              />
              {selected && <Link href="/admin/fasilitas">Batal</Link>}
            </div>
          </form>
        </>
      )}
      <h2 id="daftar">Daftar fasilitas</h2>
      {!list.length && <p>Belum ada fasilitas yang ditambahkan.</p>}
      {list.map((f) => (
        <section className="photoEntry facilityEntry" key={f.version}>
          <Image
            src={photoUrl(f.image, true)}
            alt={f.name}
            width={144}
            height={104}
            unoptimized
          />
          <div>
            <h3>{f.name}</h3>
            <p>{f.description}</p>
            <Link href={"/admin/fasilitas?edit=" + f.id}>Edit</Link>
            <details>
              <summary>Hapus</summary>
              <form action={updateFacility}>
                <input type="hidden" name="id" value={f.id} />
                <input type="hidden" name="version" value={f.version} />
                <input type="hidden" name="action" value="delete" />
                <label className="check">
                  <input type="checkbox" required name="confirm" value="yes" />
                  Hapus permanen {f.name} beserta fotonya
                </label>
                <Submit text="Ya, hapus fasilitas" />
              </form>
            </details>
          </div>
        </section>
      ))}
    </section>
  );
}
