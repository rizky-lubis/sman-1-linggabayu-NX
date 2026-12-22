import { readPhoto } from "@/data/media";
import sharp from "sharp";
import { createHash } from "node:crypto";
const variants = new Map<string, Promise<Buffer>>();
export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const image = await readPhoto(name);
  if (!image) return new Response(null, { status: 404 });
  const requested = Number(new URL(request.url).searchParams.get("w"));
  const width = [360, 828, 1280].includes(requested) ? requested : 0;
  const key = createHash("sha256").update(image).digest("hex") + "-" + width;
  const headers = {
    "Content-Type": "image/webp",
    "Cache-Control": "private, no-cache",
    "Vercel-CDN-Cache-Control": "public, max-age=120",
    "X-Content-Type-Options": "nosniff",
    ETag: 'W/"' + key + '"',
  };
  if (request.headers.get("if-none-match") === headers.ETag)
    return new Response(null, { status: 304, headers });
  let data: Buffer = image;
  if (width) {
    let pending = variants.get(key);
    if (!pending) {
      if (variants.size >= 32) variants.delete(variants.keys().next().value!);
      pending = sharp(image)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer()
        .catch(() => {
          variants.delete(key);
          return image;
        });
      variants.set(key, pending);
    }
    const smaller = await pending;
    if (smaller.length < image.length) data = smaller;
  }
  return new Response(new Uint8Array(data), { headers });
}
