"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { allowed, changeAccount, type Role } from "@/data/access";
import { changeEvent } from "@/data/office";
import { backupChange } from "@/data/backup";
async function run(
  role: Role,
  path: string,
  data: FormData,
  change: (form: FormData) => Promise<string>,
) {
  if (!(await allowed(role))) redirect("/admin?status=gagal");
  let status;
  try {
    status = await change(data);
  } catch {
    status = "disk";
  }
  if (["saved", "deleted", "restored"].includes(status))
    revalidatePath("/", "layout");
  redirect("/admin/" + path + "?status=" + status);
}
export async function accountAction(data: FormData) {
  await run("owner", "akun", data, changeAccount);
}
export async function eventAction(data: FormData) {
  await run("editor", "agenda", data, changeEvent);
}
export async function backupAction(data: FormData) {
  await run("owner", "cadangan", data, backupChange);
}
