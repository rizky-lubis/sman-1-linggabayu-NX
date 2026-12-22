import Link from "next/link";

export const metadata = { title: "Ketentuan penggunaan" };
export default function Page() {
  return (
    <section className="paper">
      <h1>Ketentuan penggunaan</h1>
      <p>
        Periksa tanggal pengumuman dan tahun ajaran sebelum menggunakan
        informasi di situs ini. Untuk pendaftaran murid, ikuti petunjuk pada{" "}
        <Link href="/ppdb">portal SPMB provinsi</Link>.
      </p>
      <p>
        Jangan mengirimkan dokumen pribadi siswa melalui formulir email. Silakan{" "}
        <Link href="/kontak">laporkan informasi yang perlu dikoreksi</Link>.
      </p>
    </section>
  );
}
