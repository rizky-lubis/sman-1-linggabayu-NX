"use client";
import { useEffect, useRef, useState } from "react";
import Crest from "./Crest";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menus = [
  { name: "Beranda", url: "/" },
  {
    name: "Tentang",
    items: [
      ["Profil sekolah", "/profil"],
      ["Guru dan tenaga kependidikan", "/guru"],
      ["Fasilitas sekolah", "/fasilitas"],
      ["Sambutan", "/profil/sambutan"],
      ["Visi dan misi", "/profil/visi-misi"],
      ["Sejarah", "/profil/sejarah"],
    ],
  },
  { name: "Berita", url: "/berita" },
  {
    name: "Pojok Siswa",
    items: [
      ["Agenda sekolah", "/agenda"],
      ["Pengumuman", "/berita?jenis=Pengumuman"],
      ["Prestasi siswa", "/prestasi"],
      ["Ekstrakurikuler", "/ekstrakurikuler"],
    ],
  },
  { name: "Galeri", url: "/galeri" },
  { name: "SPMB", url: "/ppdb" },
  { name: "Hubungi kami", url: "/kontak" },
];
export default function Navbar({
  logo,
  name,
  region,
}: {
  logo: string;
  name: string;
  region: string;
}) {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState("");
  const path = usePathname();
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open && !sub) return;
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    const breakpoint = matchMedia("(max-width: 1090px)");
    document.addEventListener("pointerdown", outside);
    breakpoint.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      breakpoint.removeEventListener("change", close);
    };
  }, [open, sub]);
  function close() {
    setOpen(false);
    setSub("");
  }
  return (
    <header
      ref={header}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (open) toggle.current?.focus();
          else
            panel.current
              ?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')
              ?.focus();
          close();
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          close();
      }}
    >
      <div className="wrap">
        <Link className="brand" href="/" onClick={close}>
          <Crest src={logo} />
          <span>{name}</span>
          <small>{region}</small>
        </Link>
        <Link
          href="/cari"
          className="openSearch"
          onClick={close}
          aria-label="Cari di situs"
          title="Cari di situs"
        >
          <svg
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15.5 15.5 5 5" />
          </svg>
        </Link>
        <button
          className="menu"
          ref={toggle}
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => (open ? close() : setOpen(true))}
        >
          {open ? "Tutup" : "Menu"}
          <svg
            aria-hidden="true"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path
              d={open ? "M5 5l14 14M19 5 5 19" : "M3 6h18M3 12h18M3 18h18"}
            />
          </svg>
        </button>
        <nav
          id="nav"
          ref={panel}
          data-sub={(open && sub) || undefined}
          aria-label="Utama"
          className={open ? "open" : ""}
        >
          {menus.map(({ name, url, items }) =>
            url ? (
              <Link
                key={url}
                onClick={close}
                href={url}
                aria-current={
                  path === url || path.startsWith(url + "/")
                    ? "page"
                    : undefined
                }
              >
                {name}
              </Link>
            ) : (
              <div
                className="group"
                data-selected={sub === name || undefined}
                data-active={
                  items?.some(([, href]) => href === path) || undefined
                }
                key={name}
                onBlur={(e) => {
                  if (
                    e.relatedTarget &&
                    !e.currentTarget.contains(e.relatedTarget)
                  )
                    setSub("");
                }}
              >
                <button
                  type="button"
                  aria-expanded={sub === name}
                  aria-label={
                    open && sub === name
                      ? "Kembali ke menu utama dari " + name
                      : undefined
                  }
                  onClick={() => {
                    if (panel.current) panel.current.scrollTop = 0;
                    setSub(sub === name ? "" : name);
                  }}
                >
                  {name}
                  <span aria-hidden />
                </button>
                {sub === name && (
                  <div className="dropdown">
                    {items?.map(([title, href]) => (
                      <Link
                        href={href}
                        onClick={close}
                        key={href}
                        aria-current={path === href ? "page" : undefined}
                      >
                        {title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}
