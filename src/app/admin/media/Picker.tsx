"use client";
import Crest from "@/components/Crest";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { limit } from "@/data/photos";
export function Picker({ kind, current }: { kind: string; current?: string }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  return (
    <>
      {(preview || current) && (
        <div className={"sample " + (kind === "hero" ? "heroPreview" : kind)}>
          {kind === "logo" ? (
            <Crest
              src={preview || current!}
              alt={preview ? "Pratinjau pilihan" : "Logo saat ini"}
            />
          ) : (
            <Image
              unoptimized
              fill
              src={preview || current!}
              alt={preview ? "Pratinjau pilihan" : "Gambar saat ini"}
            />
          )}
        </div>
      )}
      <label>
        {kind === "staff"
          ? current
            ? "Ganti foto (opsional)"
            : "Foto (opsional)"
          : kind === "photo" && current
            ? "Ganti foto (opsional)"
            : "Pilih gambar"}
        <input
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={kind !== "staff" && (!current || kind !== "photo")}
          onChange={(e) => {
            const file = e.target.files?.[0];
            setError("");
            setPreview("");
            if (!file) return;
            if (
              file.size > limit ||
              !["image/jpeg", "image/png", "image/webp"].includes(file.type)
            ) {
              e.target.value = "";
              setError("Gunakan JPG, PNG atau WebP hingga 8 MB.");
              return;
            }
            setPreview(URL.createObjectURL(file));
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function Submit({ text }: { text: string }) {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Menyimpan…" : text}</button>;
}
