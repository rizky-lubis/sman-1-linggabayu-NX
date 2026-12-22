import { count } from "@/data/traffic";
export async function POST(req: Request) {
  const id = req.headers.get("x-school-visit") || "";
  if (
    req.headers.get("sec-fetch-site") !== "same-origin" ||
    !/^\d{4}-\d\d-\d\d\.[a-f\d]{32}$/.test(id)
  )
    return new Response(null, { status: 400 });
  await count(id);
  return new Response(null, { status: 204 });
}
