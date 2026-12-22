"use server";
import { authorized } from "../actions";
import { changeMedia } from "@/data/media";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
export async function updateMedia(data: FormData) {
  if (!(await authorized())) redirect("/admin?status=gagal");
  let status;
  try {
    status = await changeMedia(data);
  } catch {
    status = "disk";
  }
  if (["saved", "deleted", "reset"].includes(status))
    revalidatePath("/", "layout");
  const kind = data.get("kind");
  if (kind === "portrait" || kind === "about")
    redirect("/admin/profil?bagian=" + kind + "&status=" + status);
  redirect("/admin/media?status=" + status);
}
