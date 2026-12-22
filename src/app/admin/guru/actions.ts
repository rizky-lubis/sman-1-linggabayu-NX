"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authorized } from "../actions";
import { changeStaff } from "@/data/media";

export async function updateStaff(data: FormData) {
  if (!(await authorized())) redirect("/admin?status=gagal");
  let status;
  try {
    status = await changeStaff(data);
  } catch {
    status = "disk";
  }
  if (["added", "edited", "deleted"].includes(status)) {
    revalidatePath("/guru");
    revalidatePath("/admin/guru");
  }
  const id = String(data.get("id") ?? "");
  const retry =
    id && ["choice", "image", "invalid", "size", "disk"].includes(status)
      ? "&edit=" + encodeURIComponent(id)
      : "";
  redirect("/admin/guru?status=" + status + retry);
}
