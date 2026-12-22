import Link from "next/link";
import { facilities } from "@/data/media";
import SchoolPage from "@/components/SchoolPage";
import SchoolCollection from "@/components/SchoolCollection";
export const metadata = { title: "Fasilitas sekolah" };
export default function Facilities() {
  const list = facilities();
  return (
    <SchoolPage title="Fasilitas sekolah" back="/profil">
      {list.length ? (
        <SchoolCollection items={list} />
      ) : (
        <div className="emptyGallery">
          <p>Informasi fasilitas sekolah belum diterbitkan.</p>
          <Link href="/kontak">Hubungi sekolah →</Link>
        </div>
      )}
    </SchoolPage>
  );
}
