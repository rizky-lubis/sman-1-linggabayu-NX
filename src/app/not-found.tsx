import Link from "next/link";
export default function NotFound() {
  return (
    <section className="paper">
      <small>404</small>
      <h1>Halaman tidak ditemukan</h1>
      <p>
        Alamat halaman mungkin sudah berubah. Gunakan pencarian untuk menemukan
        informasi yang Anda perlukan.
      </p>
      <div className="actions">
        <Link className="button" href="/cari">
          Cari informasi
        </Link>
        <Link href="/">Kembali ke beranda →</Link>
      </div>
    </section>
  );
}
