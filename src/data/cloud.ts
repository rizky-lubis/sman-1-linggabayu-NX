import "server-only";
import { cache } from "react";
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { get, put, del, BlobPreconditionFailedError } from "@vercel/blob";

type Snapshot = {
  docs: Record<string, unknown>;
  files: Record<string, string>;
};
type State = Snapshot & { archives: Record<string, Snapshot> };
type Scope = { state: State; pending: Map<string, Buffer> };
const context = new AsyncLocalStorage<Scope>();
const cloud =
  !!process.env.BLOB_READ_WRITE_TOKEN ||
  process.env.VERCEL_ENV === "production";
const prefix = process.env.SCHOOL_BLOB_PREFIX || "school";
export function current() {
  return context.getStore()?.state;
}
export function queueFile(name: string, data: Buffer) {
  const scope = context.getStore()!;
  const path = prefix + "/media/" + name;
  scope.state.files[name] = path;
  scope.pending.set(path, data);
}
export async function bytes(path: string) {
  const result = await get(path, { access: "private" });
  if (!result?.stream) throw Error("Missing school image");
  return Buffer.from(await new Response(result.stream).arrayBuffer());
}
async function load(kind: string) {
  const path = prefix + "/" + kind + ".json";
  // Compressed responses have weak ETags and cannot be used with If-Match.
  const result = await get(path, {
    access: "private",
    useCache: false,
    headers: { "Accept-Encoding": "identity" },
  });
  if (!result?.stream) {
    if (kind !== "traffic") throw Error("Missing school content");
    return {
      path,
      etag: undefined,
      state: { docs: {}, files: {}, archives: {} } as State,
    };
  }
  const state: State = await new Response(result.stream).json();
  if (!state.docs || !state.files || !state.archives)
    throw Error("Invalid school content");
  return { path, etag: result.blob.etag, state };
}
const readState = cache(load);
function refs(state: State) {
  return new Set(
    [state, ...Object.values(state.archives)].flatMap((s) =>
      Object.values(s.files),
    ),
  );
}
export function query<A extends unknown[], R>(
  fn: (...args: A) => R,
  kind = "content",
) {
  return async (...args: A): Promise<Awaited<R>> => {
    if (!cloud || context.getStore()) return await fn(...args);
    const { state } = await readState(kind);
    return await context.run(
      { state: structuredClone(state), pending: new Map() },
      () => fn(...args),
    );
  };
}
export function mutate<A extends unknown[], R>(
  fn: (...args: A) => R,
  kind = "content",
) {
  return async (...args: A): Promise<Awaited<R>> => {
    if (!cloud) return await fn(...args);
    for (let attempt = 0; attempt < 4; attempt++) {
      const { path, state, etag } = await load(kind);
      const before = JSON.stringify(state),
        old = refs(state);
      const pending = new Map<string, Buffer>();
      const result = await context.run({ state, pending }, () => fn(...args));
      const next = JSON.stringify(state);
      if (next === before) return result;
      await Promise.all(
        [...pending].map(([key, data]) =>
          put(key, data, {
            access: "private",
            contentType: "image/webp",
            addRandomSuffix: false,
          }),
        ),
      );
      try {
        await put(path, next, {
          access: "private",
          addRandomSuffix: false,
          contentType: "application/json",
          allowOverwrite: !!etag,
          ifMatch: etag,
        });
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError) {
          if (pending.size) await del([...pending.keys()]).catch(() => {});
          continue;
        }
        throw error;
      }
      const keep = refs(state);
      const obsolete = [...old].filter((x) => !keep.has(x));
      if (obsolete.length)
        await del(obsolete).catch(() =>
          console.warn("Unable to remove unreferenced photos"),
        );
      return result;
    }
    throw Error("School content busy");
  };
}

const contentKeys = [
  "media/index.json",
  "profile.json",
  "posts.json",
  "agenda.json",
];
function snapshot(state: State, type: string) {
  const docs = Object.fromEntries(
    contentKeys
      .filter((k) => Object.hasOwn(state.docs, k))
      .map((k) => [k, state.docs[k]]),
  );
  state.archives[Date.now() + "-" + type + "-" + randomUUID() + ".json.gz"] = {
    docs,
    files: { ...state.files },
  };
}
export function changeArchive(
  state: State,
  action: string,
  id: string,
  confirmed: boolean,
) {
  if (action === "create") {
    snapshot(state, "manual");
    return "saved";
  }
  if (!confirmed || !Object.hasOwn(state.archives, id)) return "invalid";
  if (action === "delete") {
    delete state.archives[id];
    return "deleted";
  }
  if (action !== "restore") return "invalid";
  snapshot(state, "auto");
  const old = state.archives[id];
  for (const key of contentKeys) delete state.docs[key];
  Object.assign(state.docs, old.docs);
  state.files = { ...old.files };
  return "restored";
}
