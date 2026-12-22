import Link from "next/link";

export const metadata = { title: "Kebijakan privasi" };
export default function Page() {
  return (
    <section className="paper">
      <h1>Kebijakan privasi</h1>
      <p>
        Pengunjung dapat membaca informasi tanpa akun. Kata kunci pencarian
        masuk ke alamat halaman dan dapat tercatat pada log server. Hindari
        memasukkan data pribadi.
      </p>
      <p>
        Formulir kontak membuka aplikasi email di perangkat Anda. Situs tidak
        menyimpan isi formulir. Jika Anda mengirim email, sekolah menerima
        alamat pengirim dan isi pesan melalui layanan email.
      </p>
      <p>
        Untuk menghitung pengunjung dan tampilan halaman, situs menyimpan kode
        acak harian di browser. Server mencatat sidik kode hari berjalan dan
        ringkasan hingga 30 hari tanpa alamat IP atau riwayat halaman dalam
        statistik. Statistik menghormati pengaturan Do Not Track. Pilihan tema
        tersimpan di browser Anda.
      </p>
      <p>
        Pengelola menggunakan cookie sesi selama satu jam. Situs eksternal,
        termasuk Google Maps dan SPMB, memiliki kebijakan masing-masing.
      </p>
      <Link href="/kontak">Hubungi sekolah</Link>
    </section>
  );
}
