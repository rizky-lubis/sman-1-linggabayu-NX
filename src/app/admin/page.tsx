import { accounts } from "@/data/access";
import { defaults, photoUrl } from "@/data/photos";
import SignIn from "./SignIn";
import Crest from "@/components/Crest";
import Notice from "@/app/admin/Notice";
import Traffic from "./Traffic";
import { session } from "@/data/access";
import { events } from "@/data/office";
import ArticlePreview from "@/components/ArticlePreview";
import { media } from "@/data/media";
import Link from "next/link";
import { allPosts } from "@/data/news";
import { logout, save } from "./actions";

export const metadata = {
  title: "Pengelola",
  robots: { index: false, follow: false },
};
const messages: Record<string, string> = {
  gagal: "Sesi berakhir atau akses tidak tersedia. Silakan masuk kembali.",
  kuncigagal: "Kunci pengelola tidak sesuai. Periksa kunci dan coba lagi.",
  akungagal: "Nama pengguna atau kata sandi tidak sesuai.",
  masuk:
    "Sesi belum tersimpan. Izinkan cookie situs ini dan masuk kembali melalui localhost atau HTTPS.",
  terbit: "Tulisan sudah terbit.",
  draf: "Draf tersimpan dan tidak tampil di situs.",
  invalid: "Periksa kembali judul, kategori, dan isi.",
  konflik: "Tulisan sudah berubah. Buka versi terbaru sebelum menyunting.",
  disk: "Gagal menyimpan. Periksa izin dan ruang penyimpanan server.",
};

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; status?: string; akses?: string }>;
}) {
  const { edit, status, akses } = await searchParams;
  const user = await session(),
    logged = !!user;
  const data = await media();
  const hasAccounts = !logged && (await accounts()).length > 0;
  const account = hasAccounts && akses === "akun";
  const photos = data?.photos ?? [];
  const posts = logged ? await allPosts() : [];
  const published = posts.filter((p) => p.published).length;
  const metrics = [
    ["Tulisan terbit", published, "#posts"],
    ["Draf", posts.length - published, "#posts"],
    ["Agenda", logged ? (await events()).length : 0, "/admin/agenda"],
    ["Foto galeri", photos.length, "/admin/media"],
    ["Guru & tendik", data?.staff?.length ?? 0, "/admin/guru"],
    ["Fasilitas", data?.facilities?.length ?? 0, "/admin/fasilitas"],
    ["Ekstrakurikuler", data?.clubs?.length ?? 0, "/admin/ekstrakurikuler"],
    ["Prestasi", data?.achievements?.length ?? 0, "/admin/prestasi"],
  ] as const;
  const post = posts.find((p) => p.slug === edit);
  return (
    <section className={logged ? "paper dashboard" : "paper signIn"}>
      {!logged && (
        <Crest src={data.logo ? photoUrl(data.logo) : defaults.logo} />
      )}
      {user && (
        <small>
          {user.name} · {user.role === "owner" ? "Akses penuh" : user.role}
        </small>
      )}
      <h1>{logged ? "Dasbor sekolah" : "Pengelola sekolah"}</h1>
      {status &&
        !(logged && status === "masuk") &&
        Object.hasOwn(messages, status) && (
          <Notice key={status} status={status}>
            {messages[status]}
          </Notice>
        )}
      {!logged ? (
        <SignIn
          key={String(account) + status}
          hasAccounts={hasAccounts}
          account={account}
        />
      ) : (
        <>
          <div className="adminTop">
            <Link href={post ? "/admin#editor" : "#editor"} className="button">
              + Tulis berita
            </Link>
            <form action={logout}>
              <button className="secondary">Keluar</button>
            </form>
          </div>
          <Traffic />
          <div className="metrics">
            {metrics
              .slice(0, user?.role === "editor" ? 3 : metrics.length)
              .map(([label, value, href]) => (
                <Link key={label} href={href}>
                  <b>{value}</b>
                  {label}
                </Link>
              ))}
          </div>
          <div className="heading" id="editor">
            <h2>{post ? "Sunting tulisan" : "Tulisan baru"}</h2>
            <Link href="#posts">Semua tulisan ({posts.length}) ↓</Link>
          </div>
          <form key={post?.version || "new"} action={save}>
            <input type="hidden" name="slug" value={post?.slug || ""} />
            <input type="hidden" name="version" value={post?.version || ""} />
            <label>
              Judul
              <input
                name="title"
                required
                maxLength={150}
                defaultValue={post?.title}
              />
            </label>
            <label>
              Kategori
              <select name="category" defaultValue={post?.category}>
                <option>Berita</option>
                <option>Pengumuman</option>
                <option>Prestasi</option>
                <option>Ekstrakurikuler</option>
              </select>
            </label>
            <label>
              Foto berita dari galeri
              <select
                name="photoId"
                defaultValue={
                  photos.some((p) => p.id === post?.photoId)
                    ? post?.photoId
                    : ""
                }
              >
                <option value="">Tanpa foto</option>
                {photos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Isi tulisan
              <textarea
                name="body"
                required
                rows={9}
                maxLength={15000}
                defaultValue={post?.body}
              />
            </label>
            <p>
              Hindari data pribadi murid. Menyimpan sebagai draf akan menarik
              tulisan dari situs.
            </p>
            <div className="actions">
              <ArticlePreview />
              <button name="action" value="draft" className="secondary">
                Simpan draf
              </button>
              <button name="action" value="publish">
                Terbitkan
              </button>
              {post && <Link href="/admin">Batal</Link>}
            </div>
          </form>
          <h2 id="posts">Semua tulisan</h2>
          <div className="postLibrary">
            {posts.map((p) => (
              <div key={p.slug}>
                <span data-published={p.published}>
                  {p.published ? "Terbit" : "Draf"}
                </span>
                <Link href={"/admin?edit=" + p.slug + "#editor"}>
                  {p.title}
                </Link>
                {p.published && (
                  <Link
                    href={"/berita/" + p.slug}
                    target="_blank"
                    aria-label={"Lihat " + p.title}
                  >
                    Lihat ↗
                  </Link>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
