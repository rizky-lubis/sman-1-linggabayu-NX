"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import { photoUrl, type Photo } from "@/data/photos";
const dateLabel = (date: string) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  });
export default function Gallery({
  photos,
  compact = false,
}: {
  photos: Photo[];
  compact?: boolean;
}) {
  const [category, setCategory] = useState("Semua");
  const [index, setIndex] = useState<number | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const list =
    category === "Semua"
      ? photos
      : photos.filter((p) => p.category === category);
  const active = index === null ? undefined : list[index];
  const move = (n: number) =>
    setIndex((i) => ((i ?? 0) + n + list.length) % list.length);
  return (
    <>
      {!compact && (
        <div
          className="actions filters"
          role="group"
          aria-label="Kategori foto"
        >
          {["Semua", ...new Set(photos.map((p) => p.category))].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              className={category === c ? "" : "secondary"}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <div
        className={"galleryGrid" + (compact ? " featured" : "")}
        data-count={list.length}
      >
        {list.map((p, i) => (
          <button
            type="button"
            key={p.id}
            className="tile"
            id={compact ? undefined : p.id}
            onClick={() => {
              setIndex(i);
              dialog.current?.showModal();
            }}
          >
            {!compact && i === 0 ? (
              <span className="albumPhoto">
                <Image
                  src={photoUrl(p.id, true)}
                  unoptimized
                  fill
                  alt=""
                  loading="eager"
                />
              </span>
            ) : (
              <Image src={photoUrl(p.id, true)} unoptimized fill alt="" />
            )}
            <span className="caption">
              <small>{p.category}</small>
              <strong>{p.title}</strong>
              <time dateTime={p.date}>{dateLabel(p.date)}</time>
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Foto kegiatan"
        onClose={() => setIndex(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <div className="viewer">
          <button
            className="closePhoto"
            aria-label="Tutup foto"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          {active && (
            <>
              <div
                className="fullPhoto"
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  touch.current =
                    e.touches.length === 1
                      ? { x: t.clientX, y: t.clientY }
                      : null;
                }}
                onTouchEnd={(e) => {
                  const start = touch.current;
                  touch.current = null;
                  if (!start || list.length < 2) return;
                  const t = e.changedTouches[0],
                    dx = t.clientX - start.x;
                  if (
                    Math.abs(dx) > 50 &&
                    Math.abs(dx) > Math.abs(t.clientY - start.y) * 1.5
                  )
                    move(dx > 0 ? -1 : 1);
                }}
              >
                <Image
                  unoptimized
                  fill
                  src={photoUrl(active.id)}
                  alt={active.title}
                />
              </div>
              <div className="controls">
                {list.length > 1 && (
                  <button aria-label="Foto sebelumnya" onClick={() => move(-1)}>
                    ←
                  </button>
                )}
                <div aria-live="polite">
                  <strong>{active.title}</strong>
                  <br />
                  {dateLabel(active.date)} · {(index ?? 0) + 1} / {list.length}
                </div>
                {list.length > 1 && (
                  <button aria-label="Foto berikutnya" onClick={() => move(1)}>
                    →
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
