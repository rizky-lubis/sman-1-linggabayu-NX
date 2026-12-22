import "server-only";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  rmSync,
} from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { categories, limit, type Photo } from "./photos";

type Media = {
  staff?: Member[];
  facilities?: Facility[];
  clubs?: Club[];
  achievements?: Achievement[];
  portrait?: string;
  about?: string;
  logo?: string;
  hero?: string;
  photos: Photo[];
};
const dir = path.join(
  /* turbopackIgnore: true */ process.env.SCHOOL_DATA ||
    path.join(process.cwd(), "storage"),
  "media",
);
const index = path.join(dir, "index.json");
export function media(): Media {
  try {
    return JSON.parse(readFileSync(index, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return { photos: [] };
    throw e;
  }
}
export function readPhoto(name: string) {
  const match = /^([a-f0-9-]{36})(-sm)?\.webp$/.exec(name);
  if (!match) return null;
  const {
    logo,
    hero,
    portrait,
    about,
    photos,
    staff,
    facilities,
    clubs,
    achievements,
  } = media();
  if (
    !photos.some((p) => p.id === match[1]) &&
    !facilities?.some((f) => f.image === match[1]) &&
    !achievements?.some((a) => a.image === match[1]) &&
    !clubs?.some((c) => c.image === match[1]) &&
    (match[2] ||
      (![logo, hero, portrait, about].includes(match[1]) &&
        !staff?.some((m) => m.image === match[1])))
  )
    return null;
  try {
    return readFileSync(path.join(dir, name));
  } catch {
    return null;
  }
}

async function convert(file: File, kind: string) {
  const img = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 50_000_000,
    failOn: "error",
  });
  const meta = await img.metadata();
  if (!["jpeg", "png", "webp"].includes(meta.format) || (meta.pages || 1) > 1)
    return null;
  const width =
    kind === "logo"
      ? 512
      : kind === "portrait"
        ? 1200
        : kind === "staff"
          ? 800
          : 2200;
  const full = await img
    .rotate()
    .resize(width, width, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();
  const thumb =
    kind === "photo"
      ? await sharp(full)
          .resize(880, 880, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 81 })
          .toBuffer()
      : null;
  return { full, thumb };
}
function removeFiles(id: string) {
  for (const suffix of [".webp", "-sm.webp"]) {
    try {
      rmSync(path.join(dir, id + suffix), { force: true });
    } catch {
      console.warn("Berkas media lama belum terhapus", id);
    }
  }
}
export async function changeMedia(data: FormData) {
  const field = (n: string) => String(data.get(n) ?? "").trim();
  const kind = field("kind"),
    action = field("action"),
    id = field("id"),
    version = field("version");
  if (
    (kind !== "logo" &&
      kind !== "hero" &&
      kind !== "photo" &&
      kind !== "portrait" &&
      kind !== "about") ||
    !["save", "remove"].includes(action)
  )
    return "invalid";
  const removing = action === "remove";
  if (removing && (!id || field("confirm") !== "yes")) return "invalid";
  const title = field("title"),
    date = field("date"),
    category = field("category");
  if (
    !removing &&
    kind === "photo" &&
    (!title ||
      title.length > 110 ||
      !categories.includes(category) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date)
  )
    return "invalid";
  const file = data.get("image");
  let converted = null;
  if (!removing) {
    if (file instanceof File && file.size) {
      if (file.size > limit) return "size";
      try {
        converted = await convert(file, kind);
      } catch {
        return "image";
      }
      if (!converted) return "image";
    } else if (!id || kind !== "photo") return "image";
  }
  // Read again after conversion so concurrent edits cannot overwrite newer versions.
  const current = media();
  const photo = current.photos.find((p) => p.id === id);
  if (
    kind === "photo"
      ? id && (!photo || photo.version !== version)
      : (current[kind] || "") !== id
  )
    return "conflict";
  const next = converted ? randomUUID() : id;
  if (kind === "photo") {
    current.photos = current.photos.filter((p) => p.id !== id);
    if (!removing)
      current.photos.unshift({
        id: next,
        section: photo?.section,
        title,
        date,
        category,
        version: randomUUID(),
      });
    current.photos.sort((a, b) => b.date.localeCompare(a.date));
  } else current[kind] = removing ? undefined : next;
  commitMedia(current, next, converted);
  if (id && (removing || converted)) removeFiles(id);
  return removing ? (kind === "photo" ? "deleted" : "reset") : "saved";
}

function commitMedia(
  current: Media,
  next: string,
  converted: Awaited<ReturnType<typeof convert>>,
) {
  mkdirSync(dir, { recursive: true });
  const temp = index + "." + randomUUID() + ".tmp";
  try {
    if (converted) {
      writeFileSync(path.join(dir, next + ".webp"), converted.full);
      if (converted.thumb)
        writeFileSync(path.join(dir, next + "-sm.webp"), converted.thumb);
    }
    writeFileSync(temp, JSON.stringify(current, null, 2));
    renameSync(temp, index);
  } catch (e) {
    if (converted) removeFiles(next);
    rmSync(temp, { force: true });
    throw e;
  }
}
export type Member = {
  id: string;
  version: string;
  group: "Guru" | "Tenaga Kependidikan";
  name: string;
  position: string;
  subject: string;
  image?: string;
};

export function staffList() {
  return (media().staff ?? []).sort((a, b) =>
    a.name.localeCompare(b.name, "id", { sensitivity: "base" }),
  );
}

