"use server";
import { authorized } from "../actions";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { changeClub } from "@/data/media";

export async function updateClub(data: FormData) {
  if (!(await authorized())) redirect("/admin?status=gagal");
  let status;
  try {
    status = await changeClub(data);
  } catch {
    status = "disk";
  }
  const query = new URLSearchParams({ status });
  if (["added", "edited", "deleted"].includes(status)) {
    revalidatePath("/ekstrakurikuler");
    revalidatePath("/admin/ekstrakurikuler");
  } else if (
    data.get("id") &&
    data.get("action") === "save" &&
    status !== "conflict"
  ) {
    query.set("edit", String(data.get("id")));
  }
  redirect("/admin/ekstrakurikuler?" + query);
}
