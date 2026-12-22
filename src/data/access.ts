import "server-only";
import { query, mutate } from "./cloud";
import { cookies } from "next/headers";
import {
  createHmac,
  randomUUID,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { field, read, write } from "./office";
export type Role = "owner" | "admin" | "editor";
type Account = {
  id: string;
  name: string;
  role: "admin" | "editor";
  version: string;
  salt: string;
  hash: string;
};
const accountsSync = () => read<Account[]>("accounts.json", []);
const key = process.env.SCHOOL_ADMIN_KEY || "";
const cookie = "sekolah_session";
const sign = (v: string) =>
  createHmac("sha256", key)
    .update("session:" + v)
    .digest();
export async function session(): Promise<{ name: string; role: Role } | null> {
  const raw = (await cookies()).get(cookie)?.value || "";
  const [expiry, id, version, sig] = raw.split(".");
  if (
    key.length < 32 ||
    !sig ||
    sig.length !== 64 ||
    !(Number(expiry) > Date.now()) ||
    !/^([a-f0-9]{64})$/.test(sig) ||
    !timingSafeEqual(
      Buffer.from(sig, "hex"),
      sign([expiry, id, version].join(".")),
    )
  )
    return null;
  if (id === "owner") return { name: "Pemilik", role: "owner" };
  const a = (await accounts()).find(
    (a) => a.id === id && a.version === version,
  );
  return a ? { name: a.name, role: a.role } : null;
}
export async function allowed(level: Role = "editor") {
  const user = await session();
  return (
    !!user &&
    (level === "editor" || user.role === "owner" || user.role === level)
  );
}
export async function authenticate(data: FormData) {
  const mode = field(data, "access");
  const name = mode === "owner" ? "" : field(data, "username").toLowerCase();
  if (mode === "account" && !name) return false;
  const provided = String(data.get("key") ?? "");
  const password = name || key !== key.trim() ? provided : provided.trim();
  if (key.length < 32 || !password || password.length > 512) return false;
  let id = "owner",
    version = "1";
  if (name) {
    const account = (await accounts()).find((a) => a.name === name);
    const hash = scryptSync(password, account?.salt || "unavailable", 64);
    if (!account || !timingSafeEqual(hash, Buffer.from(account.hash, "hex")))
      return false;
    id = account.id;
    version = account.version;
  } else if (!timingSafeEqual(sign(password), sign(key))) return false;
  const body = [Date.now() + 3600000, id, version].join(".");
  (await cookies()).set(cookie, body + "." + sign(body).toString("hex"), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 3600,
  });
  return true;
}
function changeAccountSync(data: FormData) {
  const list = accountsSync(),
    id = field(data, "id"),
    old = list.find((a) => a.id === id);
  if (id && (!old || old.version !== field(data, "version"))) return "conflict";
  if (field(data, "action") === "delete") {
    if (!old || !data.has("confirm")) return "invalid";
    write(
      "accounts.json",
      list.filter((a) => a !== old),
    );
    return "deleted";
  }
  const name = field(data, "username").toLowerCase(),
    role = field(data, "role"),
    password = String(data.get("password") ?? "");
  if (
    !/^[a-z0-9][a-z0-9._-]{2,31}$/.test(name) ||
    name === "owner" ||
    !["admin", "editor"].includes(role) ||
    ((!old || password) && password.trim().length < 12) ||
    password.length > 128
  )
    return "invalid";
  if (list.some((a) => a.name === name && old !== a)) return "duplicate";
  const salt = randomBytes(16).toString("hex");
  const secret = password
    ? { salt, hash: scryptSync(password, salt, 64).toString("hex") }
    : { salt: old!.salt, hash: old!.hash };
  write("accounts.json", [
    ...list.filter((a) => a !== old),
    { id: id || randomUUID(), name, role, version: randomUUID(), ...secret },
  ]);
  return "saved";
}

export const accounts = query(accountsSync);
export const changeAccount = mutate(changeAccountSync);
