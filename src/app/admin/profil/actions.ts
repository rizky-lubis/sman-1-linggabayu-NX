"use server";
import { authorized } from "../actions";
import { isSection, saveProfile } from "@/data/profile";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export async function updateProfile(data: FormData) {
  if (!(await authorized())) redirect("/admin?status=gagal");
  const section = String(data.get("section"));
  if (!isSection(section)) redirect("/admin/profil?status=invalid");
  let status;
  try {
    status = await saveProfile(section, data);
  } catch {
    status = "disk";
  }
  if (status === "saved") revalidatePath("/", "layout");
  redirect("/admin/profil?bagian=" + section + "&status=" + status);
}
