import "server-only";
import { query, mutate, current, changeArchive, bytes } from "./cloud";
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
function backupsSync() {
  const state = current();
  if (state) return Object.keys(state.archives).sort().reverse();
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
async function downloadSync(name: string) {
  const state = current();
  if (state) {
    if (!archive.test(name) || !Object.hasOwn(state.archives, name))
      return null;
    const item = state.archives[name],
      content: Record<string, string> = {};
    for (const [key, value] of Object.entries(item.docs))
      content[key] = Buffer.from(JSON.stringify(value)).toString("base64");
    const entries = Object.entries(item.files);
    for (let i = 0; i < entries.length; i += 5)
      await Promise.all(
        entries.slice(i, i + 5).map(async ([file, key]) => {
          content["media/" + file] = (await bytes(key)).toString("base64");
        }),
      );
    return gzipSync(
      JSON.stringify({
        format: 1,
        content,
        checksum: digest(JSON.stringify(content)),
      }),
      { level: 1 },
    );
  }
  return archive.test(name) && backupsSync().includes(name)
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
async function backupChangeSync(data: FormData) {
  const state = current();
  if (state)
    return changeArchive(
      state,
      field(data, "action"),
      field(data, "id"),
      field(data, "confirm") === "on",
    );
  const action = field(data, "action");
  if (action === "create") {
    snapshot();
    return "saved";
  }
  const id = field(data, "id");
  if (!archive.test(id) || !data.has("confirm") || !backupsSync().includes(id))
    return "invalid";
  if (action === "delete") {
    rmSync(/* turbopackIgnore: true */ location("backups/" + id));
    return "deleted";
  }
  if (action !== "restore") return "invalid";
  let content: Record<string, string>;
  try {
    const raw = (await downloadSync(id))!;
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

export const backups = query(backupsSync);
export const download = query(downloadSync);
export const backupChange = mutate(backupChangeSync);
