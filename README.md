# SMAN 1 Lingga Bayu

Gunakan Node.js 24 dan npm. Dari folder proyek, jalankan `npm ci` di mesin baru. Jika belum ada .env.local, jalankan `node scripts/setup.mjs` sekali. Simpan kunci yang dihasilkan secara rahasia. Pada komputer ini kunci sudah tersedia di .env.local dalam variabel SCHOOL_ADMIN_KEY. Jangan membagikan file itu.

## Operasional

- Jalankan `npm run build` lalu `npm start -- --hostname 127.0.0.1 --port 3007`. Buka http://localhost:3007 menggunakan peramban terkini.
- Buka /admin, masukkan nilai kunci tanpa nama variabel. Sesi berlaku satu jam. Pilih kategori, isi judul dan isi, lalu simpan draf atau terbitkan. Klik judul untuk menyunting. Untuk menarik tulisan, simpan kembali sebagai draf. Keluar setelah selesai.
- Halaman kontak membuka aplikasi email. Pastikan sekolah masih mengakses alamat yang terdaftar. Tidak ada kotak masuk di situs.
- Ubah profil di /admin/profil dan portal di src/data/ppdb.ts. Periksa visi, misi, moto, arsip sejarah serta identitas visual dengan sekolah sebelum publikasi. Ilustrasi dan ikon buku bersifat dekoratif. Setelah mengubah kode atau data statis, build ulang dan mulai ulang proses.

## Server publik

Gunakan satu proses Node.js di belakang HTTPS. Arahkan domain ke server dan teruskan Host asli ke Next.js. Jangan gunakan server pengembangan untuk publik. Atur SCHOOL_ADMIN_KEY dengan kunci acak baru 64 digit heksadesimal di pengaturan rahasia server. Ganti kunci dan mulai ulang untuk membatalkan semua sesi. Batasi akses dan percobaan masuk di proxy.

Atur SCHOOL_DATA ke direktori permanen yang dapat ditulis server dan berada di luar public serta di luar direktori rilis. Lokasi bawaan storage/posts.json dibuat saat penyimpanan pertama. Cadangkan setiap hari dan sebelum pembaruan. Untuk memulihkan, hentikan proses dan pulihkan berkas ke direktori yang sama. Tanpa berkas, situs menampilkan arsip awal. Hosting statis, disk sementara, dan beberapa proses penulis tidak sesuai.

## Pemeriksaan

Jalankan `npm run lint`, `npm run build`, lalu `node scripts/check.mjs`. Tes menggunakan port lokal 33117 dan direktori sementara terpisah.

Foto ilustrasi belajar dari [Unsplash](https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8) disimpan di public/belajar.webp. Foto ini bukan dokumentasi sekolah. Font Newsreader dan DM Sans dimuat lokal dari Fontsource.

