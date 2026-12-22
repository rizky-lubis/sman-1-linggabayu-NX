import "server-only";
import { query, mutate, current } from "./cloud";
import { readFileSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
export function location(file: string) {
  return path.join(
    /* turbopackIgnore: true */ process.env.SCHOOL_DATA ||
      path.join(process.cwd(), "storage"),
    file,
  );
}
export function read<T>(file: string, fallback: T): T {
  const state = current();
  if (state) return (state.docs[file] as T) ?? fallback;
  try {
    return JSON.parse(
      readFileSync(/* turbopackIgnore: true */ location(file), "utf8"),
    );
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw e;
  }
}
export function put(file: string, data: Buffer) {
  const dest = location(file);
  mkdirSync(/* turbopackIgnore: true */ path.dirname(dest), {
    recursive: true,
  });
  const tmp = dest + "." + randomUUID() + ".tmp";
  writeFileSync(/* turbopackIgnore: true */ tmp, data, { mode: 0o600 });
  renameSync(/* turbopackIgnore: true */ tmp, dest);
}
export function write(file: string, value: unknown) {
  const state = current();
  if (state) {
    state.docs[file] = value;
    return;
  }
  put(file, Buffer.from(JSON.stringify(value)));
}
export function today() {
  return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
}
export type EventItem = {
  id: string;
  version: string;
  title: string;
  date: string;
  time: string;
  place: string;
  note: string;
};
function eventsSync() {
  return read<EventItem[]>("agenda.json", []).sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
}
export const field = (data: FormData, key: string) =>
  String(data.get(key) ?? "").trim();
function changeEventSync(data: FormData) {
  const value = (key: string) => field(data, key);
  const list = eventsSync(),
    id = value("id"),
    old = list.find((e) => e.id === id);
  if (id && (!old || old.version !== value("version"))) return "conflict";
  if (value("action") === "delete") {
    if (!old || !data.has("confirm")) return "invalid";
    write(
      "agenda.json",
      list.filter((e) => e !== old),
    );
    return "deleted";
  }
  const title = value("title"),
    date = value("date"),
    time = value("time"),
    place = value("place"),
    note = value("note");
  if (
    !title ||
    title.length > 140 ||
    place.length > 140 ||
    note.length > 1500 ||
    !/^20\d\d-\d\d-\d\d$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date ||
    (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
  )
    return "invalid";
  write("agenda.json", [
    ...list.filter((e) => e !== old),
    {
      id: id || randomUUID(),
      version: randomUUID(),
      title,
      date,
      time,
      place,
      note,
    },
  ]);
  return "saved";
}

export const events = query(eventsSync);
export const changeEvent = mutate(changeEventSync);
