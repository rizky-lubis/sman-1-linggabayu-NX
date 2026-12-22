import Image from "next/image";
export default function Crest({
  src,
  alt = "",
}: {
  src: string;
  alt?: string;
}) {
  // This uploaded version also has transparent lettering panels and book pages.
  const cutout = src.endsWith("/e14f1eed-e6f6-4d98-a150-eb720ecc7775.webp");
  return (
    <span className="schoolCrest" data-cutout={cutout}>
      <Image unoptimized width={96} height={96} src={src} alt={alt} />
    </span>
  );
}
