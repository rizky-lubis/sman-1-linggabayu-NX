"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
const items = [
  ["", "Dasbor", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
  ["/agenda", "Agenda sekolah", "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 15h3"],
  ["/profil", "Profil sekolah", "M2 9l10-6 10 6H2zm2 12h16M6 12v6m6-6v6m6-6v6"],
  [
    "/media",
    "Logo, beranda dan galeri",
    "M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8h1v1h-1z",
  ],
  [
    "/guru",
    "Guru dan tenaga kependidikan",
    "M16 21v-2a7 6 0 0 0-14 0v2M9 3a4 4 0 1 0 .01 0M16 4q6 4 0 7m1 3q5 1 5 6",
  ],
  [
    "/fasilitas",
    "Fasilitas sekolah",
    "M4 21V3h12v18M2 21h20V11h-6M8 7h4m-4 5h4m-4 5h4",
  ],
  [
    "/ekstrakurikuler",
    "Ekstrakurikuler",
    "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5",
  ],
  [
    "/prestasi",
    "Prestasi siswa",
    "M7 3h10v7a5 5 0 0 1-10 0zM7 5H2q0 7 6 7m9-7h5q0 7-6 7m-4 3v6m-5 0h10",
  ],
  ["/akun", "Akun pengelola", "M12 3l9 3v6q0 5-9 10-9-5-9-10V6zM8 11l3 3 5-5"],
  ["/cadangan", "Cadangan konten", "M3 5h18v5H3zM5 10v10h14V10M10 14h4"],
];
export default function Sidebar({ role }: { role: string }) {
  const path = usePathname(),
    [open, toggle] = useState(false);
  return (
    <aside
      className="adminSide"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.currentTarget.querySelector("button")?.focus();
          toggle(false);
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          toggle(false);
      }}
    >
      <strong>Ruang pengelola</strong>
      <button
        aria-controls="adminLinks"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        Menu pengelola <span>{open ? "−" : "+"}</span>
      </button>
      <div id="adminLinks" data-open={open}>
        {items
          .filter(
            ([slug]) =>
              slug === "" ||
              slug === "/agenda" ||
              role === "owner" ||
              (role === "admin" && !["/akun", "/cadangan"].includes(slug)),
          )
          .map(([slug, label, d]) => (
            <Link
              key={slug}
              href={"/admin" + slug}
              aria-current={path === "/admin" + slug ? "page" : undefined}
              onClick={() => toggle(false)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden
              >
                <path d={d} />
              </svg>
              {label}
            </Link>
          ))}
      </div>
    </aside>
  );
}
