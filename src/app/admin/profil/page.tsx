import Notice from "@/app/admin/Notice";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../actions";
import { profile, sections, fields, isSection } from "@/data/profile";
import { media } from "@/data/media";
import { photoUrl } from "@/data/photos";
import { Picker, Submit } from "../media/Picker";
import { updateMedia } from "../media/actions";
import { updateProfile } from "./actions";

export const metadata = {
  title: "Kelola profil sekolah",
  robots: { index: false, follow: false },
};
const notices: Record<string, string> = {
  saved: "Perubahan sudah terbit di situs.",
  reset: "Foto unggahan sudah dihapus.",
  conflict:
    "Bagian ini sudah diubah. Periksa versi terbaru sebelum menyimpan lagi.",
  invalid: "Lengkapi kolom yang wajib diisi atau periksa konfirmasi.",
  npsn: "NPSN harus terdiri dari delapan digit.",
  email: "Periksa alamat email.",
  coords: "Periksa rentang koordinat dan gunakan titik untuk desimal.",
  disk: "Gagal menyimpan. Periksa izin dan ruang penyimpanan.",
  size: "Batas ukuran foto 8 MB.",
  image: "Gunakan JPG, PNG atau WebP statis hingga 50 megapiksel.",
};
const targets = {
  identitas: "/profil",
  kontak: "/kontak",
  sambutan: "/profil/sambutan",
  sejarah: "/profil/sejarah",
  "visi-misi": "/profil/visi-misi",
  portrait: "/profil/sambutan",
  about: "/#tentang",
};
export default async function Editor({
  searchParams,
}: {
  searchParams: Promise<{ bagian?: string; status?: string }>;
}) {
  if (!(await authorized())) redirect("/admin");
  const { bagian = "", status } = await searchParams;
  const part =
    isSection(bagian) || bagian === "portrait" || bagian === "about"
      ? bagian
      : "identitas";
  const p = await profile();
  const images = await media();
  const tabs = {
    ...sections,
    portrait: "Foto kepala sekolah",
    about: "Foto profil sekolah",
  };
  const id = isSection(part) ? undefined : images[part];
  return (
    <section className="paper manage profileEdit">
      <Link href="/admin">← Pengelola sekolah</Link>
      <h1>Profil sekolah</h1>
      <div className="actions filters">
        {Object.entries(tabs).map(([k, label]) => (
          <Link
            key={k}
            aria-current={part === k ? "page" : undefined}
            className={part === k ? "button" : "button secondary"}
            href={"/admin/profil?bagian=" + k}
          >
            {label}
          </Link>
        ))}
      </div>
      <div className="heading">
        <h2>{tabs[part]}</h2>
        <Link href={targets[part]} target="_blank">
          Lihat halaman ↗
        </Link>
      </div>
      {status && Object.hasOwn(notices, status) && (
        <Notice key={status} status={status}>
          {notices[status]}
        </Notice>
      )}
      {isSection(part) ? (
        <>
          {(part === "sambutan" || part === "visi-misi") &&
            p.versions[part] === "demo" && (
              <p>
                Mohon cocokkan naskah ini dengan dokumen resmi sekolah sebelum
                situs dipublikasikan.
              </p>
            )}
          {part === "sambutan" && (
            <Link href="/admin/profil?bagian=portrait">
              Kelola foto kepala sekolah →
            </Link>
          )}
          <form key={part + (p.versions[part] || "")} action={updateProfile}>
            <input type="hidden" name="section" value={part} />
            <input
              type="hidden"
              name="version"
              value={p.versions[part] || "initial"}
            />
            {fields[part].map(([key, title, limit, rows]) => (
              <label key={key}>
                {title}
                {rows ? (
                  <textarea
                    required
                    rows={rows}
                    maxLength={limit}
                    name={key}
                    defaultValue={p[key]}
                  />
                ) : (
                  <input
                    name={key}
                    defaultValue={p[key]}
                    required={key !== "principal"}
                    maxLength={limit}
                    type={key === "email" ? "email" : "text"}
                    pattern={key === "npsn" ? "[0-9]{8}" : undefined}
                  />
                )}
              </label>
            ))}
            <p>
              Simpan bagian ini sebelum berpindah menu. Perubahan langsung
              tampil di situs.
            </p>
            <Submit text="Simpan dan terbitkan" />
          </form>
        </>
      ) : (
        <div key={part + (id || "")}>
          <p>
            {part === "portrait"
              ? "Gunakan foto resmi kepala sekolah. Foto tampil di profil dan halaman sambutan."
              : "Foto ini tampil di bagian Mengenal sekolah pada beranda."}{" "}
            Gunakan JPG, PNG atau WebP hingga 8 MB.
          </p>
          <form action={updateMedia}>
            <input type="hidden" name="kind" value={part} />
            <input type="hidden" name="id" value={id || ""} />
            <input type="hidden" name="action" value="save" />
            <Picker
              kind={part}
              current={
                id
                  ? photoUrl(id)
                  : part === "about"
                    ? "/belajar.webp"
                    : undefined
              }
            />
            <Submit text="Simpan foto" />
          </form>
          {id && (
            <details>
              <summary>Hapus foto unggahan</summary>
              <form action={updateMedia}>
                <input type="hidden" name="kind" value={part} />
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="action" value="remove" />
                <label className="check">
                  <input name="confirm" type="checkbox" value="yes" required />
                  Hapus foto ini secara permanen
                </label>
                <Submit text="Hapus foto" />
              </form>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
