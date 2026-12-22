import "server-only";
import { readdirSync, readFileSync, existsSync, rmSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { createHash, randomUUID } from "node:crypto";
import { field, location, put } from "./office";
const names = ["posts.json", "profile.json", "agenda.json", "media/index.json"];
const photo = /^media\/[a-f0-9-]{36}(-sm)?\.webp$/;
const archive = /^\d{13}-(manual|auto)-[a-f0-9-]{36}\.json\.gz$/;
function files() {
  const media = existsSync(/* turbopackIgnore: true */ location("media"))
    ? readdirSync(/* turbopackIgnore: true */ location("media"))
        .map((f) => "media/" + f)
        .filter((f) => photo.test(f))
    : [];
  return [
    ...media,
    ...names.filter((n) => existsSync(/* turbopackIgnore: true */ location(n))),
  ];
}
export function backups() {
  return existsSync(/* turbopackIgnore: true */ location("backups"))
    ? readdirSync(/* turbopackIgnore: true */ location("backups"))
        .filter((n) => archive.test(n))
        .sort()
        .reverse()
    : [];
}
function digest(data: string) {
  return createHash("sha256").update(data).digest("hex");
}
function snapshot(auto = false) {
  const name =
    Date.now() +
    "-" +
    (auto ? "auto" : "manual") +
    "-" +
    randomUUID() +
    ".json.gz";
  const content = Object.fromEntries(
    files().map((file) => [
      file,
      readFileSync(/* turbopackIgnore: true */ location(file)).toString(
        "base64",
      ),
    ]),
  );
  const bytes = gzipSync(
    JSON.stringify({
      format: 1,
      content,
      checksum: digest(JSON.stringify(content)),
    }),
    { level: 1 },
  );
  put("backups/" + name, bytes);
  return content;
}
export function download(name: string) {
  return archive.test(name) && backups().includes(name)
    ? readFileSync(/* turbopackIgnore: true */ location("backups/" + name))
    : null;
}
function apply(content: Record<string, string>) {
  const previous = files();
  for (const [file, data] of Object.entries(content))
    put(file, Buffer.from(data, "base64"));
  for (const name of previous)
    if (!Object.hasOwn(content, name))
      rmSync(/* turbopackIgnore: true */ location(name), { force: true });
}
export function backupChange(data: FormData) {
  const action = field(data, "action");
  if (action === "create") {
    snapshot();
    return "saved";
  }
  const id = field(data, "id");
  if (!archive.test(id) || !data.has("confirm") || !backups().includes(id))
    return "invalid";
  if (action === "delete") {
    rmSync(/* turbopackIgnore: true */ location("backups/" + id));
    return "deleted";
  }
  if (action !== "restore") return "invalid";
  let content: Record<string, string>;
  try {
    const raw = download(id)!;
    const parsed = JSON.parse(gunzipSync(raw).toString("utf8"));
    content = parsed.content;
    if (
      parsed.format !== 1 ||
      !content ||
      Array.isArray(content) ||
      typeof content !== "object" ||
      parsed.checksum !== digest(JSON.stringify(content))
    )
      return "failed";
    for (const [file, value] of Object.entries(content)) {
      if (
        typeof value !== "string" ||
        (!names.includes(file) && !photo.test(file))
      )
        return "failed";
      if (names.includes(file))
        JSON.parse(Buffer.from(value, "base64").toString("utf8"));
    }
  } catch {
    return "failed";
  }
  const before = snapshot(true);
  try {
    apply(content);
  } catch (err) {
    apply(before);
    throw err;
  }
  return "restored";
}
