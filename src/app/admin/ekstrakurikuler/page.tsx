import Notice from "@/app/admin/Notice";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../actions";
import { Picker, Submit } from "../media/Picker";
import { clubs } from "@/data/media";
import { photoUrl } from "@/data/photos";
import { updateClub } from "./actions";

export const metadata = {
  title: "Kelola ekstrakurikuler",
  robots: { index: false, follow: false },
};
const messages: Record<string, string> = {
  added: "Ekstrakurikuler sudah diterbitkan.",
  edited: "Perubahan sudah disimpan.",
  deleted: "Ekstrakurikuler dan fotonya sudah dihapus.",
  conflict: "Data telah berubah. Periksa kembali daftar ekstrakurikuler.",
  confirm: "Konfirmasi penghapusan terlebih dahulu.",
  invalid: "Periksa nama, pembina, jadwal, dan deskripsi kegiatan.",
  image: "Pilih satu foto JPG, PNG atau WebP statis hingga 50 megapiksel.",
  size: "Ukuran foto melebihi 8 MB.",
  disk: "Gagal menyimpan. Periksa ruang dan izin penyimpanan server.",
};
export default async function ManageClubs({
  searchParams,
}: {
  searchParams: Promise<{ draft?: string; edit?: string; status?: string }>;
}) {
  if (!(await authorized())) redirect("/admin");
  const { edit, status, draft } = await searchParams;
  const list = await clubs();
  const selected = list.find((item) => item.id === edit);
  const suggest = !edit && !list.some((c) => /pramuka/i.test(c.name));
  const pramuka = suggest && draft === "pramuka";
  const initial = pramuka
    ? {
        name: "Pramuka",
        advisor: "",
        schedule: "Jumat di lapangan SMA Negeri 1 Lingga Bayu",
        description:
          "Anggota Pramuka tergabung dalam Gugusdepan Mandailing Natal 18.201 dan 18.202, Ambalan Abdul Haris Nasution dan Malahayati. Dalam latihan rutin, siswa belajar sandi Morse dan bekerja sama dalam regu. Kegiatan lainnya meliputi penjelajahan, perkemahan, dan musyawarah ambalan.",
      }
    : selected;
  return (
    <section className="paper manage">
      <Link href="/admin">← Pengelola sekolah</Link>
      <h1>Ekstrakurikuler</h1>
      <div className="actions">
        <Link href="/ekstrakurikuler" target="_blank">
          Lihat halaman publik ↗
        </Link>
        <Link href="#daftar">Daftar kegiatan ({list.length}) ↓</Link>
      </div>
      {suggest && (
        <p>
          {pramuka ? (
            <>
              Draf dari{" "}
              <a
                href="https://www.facebook.com/profile.php?id=100079505067489"
                target="_blank"
                rel="noopener"
              >
                Pramuka Smansa Lingga Bayu
              </a>
              . Periksa{" "}
              <a
                href="https://www.facebook.com/permalink.php?story_fbid=pfbid0XifmU7NXbUa9zmyKzadenhe7VX6WcaYw4FrNAieQnJAVutRDW4MNPU1jbPMUQwQrl&id=100079505067489"
                target="_blank"
                rel="noopener"
              >
                jadwal latihan
              </a>
              .{" "}
              <a
                href="https://www.facebook.com/permalink.php?story_fbid=pfbid06ZBhff6Qs8p9g6MYymWB3bmzFL6pjKikCziKoAuPKaAbT8zWFaoGgzYSsXtCqTY5l&id=100079505067489"
                target="_blank"
                rel="noopener"
              >
                Unggahan sebelumnya
              </a>{" "}
              menyebut Kak Roihan. Lengkapi nama pembina saat ini, jam latihan,
              dan foto sebelum menerbitkan.{" "}
              <Link href="/admin/ekstrakurikuler">Kosongkan formulir</Link>
            </>
          ) : (
            <Link href="/admin/ekstrakurikuler?draft=pramuka">
              Gunakan draf Pramuka dari Facebook →
            </Link>
          )}
        </p>
      )}
      {status && Object.hasOwn(messages, status) && (
        <Notice key={status} status={status}>
          {messages[status]}
        </Notice>
      )}
      {edit && !selected ? (
        <p>
          Kegiatan tidak ditemukan.{" "}
          <Link href="/admin/ekstrakurikuler">Kembali</Link>
        </p>
      ) : (
        <>
          <h2>
            {selected ? "Edit ekstrakurikuler" : "Tambah ekstrakurikuler"}
          </h2>
          <form
            action={updateClub}
            key={selected?.version ?? (pramuka ? "pramuka" : "new")}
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
              Nama ekstrakurikuler
              <input
                name="name"
                required
                maxLength={120}
                defaultValue={initial?.name}
              />
            </label>
            <label>
              Pembina
              <input
                name="advisor"
                required
                maxLength={200}
                defaultValue={initial?.advisor}
                placeholder="Nama pembina beserta gelar"
              />
            </label>
            <label>
              Jadwal kegiatan
              <textarea
                name="schedule"
                rows={3}
                required
                maxLength={600}
                placeholder="Sabtu, 14.00–16.00 WIB di lapangan sekolah"
                defaultValue={initial?.schedule}
              />
            </label>
            <p>
              Gunakan satu baris untuk setiap jadwal. Cantumkan hari, jam, dan
              lokasi kegiatan.
            </p>
            <label>
              Deskripsi kegiatan
              <textarea
                name="description"
                required
                rows={6}
                maxLength={3000}
                defaultValue={initial?.description}
              />
            </label>
            <Picker
              kind="photo"
              current={selected ? photoUrl(selected.image, true) : undefined}
            />
            <p>
              Gunakan foto kegiatan yang diizinkan untuk publikasi dalam format
              JPG, PNG atau WebP hingga 8 MB.{" "}
              {selected
                ? "Biarkan pilihan berkas kosong untuk mempertahankan foto lama."
                : "Data akan langsung tampil di situs."}
            </p>
            <div className="actions">
              <Submit
                text={selected ? "Simpan perubahan" : "Tambah dan terbitkan"}
              />
              {selected && <Link href="/admin/ekstrakurikuler">Batal</Link>}
            </div>
          </form>
        </>
      )}
      <h2 id="daftar">Daftar kegiatan</h2>
      {!list.length && <p>Belum ada ekstrakurikuler yang ditambahkan.</p>}
      {list.map((item) => (
        <section className="photoEntry facilityEntry" key={item.version}>
          <Image
            unoptimized
            width={144}
            height={104}
            src={photoUrl(item.image, true)}
            alt={item.name}
          />
          <div>
            <h3>{item.name}</h3>
            <strong>Pembina {item.advisor}</strong>
            <p>{item.schedule}</p>
            <Link href={"/admin/ekstrakurikuler?edit=" + item.id}>Edit</Link>
            <details>
              <summary>Hapus</summary>
              <form action={updateClub}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="version" value={item.version} />
                <input type="hidden" name="action" value="delete" />
                <label className="check">
                  <input type="checkbox" required name="confirm" value="yes" />
                  Hapus permanen {item.name} beserta fotonya
                </label>
                <Submit text="Ya, hapus ekstrakurikuler" />
              </form>
            </details>
          </div>
        </section>
      ))}
    </section>
  );
}
