import Image from "next/image";
import { media } from "@/data/media";
import { photoUrl } from "@/data/photos";

export default async function CampusPhoto({ section }: { section: string }) {
  const data = await media();
  const photo = data.photos.find((p) => p.section === section);
  const id =
    section === "about" || section === "hero" ? data[section] : photo?.id;
  if (!id) return null;
  return (
    <figure className="campusPhoto">
      <Image
        src={photoUrl(id)}
        loading={
          [
            "history",
            "vision",
            "staff",
            "about",
            "admissions",
            "hero",
          ].includes(section)
            ? "eager"
            : "lazy"
        }
        alt={photo?.title ?? "Lingkungan sekolah"}
        unoptimized
        width={1200}
        height={600}
      />
      {photo && <figcaption>{photo.title}</figcaption>}
    </figure>
  );
}
