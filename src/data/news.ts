import "server-only";
import { query, mutate, current } from "./cloud";
import { mediaSync as media } from "./media";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type Post = {
  slug: string;
  title: string;
  body: string;
  category: "Berita" | "Pengumuman" | "Prestasi" | "Ekstrakurikuler";
  date: string;
  published: boolean;
  source?: string;
  photoId?: string;
  version: string;
};

const folder = process.env.SCHOOL_DATA || path.join(process.cwd(), "storage");
const file = path.join(/* turbopackIgnore: true */ folder, "posts.json");
const initial: Post[] = [
  {
    slug: "panduan-spmb-sumut-2026",
    title: "Panduan SPMB Sumatera Utara tahun ajaran 2026/2027",
    body: "Pemerintah Provinsi Sumatera Utara telah menerbitkan petunjuk teknis penerimaan murid baru untuk SMA dan SMK tahun ajaran 2026/2027.\n\nUntuk mencari SMAN 1 Lingga Bayu di portal provinsi, gunakan NPSN 10258041. Periksa tahun ajaran pada setiap dokumen sebelum menggunakannya. Panduan ini merupakan arsip untuk periode 2026/2027.",
    category: "Pengumuman",
    date: "2026-04-29",
    published: true,
    version: "1",
    source:
      "https://sumutprov.go.id/artikel/artikel/gubernur-sumut-tetapkan-juknis-spmb-2026-2027-prioritaskan-transparansi-dan-akses-berkeadilan",
  },
];

function allPostsSync(): Post[] {
  const state = current();
  if (state) return (state.docs["posts.json"] as Post[]) ?? initial;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return initial;
    throw error;
  }
}

function publishedPostsSync() {
  return allPostsSync()
    .filter((p) => p.published)
    .sort((a, b) => b.date.localeCompare(a.date));
}

// Single Node process. Keep the read, version check and atomic replacement synchronous.
function savePostSync(data: FormData) {
  const field = (name: string) => String(data.get(name) ?? "").trim();
  const posts = allPostsSync();
  const slug = field("slug");
  const old = posts.find((p) => p.slug === slug);
  if (slug && (!old || old.version !== field("version"))) return "konflik";
  const title = field("title"),
    body = field("body"),
    category = field("category");
  const action = field("action");
  if (
    !title ||
    !body ||
    title.length > 150 ||
    body.length > 15000 ||
    !["publish", "draft"].includes(action) ||
    (category !== "Berita" &&
      category !== "Pengumuman" &&
      category !== "Prestasi" &&
      category !== "Ekstrakurikuler")
  )
    return "invalid";
  const photoId = data.has("photoId") ? field("photoId") : old?.photoId;
  if (photoId && !media().photos.some((p) => p.id === photoId))
    return "invalid";
  const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const post: Post = {
    slug:
      slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 55) +
        "-" +
        randomUUID().slice(0, 8),
    title,
    body,
    category,
    published: action === "publish",
    date: old?.published ? old.date : today,
    source: old?.source,
    photoId: photoId || undefined,
    version: randomUUID(),
  };
  const state = current();
  if (state) {
    state.docs["posts.json"] = [post, ...posts.filter((p) => p.slug !== slug)];
    return post.published ? "terbit" : "draf";
  }
  mkdirSync(folder, { recursive: true });
  const tmp = file + "." + post.version + ".tmp";
  writeFileSync(
    tmp,
    JSON.stringify([post, ...posts.filter((p) => p.slug !== slug)], null, 2),
    { mode: 0o600 },
  );
  renameSync(tmp, file);
  return post.published ? "terbit" : "draf";
}

export function dateLabel(date: string) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  });
}

export const publishedPosts = query(publishedPostsSync);
export const allPosts = query(allPostsSync);
export const savePost = mutate(savePostSync);
