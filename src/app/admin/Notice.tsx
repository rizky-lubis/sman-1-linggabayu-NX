"use client";
import { useEffect, useState } from "react";
export default function Notice({
  status,
  children,
}: {
  status: string;
  children: React.ReactNode;
}) {
  const [hidden, hide] = useState(false);
  useEffect(() => {
    const reset = () => hide(false);
    document.addEventListener("submit", reset);
    return () => document.removeEventListener("submit", reset);
  }, []);
  const success = [
    "saved",
    "terbit",
    "draf",
    "deleted",
    "added",
    "edited",
    "reset",
    "restored",
  ].includes(status);
  if (hidden) return null;
  return (
    <div
      className="officeNotice"
      data-ok={success}
      role={success ? "status" : "alert"}
    >
      <b aria-hidden>{success ? "✓" : "!"}</b>
      <span>{children}</span>
      <button
        type="button"
        aria-label="Tutup pemberitahuan"
        onClick={() => hide(true)}
      >
        ×
      </button>
    </div>
  );
}
