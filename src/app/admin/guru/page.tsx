import Notice from "@/app/admin/Notice";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../actions";
import { Picker, Submit } from "../media/Picker";
import { photoUrl } from "@/data/photos";
import { filterStaff, Search, Portrait, type Query } from "@/components/Staff";
import { updateStaff } from "./actions";

export const metadata = {
  title: "Kelola guru dan tenaga kependidikan",
  robots: { index: false, follow: false },
};
const notices: Record<string, string> = {
  added: "Data sudah ditambahkan dan tampil di situs.",
  edited: "Perubahan sudah disimpan.",
  deleted: "Data dan foto sudah dihapus.",
  invalid: "Periksa nama, jenis, jabatan dan mata pelajaran.",
  choice: "Pilih salah satu, ganti foto atau hapus foto.",
  confirm: "Konfirmasi penghapusan terlebih dahulu.",
  image: "Gunakan JPG, PNG atau WebP statis hingga 50 megapiksel.",
  size: "Ukuran foto melebihi 8 MB.",
  conflict: "Data sudah diubah atau dihapus. Buka kembali data terbaru.",
  disk: "Data gagal disimpan. Periksa izin dan ruang penyimpanan server.",
};
export default async function ManageStaff({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  if (!(await authorized())) redirect("/admin");
  const params = await searchParams;
  const { all, results, q, group } = await filterStaff(params);
  const m = all.find((item) => item.id === params.edit);
  const status = params.status;
  return (
    <section className="paper manage staffAdmin">
      <Link href="/admin">← Pengelola sekolah</Link>
      <h1>Guru dan Tenaga Kependidikan</h1>
      <div className="actions">
        <Link href="/guru" target="_blank">
          Lihat halaman publik ↗
        </Link>
        <Link href="#daftar">Daftar pegawai ({all.length}) ↓</Link>
      </div>
      {status && Object.hasOwn(notices, status) && (
        <Notice key={status} status={status}>
          {notices[status]}
        </Notice>
      )}
      {params.edit && !m ? (
        <p>
          Data tidak ditemukan. <Link href="/admin/guru">Kembali</Link>
        </p>
      ) : (
        <>
          <h2>{m ? "Edit data" : "Tambah data"}</h2>
          <form
            className="staffEditor"
            key={m?.version ?? "new"}
            action={updateStaff}
          >
            <input type="hidden" name="id" value={m?.id ?? ""} />
            <input type="hidden" name="version" value={m?.version ?? ""} />
            <input type="hidden" name="action" value="save" />
            <div>
              <label>
                Jenis pegawai
                <select name="group" defaultValue={m?.group ?? "Guru"}>
                  <option>Guru</option>
                  <option>Tenaga Kependidikan</option>
                </select>
              </label>
              <label>
                Nama lengkap dan gelar
                <input
                  required
                  name="name"
                  maxLength={150}
                  defaultValue={m?.name}
                />
              </label>
              <label>
                Jabatan
                <input
                  required
                  name="position"
                  maxLength={120}
                  defaultValue={m?.position}
                  placeholder="Contoh, Guru atau Kepala Tata Usaha"
                />
              </label>
              <label>
                Mata pelajaran
                <input
                  name="subject"
                  maxLength={200}
                  defaultValue={m?.subject}
                  placeholder="Kosongkan jika tidak mengajar"
                />
              </label>
            </div>
            <div>
              <Picker
                kind="staff"
                current={m?.image ? photoUrl(m.image) : undefined}
              />
              <p>
                JPG, PNG atau WebP hingga 8 MB. Jika belum ada foto, situs
                menampilkan inisial.
              </p>
              {m?.image && (
                <label className="check">
                  <input name="clearPhoto" type="checkbox" value="yes" /> Hapus
                  foto saat disimpan
                </label>
              )}
            </div>
            <div>
              <p>
                Data langsung tampil di situs. Pastikan nama dan foto sudah
                diizinkan untuk dipublikasikan.
              </p>
              <div className="actions">
                <Submit
                  text={m ? "Simpan perubahan" : "Tambah dan terbitkan"}
                />
                {m && <Link href="/admin/guru">Batal</Link>}
              </div>
            </div>
          </form>
        </>
      )}
      <h2 id="daftar">Daftar pegawai</h2>
      <Search q={q} group={group} admin />
      {!results.length && (
        <p>
          {all.length
            ? "Tidak ada data yang cocok."
            : "Belum ada pegawai yang ditambahkan."}
        </p>
      )}
      {results.map((row) => (
        <section className="memberRow" key={row.version}>
          <Portrait member={row} />
          <div>
            <small>{row.group}</small>
            <h3>{row.name}</h3>
            {row.position}
            {row.subject && " · " + row.subject}
            <div className="actions">
              <Link href={"/admin/guru?edit=" + row.id}>Edit</Link>
              <details>
                <summary>Hapus</summary>
                <form action={updateStaff}>
                  <input type="hidden" name="action" value="delete" />
                  <input type="hidden" name="id" value={row.id} />
                  <input type="hidden" name="version" value={row.version} />
                  <label className="check">
                    <input
                      type="checkbox"
                      name="confirm"
                      value="yes"
                      required
                    />
                    Hapus permanen data dan foto {row.name}
                  </label>
                  <Submit text="Ya, hapus data" />
                </form>
              </details>
            </div>
          </div>
        </section>
      ))}
    </section>
  );
}
