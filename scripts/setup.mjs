import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
const key = randomBytes(32).toString("hex");
writeFileSync(".env.local", "SCHOOL_ADMIN_KEY=" + key + "\n", {
  flag: "wx",
  mode: 0o600,
});
console.log(
  "Simpan kunci pengelola di tempat aman. Mulai ulang server setelah pengaturan.\n" +
    key,
);
