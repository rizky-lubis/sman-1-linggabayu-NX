"use server";
import { authorized } from "../actions";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { changeFacility } from "@/data/media";

export async function updateFacility(data: FormData) {
  if (!(await authorized())) redirect("/admin?status=gagal");
  let status;
  try {
    status = await changeFacility(data);
  } catch {
    status = "disk";
  }
  const result = new URLSearchParams({ status });
  if (["added", "edited", "deleted"].includes(status)) {
    revalidatePath("/fasilitas");
    revalidatePath("/admin/fasilitas");
  } else if (
    data.get("id") &&
    data.get("action") === "save" &&
    status !== "conflict"
  ) {
    result.set("edit", String(data.get("id")));
  }
  redirect("/admin/fasilitas?" + result);
}
