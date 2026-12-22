"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { photoUrl } from "@/data/photos";
export default function ArticlePreview() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [article, setArticle] = useState({
    title: "",
    body: "",
    category: "",
    photoId: "",
  });
  return (
    <>
      <button
        type="button"
        className="secondary"
        onClick={(e) => {
          const form = e.currentTarget.form;
          if (!form) return;
          const values = new FormData(form);
          const value = (k: string) => String(values.get(k) ?? "").trim();
          setArticle({
            title: value("title"),
            body: value("body"),
            category: value("category"),
            photoId: value("photoId"),
          });
          dialog.current?.showModal();
        }}
      >
        Pratinjau
      </button>
      <dialog
        className="articlePreview"
        ref={dialog}
        aria-label="Pratinjau tulisan"
      >
        <div>
          <strong>Pratinjau tulisan</strong>
          <button
            type="button"
            className="secondary"
            onClick={() => dialog.current?.close()}
          >
            Tutup
          </button>
        </div>
        <article className="paper">
          <small>{article.category}</small>
          <h1>{article.title || "Judul tulisan"}</h1>
          {article.photoId && (
            <figure className="newsPhoto">
              <Image
                unoptimized
                width={960}
                height={540}
                src={photoUrl(article.photoId)}
                alt="Foto pilihan"
              />
            </figure>
          )}
          <p className="proseProfile">
            {article.body || "Isi tulisan akan tampil di sini."}
          </p>
        </article>
      </dialog>
    </>
  );
}