Beranda memakai Plus Jakarta Sans dengan [foto ilustrasi ruang kelas](https://images.unsplash.com/photo-1580582932707-520aed937b7b) di public/kelas.webp. Ganti dengan foto asli sekolah yang sudah disetujui. Bagian Pojok Siswa di beranda otomatis muncul saat kategori Prestasi atau Ekstrakurikuler diterbitkan.

## Logo, beranda dan galeri

Masuk di /admin dan buka **Logo, beranda dan galeri**. Unggah satu JPG, PNG, atau WebP statis per formulir (maksimal 8 MB dan 50 megapiksel). Periksa pratinjau sebelum menyimpan. Gunakan logo persegi dan foto beranda horizontal. Logo juga digunakan sebagai ikon tab. Penggantian dan pemulihan ke gambar bawaan menghapus unggahan yang diganti.

Untuk galeri, pilih foto, isi judul, tanggal kegiatan, dan kategori, lalu tekan **Terbitkan foto**. Pastikan publikasi telah diizinkan. Lima kegiatan terbaru menurut tanggal tampil di beranda. Semua foto tersedia di /galeri. Gunakan Sunting untuk memperbarui keterangan atau mengganti gambar. Penghapusan memerlukan konfirmasi dan bersifat permanen.

Cadangkan seluruh direktori SCHOOL_DATA, termasuk media/index.json, seluruh gambar WebP dan posts.json. Hentikan penulisan selama pencadangan dan pemulihan. Jika menggunakan proxy, izinkan permintaan hingga 9 MB untuk mengakomodasi data formulir.


## Penyuntingan profil sekolah

Masuk di /admin, pilih Profil sekolah, lalu pilih bagian yang akan disunting. Simpan sebelum berpindah bagian. Setiap penyimpanan langsung diterbitkan tanpa menjalankan build lagi. Gunakan tombol Lihat halaman untuk memeriksa hasilnya.

- Identitas mengatur nama sekolah, semboyan, pengantar, NPSN, akreditasi, naungan dan luas tanah. Kontak mengatur alamat, lokasi singkat, email dan titik peta.
- Kepala sekolah mengatur nama, gelar dan sambutan. Unggah foto resmi melalui Foto kepala sekolah. Foto ditampilkan pada profil dan sambutan. Foto profil sekolah mengatur foto bagian Mengenal di beranda.
- Masukkan sejarah dalam paragraf. Masukkan setiap butir misi di baris tersendiri tanpa nomor.
- Cadangkan profile.json bersama seluruh direktori media di SCHOOL_DATA. Sebelum penyimpanan pertama, profil memakai nilai awal dari aplikasi.

## Guru dan tenaga kependidikan

Masuk di /admin lalu pilih Guru dan tenaga kependidikan. Isi nama lengkap, jenis pegawai, jabatan dan mata pelajaran jika mengajar. Foto bersifat opsional (JPG, PNG atau WebP hingga 8 MB). Gunakan foto yang diizinkan untuk publikasi. Tekan Tambah dan terbitkan. Data akan langsung terlihat di /guru melalui menu Tentang.

Gunakan pencarian pada daftar pegawai untuk menemukan data, lalu pilih Edit. Kosongkan pilihan berkas untuk mempertahankan foto lama. Centang Hapus foto saat disimpan jika hanya ingin menghapus fotonya. Untuk menghapus seluruh data seseorang, buka Hapus pada baris yang sesuai, centang konfirmasi, lalu tekan Ya, hapus data. Tindakan ini permanen. Data disimpan bersama foto dalam direktori media pada SCHOOL_DATA. Profil kepala sekolah dikelola terpisah di /admin/profil.

## Fasilitas sekolah

Buka /admin/fasilitas dari panel pengelola. Isi nama, deskripsi dan satu foto JPG, PNG atau WebP hingga 8 MB. Gunakan foto horizontal yang diizinkan untuk publikasi. Tekan Tambah dan terbitkan. Halaman /fasilitas menampilkan daftar menurut abjad dan bisa dibuka dari menu Tentang.

Untuk mengubah data pilih Edit. Kosongkan kolom berkas jika ingin mempertahankan foto lama. Untuk menghapus fasilitas beserta fotonya, pilih Hapus, centang konfirmasi dan tekan Ya, hapus fasilitas. Cadangkan direktori media di SCHOOL_DATA untuk menyimpan daftar beserta foto dan gambar kecil.

## Ekstrakurikuler

Pilih Ekstrakurikuler di /admin atau buka /admin/ekstrakurikuler. Masukkan nama, pembina, jadwal, deskripsi dan satu foto JPG, PNG atau WebP hingga 8 MB yang diizinkan untuk publikasi. Tulis tiap pertemuan pada baris tersendiri beserta hari, jam dan tempat. Pilih Tambah dan terbitkan. Menu Pojok Siswa membuka /ekstrakurikuler. Berita kegiatan tetap tersedia melalui tautan Berita ekstrakurikuler.

Gunakan Edit pada daftar kegiatan untuk memperbarui data. Jika kolom berkas dibiarkan kosong, foto lama tetap dipakai. Untuk menghapus kegiatan beserta fotonya secara permanen, pilih Hapus, centang konfirmasi dan tekan Ya, hapus ekstrakurikuler. Cadangkan seluruh direktori media dalam SCHOOL_DATA.

## Dasbor, akun dan agenda

Masuk di /admin. Pemilik cukup memasukkan kunci SCHOOL_ADMIN_KEY yang sudah ada. Jika ada akun tambahan, pilih Pemilik atau Admin & editor sesuai akses. Sesi lama sebelum pembaruan perlu masuk ulang. Pemilik bisa membuat, mengubah peran, mengganti sandi atau menghapus akun di /admin/akun. Perubahan akun membatalkan sesi lamanya. Gunakan sandi unik minimal 12 karakter. Editor mengelola berita dan agenda, sedangkan admin mengelola seluruh konten. Keduanya dapat melihat statistik. Hanya pemilik yang dapat mengelola akun dan cadangan.

Kelola jadwal di /admin/agenda. Kegiatan langsung tampil di /agenda setelah disimpan. Waktu menggunakan WIB. Beranda menampilkan agenda terdekat mulai tanggal hari ini.

Statistik menghitung tampilan halaman publik dan perkiraan browser unik harian. Kode acak berganti setiap hari. Browser dengan Do Not Track atau penyimpanan lokal diblokir bisa tidak tercatat. Grafik merangkum tujuh hari. Angka sebelum penghitungan aktif tampil sebagai nol.

## Cadangan konten

Buka /admin/cadangan sebagai pemilik. Pilih Buat cadangan sekarang, unduh dan simpan berkas .json.gz di tempat privat terpisah dari server. Berkas memuat foto dan draf serta tidak dienkripsi. Hindari penyuntingan bersamaan saat pemulihan. Pilih versi dari riwayat, buka Pulihkan, centang konfirmasi lalu pilih Pulihkan konten. Sistem menyimpan salinan konten sebelumnya secara otomatis. Periksa ruang disk dan hapus versi lama hanya setelah memastikan salinan terpisah dapat digunakan.

Untuk menggunakan salinan unduhan di instalasi baru, salin berkas yang berasal dari server tepercaya ke subfolder backups dalam SCHOOL_DATA dengan nama aslinya. Buka kembali halaman cadangan dan pilih versi tersebut. Cadangan konten tidak mencakup accounts.json, traffic.json atau kunci pemilik. Tetap buat cadangan lengkap direktori data untuk pemulihan seluruh layanan dan simpan konfigurasi rahasia secara terpisah.

## Produksi Vercel

Situs aktif di https://sman-1-linggabayu-nx.vercel.app dan admin di /admin. Proyek sman-1-linggabayu-nx menggunakan wilayah sin1. Simpan SCHOOL_ADMIN_KEY sebagai rahasia produksi. Penyimpanan privat linggabayu-nx-data menyediakan BLOB_READ_WRITE_TOKEN. Jangan menyalin token produksi ke browser, repositori, lingkungan pratinjau atau pengujian.

Pada Vercel, konten dan akun tersimpan di school/content.json, gambar di school/media/ dan statistik di school/traffic.json. Cadangan admin menyimpan referensi foto. Unduh cadangan secara berkala ke lokasi pribadi. Perubahan konten online dan lokal berjalan terpisah. Hindari menimpa konten produksi dengan salinan lokal.

Vercel terhubung ke repositori rizky-lubis/sman-1-linggabayu-NX. Setiap push ke cabang main memicu deployment produksi. Jalankan npm run build sebelum push. Periksa status Ready dan cocokkan commit di dasbor Vercel sebelum membagikan tautan situs. Pastikan versi kode yang dirilis memuat src/data/cloud.ts dan dependensi @vercel/blob. Jangan mengunggah storage, arsip cadangan, atau .env.local.
