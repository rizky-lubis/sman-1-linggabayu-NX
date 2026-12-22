"use client";
import { calendarEntries, covers, labels } from "./dates";
import Link from "next/link";
import { useState } from "react";
import type { EventItem } from "@/data/office";
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date + "T12:00:00Z").toLocaleDateString("id-ID", {
    ...options,
    timeZone: "Asia/Jakarta",
  });
const pad = (n: number) => String(n).padStart(2, "0");
function CalendarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 128 100"
      width="125"
      height="98"
      fill="none"
    >
      <circle cx="64" cy="51" r="47" fill="var(--light)" />
      <g
        transform="rotate(-8 64 51)"
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <rect
          x="31"
          y="23"
          width="74"
          height="62"
          rx="9"
          fill="#49b8ef"
          stroke="#07529b"
        />
        <rect
          x="25"
          y="18"
          width="74"
          height="62"
          rx="9"
          fill="white"
          stroke="#07529b"
        />
        <path d="M26 36H98M42 12V24M81 12V24" stroke="#07529b" />
        <path
          d="M40 50h6m13 0h6m13 0h6M40 65h6m13 0h6"
          stroke="#77bfea"
          strokeWidth="5"
        />
        <circle cx="81" cy="65" r="6" fill="#ffdc32" stroke="#07529b" />
      </g>
    </svg>
  );
}
export default function Calendar({
  items,
  today,
}: {
  items: EventItem[];
  today: string;
}) {
  const [month, setMonth] = useState(today.slice(0, 7)),
    [selected, select] = useState("");
  const [year, m] = month.split("-").map(Number);
  const count = new Date(year, m, 0).getDate(),
    offset = (new Date(year, m - 1, 1).getDay() + 6) % 7;
  const all = calendarEntries(items);
  const list = all.filter(
      (e) => e.date.slice(0, 7) <= month && e.end.slice(0, 7) >= month,
    ),
    visible = selected ? list.filter((e) => covers(e, selected)) : list;
  const next = all.find((i) => i.date > month + "-31");
  function go(value: string) {
    setMonth(value);
    select("");
  }
  function move(step: number) {
    const next = new Date(year, m - 1 + step, 1);
    go(next.getFullYear() + "-" + pad(next.getMonth() + 1));
  }
  return (
    <div className="agendaLayout">
      <section className="monthPanel" aria-label="Kalender kegiatan">
        <div className="monthHead">
          <button
            aria-label="Bulan sebelumnya"
            disabled={month === "2000-01"}
            onClick={() => move(-1)}
          >
            ‹
          </button>
          <div>
            <select
              aria-label="Bulan"
              value={m}
              onChange={(e) => go(year + "-" + pad(Number(e.target.value)))}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {format("2026-" + pad(i + 1) + "-01", { month: "long" })}
                </option>
              ))}
            </select>
            <select
              aria-label="Tahun"
              value={year}
              onChange={(e) => go(e.target.value + "-" + pad(m))}
            >
              {Array.from({ length: 100 }, (_, i) => (
                <option key={i} value={2000 + i}>
                  {2000 + i}
                </option>
              ))}
            </select>
          </div>
          <button
            aria-label="Bulan berikutnya"
            disabled={month === "2099-12"}
            onClick={() => move(1)}
          >
            ›
          </button>
        </div>
        <div className="monthGrid">
          {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
            <span key={d}>{d}</span>
          ))}
          {Array.from({ length: count }, (_, i) => {
            const day = month + "-" + pad(i + 1),
              entries = list.filter((item) => covers(item, day)),
              kinds = [...new Set(entries.map((e) => e.kind))],
              red = (offset + i) % 7 === 6 || kinds.includes("holiday");
            return (
              <button
                key={day}
                data-red={red}
                title={entries
                  .map((e) => labels[e.kind] + " · " + e.title)
                  .join("\n")}
                style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                aria-label={[
                  format(day, { dateStyle: "full" }),
                  ...entries.map((e) => labels[e.kind] + " " + e.title),
                ].join(", ")}
                aria-pressed={day === selected}
                aria-current={day === today ? "date" : undefined}
                onClick={() => select(day === selected ? "" : day)}
              >
                {i + 1}
                <span aria-hidden="true" className="dayDots">
                  {kinds.map((kind) => (
                    <i key={kind} data-kind={kind} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
        <div className="monthFoot">
          <span className="redDay">Minggu dan libur nasional</span>
          <button
            className="secondary"
            onClick={() => {
              go(today.slice(0, 7));
              select(today);
            }}
          >
            Hari ini
          </button>
        </div>
        <div className="dateKey">
          {Object.entries(labels).map(([kind, label]) => (
            <span key={kind}>
              <i data-kind={kind} />
              {label}
            </span>
          ))}
        </div>
        <details className="calendarSources">
          <summary>Sumber dan cakupan kalender</summary>
          <p>
            Jadwal SMA mengikuti{" "}
            <a href="https://id.scribd.com/document/1058242759/Keputusan-Kadisdik-Provsu-ttg-Kalender-pendidikan-2026-2027">
              kalender pendidikan Sumatera Utara 2026/2027
            </a>
            . Rentang asesmen menunjukkan periode pelaksanaan. Jadwal tiap kelas
            mengikuti pengumuman sekolah.
          </p>
          <p>
            Libur nasional dan cuti bersama mengacu pada SKB 3 Menteri{" "}
            <a href="https://www.setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2026">
              2026
            </a>{" "}
            dan{" "}
            <a href="https://setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2027">
              2027
            </a>
            . Hari peringatan tidak otomatis menjadi hari libur.
          </p>
        </details>
      </section>
      <section
        className="schedule"
        aria-live="polite"
        aria-label="Daftar kegiatan"
      >
        <div className="agendaTitle">
          <small>{selected ? "Agenda harian" : "Agenda bulanan"} · WIB</small>
          <h2>
            {format(
              selected || month + "-01",
              selected
                ? {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                : { month: "long", year: "numeric" },
            )}
          </h2>
        </div>
        {(year < 2026 || year > 2027) && (
          <p className="calendarLimit">
            Hari libur nasional dan peringatan tersedia untuk 2026 dan 2027.
          </p>
        )}
        {visible.map((item) => (
          <article key={item.id} data-kind={item.kind}>
            <time dateTime={selected || item.date}>
              <b>{(selected || item.date).slice(-2)}</b>
              {format(selected || item.date, { month: "short" })}
            </time>
            <div>
              <small>
                <i data-kind={item.kind} />
                {labels[item.kind]}
                {item.time && " · " + item.time + " WIB"}
              </small>
              <h3>{item.title}</h3>
              {item.end !== item.date && (
                <div className="eventRange">
                  {format(item.date, { day: "numeric", month: "short" })} –{" "}
                  {format(item.end, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
              )}
              {item.place && <strong>{item.place}</strong>}
              {item.note && <p>{item.note}</p>}
            </div>
          </article>
        ))}
        {!visible.length && (
          <div className="agendaEmpty">
            <CalendarIcon />
            <h3>
              {selected
                ? "Tidak ada kegiatan terjadwal"
                : "Belum ada jadwal kegiatan"}
            </h3>
            <p>
              {selected
                ? "Pilih tanggal lain atau lihat seluruh agenda bulan ini."
                : "Jadwal bulan ini akan tampil setelah diumumkan oleh sekolah."}
            </p>
            {!selected && !!visible.length && next && (
              <Link href="/berita?jenis=Pengumuman">Lihat pengumuman →</Link>
            )}
          </div>
        )}
        {selected ? (
          <button className="secondary" onClick={() => select("")}>
            Lihat seluruh bulan
          </button>
        ) : (
          next && (
            <button onClick={() => go(next.date.slice(0, 7))}>
              Agenda {format(next.date, { month: "long", year: "numeric" })} →
            </button>
          )
        )}
      </section>
    </div>
  );
}
