"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { allowed, authenticate } from "@/data/access";
import { savePost } from "@/data/news";

const cookie = "sekolah_session";
export async function authorized() {
  return allowed("admin");
}
export async function login(data: FormData) {
  if (!(await authenticate(data)))
    redirect(
      data.get("access") === "account"
        ? "/admin?akses=akun&status=akungagal"
        : "/admin?status=kuncigagal",
    );
  redirect("/admin?status=masuk#isi");
}
export async function logout() {
  (await cookies()).set(cookie, "", { path: "/admin", maxAge: 0 });
  redirect("/admin");
}
export async function save(data: FormData) {
  if (!(await allowed())) redirect("/admin?status=gagal");
  let status;
  try {
    status = await savePost(data);
  } catch {
    status = "disk";
  }
  redirect("/admin?status=" + status);
}
