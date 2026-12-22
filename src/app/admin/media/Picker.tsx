"use client";
import Crest from "@/components/Crest";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { limit } from "@/data/photos";
async function fitUpload(file: File) {
  const image = await createImageBitmap(file);
  try {
    if (image.width * image.height > 50000000) throw Error("pixels");
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 2200 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("canvas");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.91, 0.79, 0.65]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality),
      );
      if (blob && blob.size <= 4 * 1024 * 1024)
        return new File([blob], "foto.webp", { type: blob.type });
    }
    throw Error("size");
  } finally {
    image.close();
  }
}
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
          onChange={async (e) => {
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
            const input = e.currentTarget;
            if (file.size <= 4 * 1024 * 1024) {
              setPreview(URL.createObjectURL(file));
              return;
            }
            const form = input.form;
            const block = (event: Event) => {
              event.preventDefault();
              event.stopImmediatePropagation();
            };
            form?.addEventListener("submit", block, true);
            input.disabled = true;
            setError("Menyiapkan foto untuk diunggah…");
            try {
              const photo = await fitUpload(file);
              const transfer = new DataTransfer();
              transfer.items.add(photo);
              input.files = transfer.files;
              setPreview(URL.createObjectURL(photo));
              setError("");
            } catch {
              input.value = "";
              setError(
                "Foto tidak bisa diproses. Pilih gambar hingga 50 megapiksel atau gunakan berkas di bawah 4 MB.",
              );
            } finally {
              input.disabled = false;
              form?.removeEventListener("submit", block, true);
            }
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
