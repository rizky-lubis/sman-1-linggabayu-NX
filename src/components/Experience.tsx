"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
export function Theme() {
  const select = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (select.current)
      select.current.value = document.documentElement.dataset.theme || "auto";
  }, []);
  return (
    <label className="themeChoice">
      Tema
      <select
        ref={select}
        onChange={(e) => {
          const value = e.target.value;
          document.documentElement.dataset.theme =
            value === "auto" ? "" : value;
          try {
            localStorage.setItem("school-theme", value);
          } catch {}
        }}
      >
        <option value="auto">Ikuti perangkat</option>
        <option value="light">Terang</option>
        <option value="dark">Gelap</option>
      </select>
    </label>
  );
}
export function Motion() {
  const path = usePathname();
  const last = useRef(path);
  useEffect(() => {
    const changed = last.current !== path;
    last.current = path;
    const main = document.getElementById("isi");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (!main || reduce.matches || !main.animate) return;
    const enter = changed
      ? main.animate([{ opacity: 0.68 }, { opacity: 1 }], {
          duration: 220,
          easing: "ease-out",
        })
      : undefined;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduce.matches)
          entry.target.animate(
            [
              { opacity: 0.4, transform: "translateY(12px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 420, easing: "cubic-bezier(.2,.7,.3,1)" },
          );
      }
    });
    if (!path.startsWith("/admin"))
      main
        .querySelectorAll(
          ".about,.story,.tile,.enrol,.row,.facilityGrid article,.schoolCollection article,[data-history]>div,.directory article",
        )
        .forEach((el) => {
          if (el.getBoundingClientRect().top >= innerHeight)
            observer.observe(el);
        });
    return () => {
      observer.disconnect();
      enter?.cancel();
    };
  }, [path]);
  return null;
}
