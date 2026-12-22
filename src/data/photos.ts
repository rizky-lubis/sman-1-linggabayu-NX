export const categories = [
  "Kegiatan",
  "Akademik",
  "Olahraga",
  "Seni dan budaya",
  "Ekstrakurikuler",
  "Prestasi",
];
export const limit = 8 * 1024 * 1024;
export type Photo = {
  section?: string;
  id: string;
  title: string;
  date: string;
  category: string;
  version: string;
};
export const photoUrl = (id: string, small = false) =>
  "/media/" + id + (small ? "-sm" : "") + ".webp";
export const defaults = { logo: "/logo-lingga-bayu.png", hero: "/kelas.webp" };
