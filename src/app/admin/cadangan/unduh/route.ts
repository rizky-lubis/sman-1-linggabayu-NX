import { allowed } from "@/data/access";
import { download } from "@/data/backup";
export async function GET(req: Request) {
  if (!(await allowed("owner"))) return new Response(null, { status: 403 });
  const id = new URL(req.url).searchParams.get("id") || "";
  const data = download(id);
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": "application/gzip",
      "Content-Disposition": 'attachment; filename="' + id + '"',
    },
  });
}
