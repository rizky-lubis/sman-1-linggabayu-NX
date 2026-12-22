import type { EventItem } from "@/data/office";
export const labels = {
  holiday: "Libur nasional",
  leave: "Cuti bersama",
  break: "Libur sekolah",
  academic: "Akademik",
  observance: "Peringatan",
  school: "Kegiatan sekolah",
};
type Kind = keyof typeof labels;
export type CalendarEntry = EventItem & { kind: Kind; end: string };
type Dates = [string, string, string?][];
const dates: CalendarEntry[] = [];
function add(kind: Kind, rows: Dates) {
  for (const [date, title, end = date] of rows)
    dates.push({
      id: kind + date + title,
      version: "",
      date,
      end,
      title,
      kind,
      note: "",
      time: "",
      place: "",
    });
}
// SKB 3 Menteri. Keep national holidays distinct from collective leave.
add("holiday", [
  ["2026-01-01", "Tahun Baru 2026"],
  ["2026-01-16", "Isra Mikraj Nabi Muhammad SAW"],
  ["2026-02-17", "Tahun Baru Imlek"],
  ["2026-03-19", "Nyepi"],
  ["2026-03-21", "Idulfitri", "2026-03-22"],
  ["2026-04-03", "Wafat Yesus Kristus"],
  ["2026-04-05", "Paskah"],
  ["2026-05-01", "Hari Buruh Internasional"],
  ["2026-05-14", "Kenaikan Yesus Kristus"],
  ["2026-05-27", "Iduladha"],
  ["2026-05-31", "Waisak"],
  ["2026-06-01", "Hari Lahir Pancasila"],
  ["2026-06-16", "Tahun Baru Islam"],
  ["2026-08-17", "Hari Kemerdekaan RI"],
  ["2026-08-25", "Maulid Nabi Muhammad SAW"],
  ["2026-12-25", "Natal"],
  ["2027-01-01", "Tahun Baru 2027"],
  ["2027-01-05", "Isra Mikraj Nabi Muhammad SAW"],
  ["2027-02-06", "Tahun Baru Imlek"],
  ["2027-03-08", "Nyepi"],
  ["2027-03-10", "Idulfitri", "2027-03-11"],
  ["2027-03-26", "Wafat Yesus Kristus"],
  ["2027-03-28", "Paskah"],
  ["2027-05-01", "Hari Buruh Internasional"],
  ["2027-05-06", "Kenaikan Yesus Kristus"],
  ["2027-05-17", "Iduladha"],
  ["2027-05-20", "Waisak"],
  ["2027-06-01", "Hari Lahir Pancasila"],
  ["2027-06-06", "Tahun Baru Islam"],
  ["2027-08-15", "Maulid Nabi Muhammad SAW"],
  ["2027-08-17", "Hari Kemerdekaan RI"],
  ["2027-12-25", "Natal"],
  ["2027-12-26", "Isra Mikraj Nabi Muhammad SAW"],
]);
add("leave", [
  ["2026-02-16", "Tahun Baru Imlek"],
  ["2026-03-18", "Nyepi"],
  ["2026-03-20", "Idulfitri"],
  ["2026-03-23", "Idulfitri", "2026-03-24"],
  ["2026-05-15", "Kenaikan Yesus Kristus"],
  ["2026-05-28", "Iduladha"],
  ["2026-12-24", "Natal"],
  ["2027-02-05", "Tahun Baru Imlek"],
  ["2027-03-09", "Idulfitri"],
  ["2027-03-12", "Idulfitri"],
  ["2027-03-15", "Idulfitri"],
  ["2027-03-25", "Wafat Yesus Kristus"],
  ["2027-05-18", "Iduladha"],
  ["2027-05-19", "Waisak"],
  ["2027-12-24", "Natal"],
]);
// Kalender SMA Sumatera Utara TA 2026/2027, keputusan 8 Juni 2026.
add("academic", [
  ["2026-07-13", "Awal tahun ajaran 2026/2027"],
  ["2026-07-13", "Pengenalan lingkungan sekolah (MPLS)", "2026-07-17"],
  ["2026-09-14", "Asesmen tengah semester ganjil", "2026-09-18"],
  ["2026-10-26", "Perkiraan pelaksanaan TKA", "2026-11-06"],
  ["2026-11-30", "Asesmen akhir semester ganjil", "2026-12-10"],
  ["2026-12-18", "Pembagian rapor semester ganjil"],
  ["2027-01-04", "Awal semester genap"],
  ["2027-03-01", "Asesmen tengah semester genap", "2027-03-05"],
  ["2027-04-12", "Asesmen sekolah", "2027-04-20"],
  ["2027-05-03", "Pengumuman kelulusan"],
  ["2027-06-02", "Asesmen akhir semester genap", "2027-06-11"],
  ["2027-06-18", "Pembagian rapor semester genap"],
  ["2027-07-12", "Awal tahun ajaran 2027/2028"],
]);
add("break", [
  ["2026-12-21", "Libur semester ganjil", "2026-12-31"],
  ["2027-02-08", "Libur awal Ramadan", "2027-02-10"],
  ["2027-03-08", "Libur khusus Idulfitri"],
  ["2027-03-12", "Libur khusus Idulfitri"],
  ["2027-03-15", "Libur khusus Idulfitri", "2027-03-16"],
  ["2027-05-18", "Libur khusus Iduladha"],
  ["2027-06-21", "Libur semester genap", "2027-07-09"],
]);
const observances: Dates = [
  ["04-21", "Hari Kartini"],
  ["05-02", "Hari Pendidikan Nasional"],
  ["05-20", "Hari Kebangkitan Nasional"],
  ["07-23", "Hari Anak Nasional"],
  ["08-14", "Hari Pramuka"],
  ["09-09", "Hari Olahraga Nasional"],
  ["10-01", "Hari Kesaktian Pancasila"],
  ["10-02", "Hari Batik Nasional"],
  ["10-22", "Hari Santri"],
  ["10-28", "Hari Sumpah Pemuda"],
  ["11-10", "Hari Pahlawan"],
  ["11-25", "Hari Guru Nasional"],
  ["12-22", "Hari Ibu"],
];
for (const year of [2026, 2027])
  add(
    "observance",
    observances.map(([day, title]) => [year + "-" + day, title]),
  );
export function calendarEntries(items: EventItem[]) {
  const local: CalendarEntry[] = items.map((item) => ({
    ...item,
    kind: "school",
    end: item.date,
  }));
  return [...dates, ...local].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
}
export const covers = (event: CalendarEntry, day: string) =>
  event.date <= day && event.end >= day;
