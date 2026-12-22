"use client";
import { useState } from "react";
export default function ShareArticle({ title }: { title: string }) {
  const [message, setMessage] = useState(""),
    [manual, setManual] = useState("");
  const url = () => location.origin + location.pathname;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setMessage("Tautan disalin.");
      setManual("");
    } catch {
      setManual(url());
      setMessage("Pilih dan salin tautan berikut.");
    }
  }
  function share(channel: string) {
    const link = encodeURIComponent(url()),
      text = encodeURIComponent(title);
    const target =
      channel === "WhatsApp"
        ? "https://wa.me/?text=" + text + "%0A" + link
        : channel === "Facebook"
          ? "https://www.facebook.com/sharer/sharer.php?u=" + link
          : "https://t.me/share/url?url=" + link + "&text=" + text;
    window.open(target, "_blank", "noopener,noreferrer");
  }
  return (
    <section className="shareArticle" aria-label="Bagikan tulisan">
      <strong>Bagikan tulisan</strong>
      <div>
        {["WhatsApp", "Facebook", "Telegram"].map((name) => (
          <button key={name} onClick={() => share(name)}>
            {name} ↗
          </button>
        ))}
        <button className="secondary" onClick={copy}>
          Salin tautan
        </button>
      </div>
      <span role="status">{message}</span>
      {manual && (
        <input
          aria-label="Tautan tulisan"
          readOnly
          value={manual}
          onFocus={(e) => e.target.select()}
        />
      )}
    </section>
  );
}
