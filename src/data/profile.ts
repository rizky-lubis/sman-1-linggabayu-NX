import "server-only";
import { query, mutate, current } from "./cloud";
import { mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { schoolInfo as base } from "./school";

export const sections = {
  identitas: "Identitas",
  kontak: "Kontak",
  sambutan: "Kepala sekolah",
  sejarah: "Sejarah",
  "visi-misi": "Visi dan misi",
};
export type Section = keyof typeof sections;
export function isSection(key: string): key is Section {
  return Object.hasOwn(sections, key);
}
const defaults = {
  name: base.name,
  npsn: base.npsn,
  akreditasi: base.akreditasi,
  naungan: base.naungan,
  luasTanah: base.luasTanah,
  motto: base.motto,
  description:
    "SMA Negeri 1 Lingga Bayu berada di Jalan Pendidikan, Simpang Gambir, Kabupaten Mandailing Natal, Sumatera Utara.",
  address: base.alamat.lengkap,
  village: base.alamat.desa,
  region: "Mandailing Natal",
  email: base.email,
  lat: String(base.koordinat.lat),
  lng: String(base.koordinat.lng),
  principal: "",
  welcome:
    "Selamat datang di situs SMAN 1 Lingga Bayu. Kami menyambut siswa, orang tua, alumni, dan calon murid yang ingin mengenal sekolah di Simpang Gambir ini.\n\nSilakan baca kabar sekolah untuk mengikuti pengumuman terbaru. Untuk pertanyaan atau masukan, gunakan halaman kontak.",
  history: "",
  visi: base.visi + ".",
  misi: base.misi.map((m) => m + ".").join("\n"),
};
type Field = keyof typeof defaults;
type Definition = [Field, string, number, number?];
export const fields: Record<Section, Definition[]> = {
  identitas: [
    ["name", "Nama sekolah", 90],
    ["motto", "Semboyan", 160],
    ["description", "Pengantar profil dan beranda", 1800, 6],
    ["npsn", "NPSN (8 digit)", 8],
    ["akreditasi", "Akreditasi", 35],
    ["naungan", "Naungan", 120],
    ["luasTanah", "Luas tanah beserta satuan", 60],
  ],
  kontak: [
    ["address", "Alamat lengkap", 500, 3],
    ["village", "Desa atau kelurahan", 80],
    ["region", "Kabupaten atau kota", 80],
    ["email", "Email sekolah", 180],
    ["lat", "Lintang (−90 hingga 90)", 20],
    ["lng", "Bujur (−180 hingga 180)", 20],
  ],
  sambutan: [
    ["principal", "Nama kepala sekolah beserta gelar (opsional)", 150],
    ["welcome", "Sambutan kepala sekolah", 20000, 14],
  ],
  sejarah: [["history", "Sejarah sekolah", 30000, 16]],
  "visi-misi": [
    ["visi", "Visi", 2000, 4],
    ["misi", "Misi (satu poin per baris tanpa nomor)", 12000, 10],
  ],
};
const folder = process.env.SCHOOL_DATA || path.join(process.cwd(), "storage");
const file = path.join(/* turbopackIgnore: true */ folder, "profile.json");
type Profile = typeof defaults & { versions: Partial<Record<Section, string>> };
function profileSync(): Profile {
  const state = current();
  if (state)
    return {
      ...defaults,
      versions: {},
      ...(state.docs["profile.json"] as Partial<Profile>),
    };
  try {
    return {
      ...defaults,
      versions: {},
      ...JSON.parse(readFileSync(file, "utf8")),
    };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT")
      return { ...defaults, versions: {} };
    throw e;
  }
}
function saveProfileSync(section: Section, data: FormData) {
  const p = profileSync();
  if ((p.versions[section] || "initial") !== data.get("version"))
    return "conflict";
  for (const [key, , limit] of fields[section]) {
    const value = data.get(key);
    if (
      typeof value !== "string" ||
      value.length > limit ||
      (!value.trim() && key !== "principal")
    )
      return "invalid";
    p[key] = value.replace(/\r\n?/g, "\n").trim();
  }
  if (section === "identitas" && !/^\d{8}$/.test(p.npsn)) return "npsn";
  if (section === "kontak") {
    if (!/^[^\s@?#&]+@[^\s@?#&]+\.[^\s@?#&]+$/.test(p.email)) return "email";
    if (
      [p.lat, p.lng].some(
        (v, i) =>
          !/^-?\d+(\.\d+)?$/.test(v) || Math.abs(Number(v)) > (i ? 180 : 90),
      )
    )
      return "coords";
  }
  if (section === "visi-misi")
    p.misi = p.misi
      .split("\n")
      .map((m) => m.trim())
      .filter(Boolean)
      .join("\n");
  p.versions[section] = randomUUID();
  const state = current();
  if (state) {
    state.docs["profile.json"] = p;
    return "saved";
  }
  mkdirSync(folder, { recursive: true });
  const tmp = file + "." + p.versions[section] + ".tmp";
  writeFileSync(tmp, JSON.stringify(p, null, 2));
  renameSync(tmp, file);
  return "saved";
}

export const profile = query(profileSync);
export const saveProfile = mutate(saveProfileSync);
