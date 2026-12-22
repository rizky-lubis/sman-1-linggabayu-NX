import { redirect } from "next/navigation";
import { allowed } from "@/data/access";
import { backups } from "@/data/backup";
import { backupAction } from "../operations";
import { Feedback } from "../Tools";
export const metadata = { title: "Cadangan konten" };
export default async function Backups({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  if (!(await allowed("owner"))) redirect("/admin");
  const { status } = await searchParams,
    list = await backups();
  return (
    <section className="paper manage work">
      <small>Ruang pemilik</small>
      <h1>Cadangan konten</h1>
      <Feedback status={status} />
      <p>
        Simpan profil, berita termasuk draf, agenda, seluruh direktori dan foto.
        Akun serta statistik tetap terpisah.
      </p>
      <form action={backupAction}>
        <button value="create" name="action">
          Buat cadangan sekarang
        </button>
      </form>
      <h2>Riwayat cadangan ({list.length})</h2>
      <p>
        Cadangan tersimpan di server ini. Unduh salinan dan simpan di tempat
        pribadi. Pemulihan mengganti seluruh konten dan otomatis mencadangkan
        versi sebelumnya.
      </p>
      {list.map((id) => (
        <div className="officeItem" key={id}>
          <div>
            <small>
              {id.includes("-auto-") ? "Sebelum pemulihan" : "Manual"}
            </small>
            <br />
            <strong>
              {new Date(Number(id.split("-")[0])).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "medium",
                timeZone: "Asia/Jakarta",
              })}{" "}
              WIB
            </strong>
          </div>
          <a href={"/admin/cadangan/unduh?id=" + id} download>
            Unduh
          </a>
          {["restore", "delete"].map((a) => (
            <details key={a}>
              <summary>{a === "restore" ? "Pulihkan" : "Hapus"}</summary>
              <form action={backupAction}>
                <input type="hidden" name="id" value={id} />
                <label>
                  <input type="checkbox" required name="confirm" />{" "}
                  {a === "restore"
                    ? "Ganti konten aktif dengan versi ini"
                    : "Hapus permanen cadangan ini"}
                </label>
                <button name="action" value={a}>
                  {a === "restore" ? "Pulihkan konten" : "Hapus cadangan"}
                </button>
              </form>
            </details>
          ))}
        </div>
      ))}
    </section>
  );
}
