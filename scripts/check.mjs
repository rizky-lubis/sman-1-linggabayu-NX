import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";

const key = randomBytes(32).toString("hex");
const folder = mkdtempSync(join(tmpdir(), "sman-check-"));
const base = "http://127.0.0.1:33117";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "33117",
  ],
  {
    stdio: "inherit",
    env: { ...process.env, SCHOOL_ADMIN_KEY: key, SCHOOL_DATA: folder },
  },
);
async function page(path, code = 200, cookie = "") {
  const res = await fetch(base + path, { headers: { cookie } });
  assert.equal(res.status, code, path);
  return res.text();
}
async function submit(html, fields, cookie = "", path = "/admin") {
  const action = html.match(/name="(\$ACTION_ID_[^"]+)"/)?.[1];
  assert.ok(action, "form action");
  const body = new FormData();
  body.set(action, "");
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  const res = await fetch(base + path, {
    method: "POST",
    headers: { cookie, origin: base },
    body,
    redirect: "manual",
  });
  assert.equal(res.status, 303);
  return res.headers;
}
try {
  for (let n = 0; n < 90; n++) {
    if (server.exitCode !== null) throw Error("server stopped");
    try {
      await fetch(base);
      break;
    } catch {
      await pause(500);
    }
  }
  for (const route of [
    "/",
    "/profil",
    "/profil/sambutan",
    "/profil/visi-misi",
    "/profil/sejarah",
    "/berita",
    "/berita/panduan-spmb-sumut-2026",
    "/ppdb",
    "/kontak",
    "/syarat-ketentuan",
    "/kebijakan-privasi",
    "/sekolah.svg",
  ])
    await page(route);
  await page("/berita/tidak-ada", 404);
  assert.match(await page("/cari?q=pendaftaran"), /Penerimaan murid baru/);
  assert.match(await page("/cari?q=asdxzzy98765432"), /Tidak ada hasil/);
  console.log("Public routes and school search OK");
  const login = await page("/admin");
  assert.match(
    (await submit(login, { key: "invalid" })).get("location"),
    /gagal/,
  );
  assert.match(
    (await submit(login, { access: "account", key })).get("location"),
    /akungagal/,
  );
  assert.ok(
    (
      await submit(login, {
        access: "owner",
        username: "autofill",
        key: " " + key + " ",
      })
    ).get("set-cookie"),
  );
  const cookie = (await submit(login, { key })).get("set-cookie").split(";")[0];
  {
    const users = "/admin/akun",
      calendar = "/admin/agenda",
      backup = "/admin/cadangan";
    const send = async (path, data, auth = cookie) =>
      (await submit(await page(path, 200, cookie), data, auth, path)).get(
        "location",
      );
    const records = (file) =>
      JSON.parse(readFileSync(join(folder, file + ".json"), "utf8"));
    const password = randomBytes(18).toString("hex");
    const username = "editor.test";
    const signIn = async () =>
      (await submit(login, { username, key: password }))
        .get("set-cookie")
        .split(";")[0];
    assert.match(
      await send(users, { username, password, role: "editor" }),
      /saved/,
    );
    const editor = await signIn();
    assert.doesNotMatch(
      await page("/admin", 200, editor),
      /Akun pengelola|Cadangan konten/,
    );
    assert.match(await send(backup, { action: "create" }, editor), /gagal/);
    assert.match(await send("/admin/guru", {}, editor), /gagal/);
    assert.match(
      await send(
        users,
        { username: "testdua", password, role: "admin" },
        editor,
      ),
      /gagal/,
    );
    const activity = {
      title: "AgendaTes456",
      date: "2027-03-01",
      time: "07:30",
      place: "Aula",
    };
    assert.match(
      await send(calendar, { ...activity, date: "2027-02-30" }, editor),
      /invalid/,
    );
    assert.match(await send(calendar, activity, editor), /saved/);
    assert.match(await page("/agenda"), /AgendaTes456/);
    const first = records("agenda")[0];
    assert.match(await send(backup, { action: "create" }), /saved/);
    const id = (await page(backup, 200, cookie)).match(
      /unduh\?id=([\w.-]+)/,
    )[1];
    const url = base + backup + "/unduh?id=" + id;
    assert.equal(
      (await fetch(url, { headers: { cookie: editor } })).status,
      403,
    );
    assert.equal((await fetch(url, { headers: { cookie } })).status, 200);
    assert.match(
      await send(calendar, { ...first, title: "AgendaBaru" }, editor),
      /saved/,
    );
    assert.match(
      await send(
        calendar,
        { ...first, action: "delete", confirm: "on" },
        editor,
      ),
      /conflict/,
    );
    assert.match(
      await send(
        calendar,
        { ...records("agenda")[0], action: "delete", confirm: "on" },
        editor,
      ),
      /deleted/,
    );
    assert.match(await send(backup, { action: "restore", id }), /invalid/);
    assert.match(
      await send(backup, { action: "restore", id, confirm: "on" }),
      /restored/,
    );
    assert.equal(records("agenda")[0].title, activity.title);
    const changeUser = async (role, action = "save") => {
      const { id, version } = records("accounts")[0];
      return send(users, {
        username,
        id,
        version,
        role,
        action,
        confirm: "on",
      });
    };
    assert.match(await changeUser("admin"), /saved/);
    assert.match(await page("/admin", 200, editor), /Kunci pengelola/);
    const manager = await signIn();
    assert.match(
      await page("/admin", 200, manager),
      /Logo, beranda dan galeri/,
    );
    assert.match(await send(backup, { action: "create" }, manager), /gagal/);
    assert.match(await changeUser("admin", "delete"), /deleted/);
    assert.match(await page("/admin", 200, manager), /Kunci pengelola/);
    for (const key of ["a", "a", "b"]) {
      const result = await fetch(base + "/kunjungan", {
        method: "POST",
        headers: {
          "sec-fetch-site": "same-origin",
          "x-school-visit": "2026-12-17." + key.repeat(32),
        },
      });
      assert.equal(result.status, 204);
    }
    assert.deepEqual(Object.values(records("traffic").days)[0], {
      views: 3,
      unique: 2,
    });
    console.log(
      "Accounts, role limits, session revocation, calendar, backup, restore and daily visits OK",
    );
  }
  {
    {
      const path = "/admin/guru";
      const form = await page(path, 200, cookie);
      const send = async (fields, auth = cookie) =>
        (await submit(form, fields, auth, path)).get("location");
      const file = new File(
        [readFileSync("public/belajar.webp")],
        "test.webp",
        { type: "image/webp" },
      );
      const teacher = {
        action: "save",
        name: "GuruUji123",
        group: "Guru",
        position: "Wali kelas",
        subject: "Kimia",
        image: file,
      };
      const person = {
        action: "save",
        name: "StafUji987",
        group: "Tenaga Kependidikan",
        position: "Tata usaha",
      };
      const list = () =>
        JSON.parse(readFileSync(join(folder, "media", "index.json"), "utf8"))
          .staff;
      assert.match(await send(teacher, ""), /gagal/);
      assert.match(await send({ ...person, name: " " }), /invalid/);
      assert.match(await send({ ...person, group: "lainnya" }), /invalid/);
      assert.match(
        await send({ ...person, image: new File(["bad"], "bad.png") }),
        /status=image/,
      );
      assert.match(await send(teacher), /added/);
      assert.match(await send(person), /added/);
      const [first, other] = list();
      const read = (id) => list().find((m) => m.id === id);
      const img = (id) => "/media/" + id + ".webp";
      await page(img(first.image));
      const directory = await page("/guru");
      assert.ok(
        directory.includes("GuruUji123") &&
          directory.includes("StafUji987") &&
          directory.includes(img(first.image)),
      );
      assert.ok(!(await page("/galeri")).includes(first.image));
      const search = await page("/guru?q=kimia");
      assert.ok(
        search.includes("GuruUji123") && !search.includes("StafUji987"),
      );
      const filtered = await page("/guru?jenis=Tenaga%20Kependidikan");
      assert.ok(
        !filtered.includes("GuruUji123") && filtered.includes("StafUji987"),
      );
      const edit = {
        ...teacher,
        image: "",
        id: first.id,
        version: first.version,
        name: "NamaUji456",
        subject: "Fisika",
      };
      assert.match(await send(edit), /edited/);
      assert.equal(read(first.id).image, first.image);
      assert.ok((await page("/guru?q=fisika")).includes("NamaUji456"));
      assert.match(await send(edit), /conflict/);
      assert.match(
        await send({ ...edit, version: read(first.id).version, image: file }),
        /edited/,
      );
      await page(img(first.image), 404);
      const second = read(first.id);
      await page(img(second.image));
      assert.match(
        await send({ ...edit, version: second.version, clearPhoto: "yes" }),
        /edited/,
      );
      await page(img(second.image), 404);
      assert.match(
        await send({
          ...person,
          id: other.id,
          version: other.version,
          image: file,
        }),
        /edited/,
      );
      const withPhoto = read(other.id);
      const del = (m) => ({
        action: "delete",
        id: m.id,
        version: m.version,
        confirm: "yes",
      });
      assert.match(await send({ ...del(withPhoto), confirm: "" }), /confirm/);
      assert.match(await send(del(other)), /conflict/);
      assert.match(await send(del(withPhoto)), /deleted/);
      await page(img(withPhoto.image), 404);
      assert.match(await send(del(read(first.id))), /deleted/);
      assert.equal(list().length, 0);
      assert.ok(!(await page("/guru")).includes("NamaUji456"));
      console.log(
        "Staff permissions, add, search, edit, photos, conflicts and delete OK",
      );
    }
    {
      const path = "/admin/fasilitas";
      assert.match(await page(path), /Kunci pengelola/);
      const form = await page(path, 200, cookie);
      const send = async (fields, auth = cookie) =>
        (await submit(form, fields, auth, path)).get("location");
      const image = new File(
        [readFileSync("public/belajar.webp")],
        "uji.webp",
        { type: "image/webp" },
      );
      const input = {
        action: "save",
        name: "FasilitasUji123",
        description: "KeteranganUji456",
        image,
      };
      const list = () =>
        JSON.parse(readFileSync(join(folder, "media", "index.json"), "utf8"))
          .facilities;
      assert.match(await send(input, ""), /gagal/);
      assert.match(await send({ ...input, name: " " }), /invalid/);
      assert.match(await send({ ...input, description: "" }), /invalid/);
      assert.match(await send({ ...input, image: "" }), /status=image/);
      assert.match(
        await send({
          ...input,
          image: new File(["abc"], "salah.jpg", { type: "image/jpeg" }),
        }),
        /status=image/,
      );
      assert.match(await send(input), /added/);
      const first = list()[0];
      const publicHtml = await page("/fasilitas");
      assert.ok(
        publicHtml.includes(input.name) &&
          publicHtml.includes(input.description) &&
          publicHtml.includes(first.image),
      );
      assert.ok(!(await page("/galeri")).includes(first.image));
      const checkImages = async (item, code) => {
        for (const suffix of [".webp", "-sm.webp"])
          await page("/media/" + item.image + suffix, code);
      };
      await checkImages(first, 200);
      const edit = {
        ...input,
        name: "RuangUji789",
        description: "InformasiBaru123",
        image: "",
        id: first.id,
        version: first.version,
      };
      assert.match(await send(edit), /edited/);
      const second = list()[0];
      assert.equal(first.image, second.image);
      assert.match(await send(edit), /conflict/);
      assert.ok((await page("/fasilitas")).includes(edit.description));
      assert.match(
        await send({ ...edit, image, version: second.version }),
        /edited/,
      );
      const changed = list()[0];
      await checkImages(first, 404);
      await checkImages(changed, 200);
      const deletion = {
        action: "delete",
        id: changed.id,
        version: changed.version,
      };
      assert.match(await send(deletion), /confirm/);
      assert.match(
        await send({ ...deletion, confirm: "yes", version: first.version }),
        /conflict/,
      );
      assert.match(await send({ ...deletion, confirm: "yes" }), /deleted/);
      await checkImages(changed, 404);
      assert.ok(!(await page("/fasilitas")).includes(edit.name));
      console.log(
        "Facility access, validation, add, edit, replace, conflicts and delete OK",
      );
    }
    {
      const path = "/admin/ekstrakurikuler";
      assert.match(await page(path), /Kunci pengelola/);
      const form = await page(path, 200, cookie);
      const send = async (fields, auth = cookie) =>
        (await submit(form, fields, auth, path)).get("location");
      const image = new File(
        [readFileSync("public/belajar.webp")],
        "contoh.webp",
        { type: "image/webp" },
      );
      const input = {
        action: "save",
        name: "KlubUji765",
        advisor: "PembinaUji765",
        schedule: "Selasa 15.00 WIB\nJumat 14.00 WIB",
        description: "DeskripsiUji765",
        image,
      };
      const list = () =>
        JSON.parse(readFileSync(join(folder, "media", "index.json"), "utf8"))
          .clubs;
      assert.match(await send(input, ""), /gagal/);
      for (const key of ["name", "advisor", "schedule", "description"])
        assert.match(await send({ ...input, [key]: " " }), /invalid/);
      assert.match(await send({ ...input, image: "" }), /status=image/);
      assert.match(
        await send({ ...input, image: new File(["abc"], "invalid.jpg") }),
        /status=image/,
      );
      assert.match(await send(input), /added/);
      const first = list()[0];
      const html = await page("/ekstrakurikuler");
      for (const field of [
        input.name,
        input.advisor,
        input.description,
        "Selasa 15.00 WIB",
        "Jumat 14.00 WIB",
        first.image,
      ])
        assert.ok(html.includes(field), field);
      for (const q of ["klubuji", "pembinauji", "jumat"])
        assert.ok((await page("/ekstrakurikuler?q=" + q)).includes(input.name));
      assert.ok(
        !(await page("/ekstrakurikuler?q=unknown123")).includes(input.name),
      );
      for (const other of ["/galeri", "/fasilitas"])
        assert.ok(!(await page(other)).includes(first.image));
      const checkImages = async (item, code) => {
        for (const suffix of [".webp", "-sm.webp"])
          await page("/media/" + item.image + suffix, code);
      };
      await checkImages(first, 200);
      const edit = {
        action: "save",
        id: first.id,
        version: first.version,
        name: "KlubBaru765",
        advisor: "PembinaBaru765",
        schedule: "Senin 16.00 WIB",
        description: "DeskripsiBaru765",
      };
      assert.match(await send(edit), /edited/);
      const second = list()[0];
      assert.equal(first.image, second.image);
      assert.match(await send(edit), /conflict/);
      const edited = await page("/ekstrakurikuler");
      for (const key of ["name", "advisor", "schedule", "description"])
        assert.ok(edited.includes(edit[key]));
      assert.match(
        await send({ ...edit, image, version: second.version }),
        /edited/,
      );
      const changed = list()[0];
      await checkImages(first, 404);
      await checkImages(changed, 200);
      const del = {
        action: "delete",
        id: changed.id,
        version: changed.version,
      };
      assert.match(await send(del), /confirm/);
      assert.match(
        await send({ ...del, confirm: "yes", version: first.version }),
        /conflict/,
      );
      assert.match(await send({ ...del, confirm: "yes" }), /deleted/);
      await checkImages(changed, 404);
      assert.ok(!(await page("/ekstrakurikuler")).includes(edit.name));
      console.log(
        "Club access, validation, search, schedules, edit, replacement, conflicts and delete OK",
      );
    }
    {
      const path = "/admin/prestasi";
      assert.match(await page(path), /Kunci pengelola/);
      const form = await page(path, 200, cookie);
      const send = async (fields, auth = cookie) =>
        (await submit(form, fields, auth, path)).get("location");
      const image = new File(
        [readFileSync("public/belajar.webp")],
        "contoh.webp",
        { type: "image/webp" },
      );
      const input = {
        action: "save",
        student: "SiswaUji765",
        competition: "LombaUji765",
        rank: "Juara satu",
        level: "Provinsi",
        date: "2026-02-06",
        image,
      };
      assert.match(await send({ ...input, date: "2026-02-30" }), /invalid/);
      assert.match(
        await page("/admin/ekstrakurikuler?draft=pramuka", 200, cookie),
        /Malahayati/,
      );
      const list = () =>
        JSON.parse(readFileSync(join(folder, "media", "index.json"), "utf8"))
          .achievements;
      assert.match(await send(input, ""), /gagal/);
      for (const key of ["student", "competition", "rank", "level", "date"])
        assert.match(await send({ ...input, [key]: " " }), /invalid/);
      assert.match(await send({ ...input, image: "" }), /status=image/);
      assert.match(
        await send({ ...input, image: new File(["abc"], "invalid.jpg") }),
        /status=image/,
      );
      assert.match(await send(input), /added/);
      const first = list()[0];
      const html = await page("/prestasi");
      for (const field of [
        input.student,
        input.competition,
        input.rank,
        input.level,
        input.date,
        first.image,
      ])
        assert.ok(html.includes(field), field);
      for (const q of ["siswauji", "lombauji", "juara"])
        assert.ok((await page("/prestasi?q=" + q)).includes(input.student));
      assert.ok(
        !(await page("/prestasi?q=unknown123")).includes(input.student),
      );
      for (const other of ["/galeri", "/fasilitas"])
        assert.ok(!(await page(other)).includes(first.image));
      assert.ok((await page("/")).includes(input.student));
      assert.ok(!(await page("/prestasi?tahun=2024")).includes(input.student));
      assert.ok(
        !(await page("/prestasi?tingkat=Nasional")).includes(input.student),
      );
      const checkImages = async (item, code) => {
        for (const suffix of [".webp", "-sm.webp"])
          await page("/media/" + item.image + suffix, code);
      };
      await checkImages(first, 200);
      const edit = {
        action: "save",
        id: first.id,
        version: first.version,
        student: "SiswaBaru765",
        competition: "LombaBaru765",
        rank: "Juara dua",
        level: "Nasional",
        date: "2025-10-20",
      };
      assert.match(await send(edit), /edited/);
      const second = list()[0];
      assert.equal(first.image, second.image);
      assert.match(await send(edit), /conflict/);
      const edited = await page("/prestasi");
      for (const key of ["student", "competition", "rank", "level", "date"])
        assert.ok(edited.includes(edit[key]));
      assert.match(
        await send({ ...edit, image, version: second.version }),
        /edited/,
      );
      const changed = list()[0];
      await checkImages(first, 404);
      await checkImages(changed, 200);
      const del = {
        action: "delete",
        id: changed.id,
        version: changed.version,
      };
      assert.match(await send(del), /confirm/);
      assert.match(
        await send({ ...del, confirm: "yes", version: first.version }),
        /conflict/,
      );
      assert.match(await send({ ...del, confirm: "yes" }), /deleted/);
      await checkImages(changed, 404);
      assert.ok(!(await page("/prestasi")).includes(edit.student));
      console.log(
        "Achievement access, validation, search, filters, edit, replacement, conflicts and delete OK",
      );
    }
    const adminPath = "/admin/profil";
    const editor = await page(adminPath, 200, cookie);
    const write = async (section, values, auth = cookie, version = "initial") =>
      (
        await submit(editor, { section, version, ...values }, auth, adminPath)
      ).get("location");
    assert.match(await write("sejarah", { history: "No access" }, ""), /gagal/);
    assert.match(
      await write("sejarah", { history: "ArsipUji123\nBaris kedua" }),
      /status=saved/,
    );
    assert.match(
      await write("sejarah", { history: "Old version" }),
      /status=conflict/,
    );
    assert.match(await page("/profil/sejarah"), /ArsipUji123/);
    assert.match(
      await write("sambutan", {
        principal: "NamaUji123",
        welcome: "SambutanUji123",
      }),
      /status=saved/,
    );
    assert.match(await page("/profil/sambutan"), /SambutanUji123/);
    assert.match(await page("/profil"), /NamaUji123/);
    assert.match(
      await write("visi-misi", {
        visi: "VisiUji123",
        misi: "SatuUji\n\nDuaUji",
      }),
      /status=saved/,
    );
    const visionPage = await page("/profil/visi-misi");
    assert.match(visionPage, /VisiUji123/);
    const missions = visionPage.match(/<ol\b[^>]*>([\s\S]*?)<\/ol>/)?.[1] ?? "";
    assert.deepEqual(
      Array.from(missions.matchAll(/<li>([\s\S]*?)<\/li>/g), (item) =>
        item[1].replace(/<[^>]*>/g, "").trim(),
      ),
      ["01SatuUji", "02DuaUji"],
    );
    assert.match(await page("/"), /VisiUji123/);
    const contact = {
      email: "tes@example.org",
      village: "DesaUji",
      region: "KotaUji",
      address: "AlamatUji",
      lat: "1.25",
      lng: "98.2",
    };
    assert.match(
      await write("kontak", { ...contact, lat: "120" }),
      /status=coords/,
    );
    assert.match(await write("kontak", contact), /status=saved/);
    assert.match(await page("/kontak"), /tes@example.org/);
    const identity = {
      name: "SekolahUji123",
      npsn: "12345678",
      motto: "MottoUji",
      description: "ProfilUji",
      naungan: "Daerah",
      luasTanah: "200 m2",
      akreditasi: "A",
    };
    assert.match(
      await write("identitas", { ...identity, npsn: "xyz" }),
      /status=npsn/,
    );
    assert.match(await write("identitas", identity), /status=saved/);
    assert.match(await page("/ppdb"), /12345678/);
    assert.match(await page("/"), /ProfilUji/);
    for (const kind of ["portrait", "about"]) {
      const html = await page(adminPath + "?bagian=" + kind, 200, cookie);
      const image = new File(
        [readFileSync("public/belajar.webp")],
        "uji.webp",
        { type: "image/webp" },
      );
      const apply = async (fields) =>
        (await submit(html, { kind, ...fields }, cookie, adminPath)).get(
          "location",
        );
      assert.match(await apply({ action: "save", image }), /status=saved/);
      const id = JSON.parse(
        readFileSync(join(folder, "media", "index.json"), "utf8"),
      )[kind];
      const path = "/media/" + id + ".webp";
      await page(path);
      for (const route of kind === "portrait"
        ? ["/profil", "/profil/sambutan"]
        : ["/"])
        assert.ok((await page(route)).includes(path), route);
      assert.ok(!(await page("/galeri")).includes(path));
      assert.match(
        await apply({ action: "remove", id, confirm: "yes" }),
        /status=reset/,
      );
      await page(path, 404);
    }
    console.log(
      "School profile, principal, history, vision, mission, contact, photos and conflicts OK",
    );
  }

  const admin = await page("/admin", 200, cookie);
  const form = admin.split("</form>")[1];
  const fields = {
    title: "UjiSitus123",
    body: "MateriUji456",
    category: "Berita",
    action: "draft",
  };
  assert.match((await submit(form, fields)).get("location"), /gagal/);
  assert.match((await submit(form, fields, cookie)).get("location"), /draf/);
  const post = () =>
    JSON.parse(readFileSync(join(folder, "posts.json"), "utf8"))[0];
  const { slug, version } = post();
  assert.ok(!(await page("/berita?q=UjiSitus123")).includes("MateriUji456"));
  await page("/berita/" + slug, 404);
  assert.match(
    (
      await submit(
        form,
        { ...fields, slug, version, action: "publish" },
        cookie,
      )
    ).get("location"),
    /terbit/,
  );
  assert.match(await page("/berita/" + slug), /MateriUji456/);
  assert.match(await page("/"), /UjiSitus123/);
  assert.match(
    await page("/berita?jenis=Berita&q=MateriUji456"),
    /UjiSitus123/,
  );
  assert.doesNotMatch(await page("/berita?jenis=Pengumuman"), /UjiSitus123/);
  assert.match(
    (await submit(form, { ...fields, slug, version }, cookie)).get("location"),
    /konflik/,
  );
  await submit(form, { ...fields, slug, version: post().version }, cookie);
  await page("/berita/" + slug, 404);
  console.log("Login, draft, publish, filter, conflict and withdrawal OK");
  {
    const adminMedia = await page("/admin/media", 200, cookie);
    const file = new File([readFileSync("public/kelas.webp")], "contoh.webp", {
      type: "image/webp",
    });
    const mediaState = () =>
      JSON.parse(readFileSync(join(folder, "media", "index.json"), "utf8"));
    const update = async (fields, auth = cookie) => {
      const headers = await submit(adminMedia, fields, auth, "/admin/media");
      return headers.get("location");
    };
    const photoFields = {
      kind: "photo",
      action: "save",
      image: file,
      title: "Latihan bersama",
      date: "2026-05-08",
      category: "Olahraga",
    };
    assert.match(await update(photoFields, ""), /gagal/);
    assert.match(
      await update({
        ...photoFields,
        image: new File(["abc"], "palsu.png", { type: "image/png" }),
      }),
      /status=image/,
    );
    assert.match(
      await update({ ...photoFields, date: "2026-02-30" }),
      /invalid/,
    );
    for (const kind of ["hero", "logo"]) {
      assert.match(
        await update({ kind, action: "save", image: file }),
        /saved/,
      );
      const id = mediaState()[kind];
      const url = "/media/" + id + ".webp";
      const result = await fetch(base + url);
      assert.equal(result.headers.get("content-type"), "image/webp");
      assert.ok((await page("/")).includes(url), kind);
      if (kind === "logo") assert.ok((await page("/profil")).includes(url));
      assert.match(
        await update({ kind, action: "remove", id, confirm: "yes" }),
        /reset/,
      );
      await page(url, 404);
    }
    assert.match(await update(photoFields), /saved/);
    const { id, version } = mediaState().photos[0];
    assert.ok((await page("/galeri")).includes("Latihan bersama"));
    assert.ok((await page("/")).includes("Latihan bersama"));
    await page("/media/" + id + "-sm.webp");
    assert.match(
      await update({
        ...photoFields,
        id,
        version,
        title: "Latihan pagi",
        image: "",
      }),
      /saved/,
    );
    assert.match(await update({ ...photoFields, id, version }), /conflict/);
    const revised = mediaState().photos[0];
    assert.equal(revised.title, "Latihan pagi");
    assert.match(
      await update({ ...photoFields, id, version: revised.version }),
      /saved/,
    );
    await page("/media/" + id + ".webp", 404);
    const replaced = mediaState().photos[0];
    const deletion = {
      kind: "photo",
      action: "remove",
      id: replaced.id,
      version: replaced.version,
    };
    assert.match(await update(deletion), /invalid/);
    assert.match(await update({ ...deletion, confirm: "yes" }), /deleted/);
    await page("/media/" + replaced.id + "-sm.webp", 404);
    assert.ok(!(await page("/galeri")).includes("Latihan bersama"));
    console.log(
      "Access, invalid images, branding, gallery, edit, replace, delete OK",
    );
    if (process.env.SCHOOL_PREVIEW === "1") {
      for (const [i, title] of [
        "Kelas",
        "Literasi",
        "Kegiatan bersama",
        "Ruang belajar",
        "Buku",
      ].entries()) {
        const image =
          i % 2
            ? new File([readFileSync("public/belajar.webp")], "buku.webp", {
                type: "image/webp",
              })
            : file;
        await update({
          ...photoFields,
          title,
          image,
          category: i % 2 ? "Akademik" : "Kegiatan",
          date: "2026-05-0" + (i + 1),
        });
      }
      console.log("Preview ready");
      await pause(240000);
    }
  }
} finally {
  server.kill();
}
