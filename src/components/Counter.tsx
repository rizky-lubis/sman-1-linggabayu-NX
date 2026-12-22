"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
export default function Counter() {
  const path = usePathname(),
    last = useRef("");
  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    if (path.startsWith("/admin") || navigator.doNotTrack === "1") return;
    try {
      const day = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
      let id = localStorage.getItem("school-visit");
      if (!id?.startsWith(day + ".")) {
        id =
          day +
          "." +
          Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
            b.toString(16).padStart(2, "0"),
          ).join("");
        localStorage.setItem("school-visit", id);
      }
      void fetch("/kunjungan", {
        method: "POST",
        headers: { "x-school-visit": id },
        keepalive: true,
      }).catch(() => {});
    } catch {}
  }, [path]);
  return null;
}
