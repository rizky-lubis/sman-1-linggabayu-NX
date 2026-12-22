import Link from "next/link";
import { redirect } from "next/navigation";
import { accounts, allowed } from "@/data/access";
import { accountAction } from "../operations";
import { Feedback, Identity, Remove } from "../Tools";
export const metadata = { title: "Akun pengelola" };
export default async function Users({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; status?: string }>;
}) {
  if (!(await allowed("owner"))) redirect("/admin");
  const { edit, status } = await searchParams,
    list = await accounts(),
    user = list.find((a) => a.id === edit);
  return (
    <section className="paper manage work">
      <small>Keamanan</small>
      <h1>Akun pengelola</h1>
      <Feedback status={status} />
      <p>
        Admin dapat mengelola seluruh konten. Editor dapat menerbitkan berita
        dan agenda. Hanya pemilik yang mengatur akun serta cadangan.
      </p>
      <form action={accountAction} key={user?.version || "new"}>
        <h2>{user ? "Ubah akun" : "Tambah akun"}</h2>
        <Identity item={user} />
        <label>
          Nama pengguna
          <input
            name="username"
            minLength={3}
            maxLength={32}
            required
            autoComplete="off"
            defaultValue={user?.name}
          />
        </label>
        <small>
          3–32 karakter. Gunakan huruf, angka, titik, garis bawah atau tanda
          hubung. Awali dengan huruf atau angka.
        </small>
        <label>
          Hak akses
          <select name="role" defaultValue={user?.role || "editor"}>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>
          Kata sandi {user ? "baru (kosongkan jika tetap)" : ""}
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required={!user}
            placeholder="Minimal 12 karakter"
          />
        </label>
        <button>Simpan akun</button>{" "}
        {user && <Link href="/admin/akun">Batal</Link>}
      </form>
      <h2>Akun tambahan ({list.length})</h2>
      {list.map((a) => (
        <div className="officeItem" key={a.version}>
          <strong>
            {a.name} · {a.role}
          </strong>
          <Link href={"/admin/akun?edit=" + a.id}>Edit</Link>
          <Remove item={a} action={accountAction} label={a.name} />
        </div>
      ))}
      <p>Perubahan atau penghapusan akun mengakhiri sesi akun tersebut.</p>
    </section>
  );
}
