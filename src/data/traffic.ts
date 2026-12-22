import "server-only";
import { query, mutate } from "./cloud";
import { createHash } from "node:crypto";
import { read, write, today } from "./office";
type Day = { views: number; unique: number };
type Traffic = { days: Record<string, Day>; date: string; keys: string[] };
function traffic() {
  return read<Traffic>("traffic.json", { days: {}, date: "", keys: [] });
}
function countSync(id: string) {
  const t = traffic(),
    date = today();
  if (t.date !== date) {
    t.keys = [];
    t.date = date;
    for (const day of Object.keys(t.days))
      if (
        day <
        new Date(Date.parse(date) - 29 * 86400000).toISOString().slice(0, 10)
      )
        delete t.days[day];
  }
  const item = (t.days[date] ??= { views: 0, unique: 0 });
  item.views++;
  const hash = createHash("sha256")
    .update(date + id)
    .digest("hex")
    .slice(0, 24);
  if (!t.keys.includes(hash)) {
    t.keys.push(hash);
    item.unique++;
  }
  write("traffic.json", t);
}
function seriesSync() {
  const { days } = traffic(),
    date = today();
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(Date.parse(date) - (6 - i) * 86400000)
      .toISOString()
      .slice(0, 10);
    return { day, ...(days[day] ?? { views: 0, unique: 0 }) };
  });
}

export const series = query(seriesSync, "traffic");
export const count = mutate(countSync, "traffic");
