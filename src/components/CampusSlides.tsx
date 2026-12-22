"use client";
import Image from "next/image";
import { useState } from "react";
type Slide = { src: string; title: string };
export default function CampusSlides({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const current = slides[index] ?? slides[0];
  const change = (n: number) =>
    setIndex((i) => (i + n + slides.length) % slides.length);
  return (
    <>
      <picture key={current.src}>
        {current.src.startsWith("/media/") && (
          <>
            <source
              media="(max-width: 760px)"
              srcSet={current.src + "?w=828"}
            />
            <source
              media="(max-width: 1280px)"
              srcSet={current.src + "?w=1280"}
            />
          </>
        )}
        <Image
          src={current.src}
          alt={current.title}
          fill
          unoptimized
          fetchPriority="high"
          loading="eager"
        />
      </picture>
      {slides.length > 1 && (
        <div className="slideBar wrap" role="group" aria-label="Foto sekolah">
          <span aria-live="polite" aria-atomic="true">
            <b>{String(index + 1).padStart(2, "0")}</b> /{" "}
            {String(slides.length).padStart(2, "0")}
            <span className="slideTitle">{current.title}</span>
          </span>
          {[-1, 1].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={
                n === 1 ? "Foto sekolah berikutnya" : "Foto sekolah sebelumnya"
              }
              onClick={() => change(n)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d={n === 1 ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
              </svg>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
