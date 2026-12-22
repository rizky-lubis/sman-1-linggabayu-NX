"use server";
import { authorized } from "../actions";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { changeAchievement } from "@/data/media";

export async function updateAchievement(data: FormData) {
  if (!(await authorized())) redirect("/admin?status=gagal");
  let status;
  try {
    status = await changeAchievement(data);
  } catch {
    status = "disk";
  }
  const query = new URLSearchParams({ status });
  if (["added", "edited", "deleted"].includes(status)) {
    revalidatePath("/");
    revalidatePath("/prestasi");
    revalidatePath("/admin/prestasi");
  } else if (
    data.get("id") &&
    data.get("action") === "save" &&
    status !== "conflict"
  ) {
    query.set("edit", String(data.get("id")));
  }
  redirect("/admin/prestasi?" + query);
}
