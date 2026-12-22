import Image from "next/image";
import Link from "next/link";
import { media } from "@/data/media";
import { photoUrl } from "@/data/photos";
export default async function Principal({
  name,
  summary = false,
}: {
  name: string;
  summary?: boolean;
}) {
  const { portrait } = await media();
  if (!name && !portrait) return null;
  return (
    <div className="principal">
      {portrait && (
        <Image
          src={photoUrl(portrait)}
          width={150}
          height={190}
          alt={name ? "Foto " + name : "Foto kepala sekolah"}
          unoptimized
        />
      )}
      <div>
        <small>Kepala sekolah</small>
        {name && <strong>{name}</strong>}
        {summary && <Link href="/profil/sambutan">Baca sambutan →</Link>}
      </div>
    </div>
  );
}