export async function changeStaff(data: FormData) {
  const get = (key: string) => String(data.get(key) ?? "").trim();
  const id = get("id"),
    version = get("version"),
    action = get("action"),
    name = get("name"),
    group = get("group"),
    position = get("position"),
    subject = get("subject");
  const removing = action === "delete";
  if (removing && (!id || get("confirm") !== "yes")) return "confirm";
  if (
    !removing &&
    (action !== "save" ||
      !name ||
      !position ||
      name.length > 150 ||
      position.length > 120 ||
      subject.length > 200)
  )
    return "invalid";
  const clear = get("clearPhoto") === "yes";
  const file = data.get("image");
  let converted = null;
  if (!removing && file instanceof File && file.size) {
    if (clear) return "choice";
    if (file.size > limit) return "size";
    try {
      converted = await convert(file, "staff");
    } catch {
      return "image";
    }
    if (!converted) return "image";
  }
  // Check the stored version after image processing, before committing synchronously.
  const current = media();
  const staff = current.staff ?? [];
  const old = staff.find((m) => m.id === id);
  if (id && (!old || old.version !== version)) return "conflict";
  const image = converted ? randomUUID() : clear ? undefined : old?.image;
  current.staff = staff.filter((m) => m.id !== id);
  if (!removing) {
    if (group !== "Guru" && group !== "Tenaga Kependidikan") return "invalid";
    current.staff.push({
      id: id || randomUUID(),
      version: randomUUID(),
      group,
      name,
      position,
      subject,
      image,
    });
  }
  commitMedia(current, image ?? "", converted);
  if (old?.image && (removing || old.image !== image)) removeFiles(old.image);
  return removing ? "deleted" : old ? "edited" : "added";
}
type Facility = {
  id: string;
  version: string;
  name: string;
  description: string;
  image: string;
};

export function facilities() {
  return (media().facilities ?? []).sort((a, b) =>
    a.name.localeCompare(b.name, "id", { numeric: true, sensitivity: "base" }),
  );
}

type Club = Facility & { advisor: string; schedule: string };
export function clubs() {
  return (media().clubs ?? []).sort((a, b) =>
    a.name.localeCompare(b.name, "id", { numeric: true, sensitivity: "base" }),
  );
}
export function changeFacility(data: FormData) {
  return changeListing(data, "facilities");
}
export function changeClub(data: FormData) {
  return changeListing(data, "clubs");
}
async function changeListing(
  data: FormData,
  collection: "facilities" | "clubs" | "achievements",
) {
  const field = (name: string) => String(data.get(name) ?? "").trim();
  const id = field("id"),
    action = field("action"),
    name = field("name"),
    description = field("description"),
    advisor = field("advisor"),
    schedule = field("schedule").replace(/\r\n?/g, "\n");
  const student = field("student"),
    competition = field("competition"),
    rank = field("rank"),
    level = field("level"),
    date = field("date");
  const deleting = action === "delete";
  if (deleting && (!id || field("confirm") !== "yes")) return "confirm";
  if (
    !deleting &&
    (action !== "save" ||
      (collection === "achievements"
        ? !student ||
          student.length > 200 ||
          !competition ||
          competition.length > 240 ||
          !rank ||
          rank.length > 80 ||
          !level ||
          level.length > 100 ||
          !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
          date.startsWith("0000") ||
          !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date
        : !name ||
          !description ||
          name.length > 120 ||
          description.length > 3000 ||
          (collection === "clubs" &&
            (!advisor ||
              advisor.length > 200 ||
              !schedule ||
              schedule.length > 600))))
  )
    return "invalid";
  const file = data.get("image");
  let converted = null;
  if (!deleting && file instanceof File && file.size) {
    if (file.size > limit) return "size";
    try {
      converted = await convert(file, "photo");
    } catch {
      return "image";
    }
    if (!converted) return "image";
  }
  const current = media();
  const list = current[collection] ?? [];
  const old = list.find((f) => f.id === id);
  if (id && (!old || old.version !== field("version"))) return "conflict";
  const image = converted ? randomUUID() : old?.image;
  if (!image) return "image";
  const entry = {
    id: id || randomUUID(),
    version: randomUUID(),
    name,
    description,
    image,
  };
  if (collection === "achievements") {
    current.achievements = (current.achievements ?? []).filter(
      (a) => a.id !== id,
    );
    if (!deleting)
      current.achievements.push({
        id: entry.id,
        version: entry.version,
        image,
        student,
        competition,
        rank,
        level,
        date,
      });
  } else if (collection === "clubs") {
    current.clubs = (current.clubs ?? []).filter((c) => c.id !== id);
    if (!deleting) current.clubs.push({ ...entry, advisor, schedule });
  } else {
    current.facilities = (current.facilities ?? []).filter((f) => f.id !== id);
    if (!deleting) current.facilities.push(entry);
  }
  commitMedia(current, image, converted);
  if (old && (deleting || converted)) removeFiles(old.image);
  return deleting ? "deleted" : old ? "edited" : "added";
}

export type Achievement = Pick<Facility, "id" | "version" | "image"> & {
  student: string;
  competition: string;
  rank: string;
  level: string;
  date: string;
};
export function achievements() {
  return (media().achievements ?? []).sort(
    (a, b) =>
      b.date.localeCompare(a.date) || a.student.localeCompare(b.student, "id"),
  );
}
export function changeAchievement(data: FormData) {
  return changeListing(data, "achievements");
}
