import SchoolPage from "@/components/SchoolPage";
import Link from "next/link";
import { media } from "@/data/media";
import Gallery from "@/components/Gallery";
export const metadata = { title: "Galeri kegiatan" };
export default async function GalleryPage() {
  const { photos } = await media();
  return (
    <SchoolPage title="Galeri kegiatan">
      <div className="photoAlbum">
        {photos.length ? (
          <Gallery photos={photos} />
        ) : (
          <div className="emptyGallery">
            <p>Belum ada foto kegiatan yang diterbitkan.</p>
            <Link href="/berita">Baca kabar sekolah →</Link>
          </div>
        )}
      </div>
    </SchoolPage>
  );
}
