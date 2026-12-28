import {
  initial,
  type Item,
  type RecordLook,
  type Context,
} from "../domain/looks";
import storage from "./storage";
export type Data = {
  name: string;
  items: Item[];
  ctx: Context;
  history: RecordLook[];
  updated: number;
};
export const clean: Data = {
  name: "",
  items: [],
  ctx: initial,
  history: [],
  updated: 0,
};
const key = "veste-v1";
export async function read() {
  const raw = await storage.getItem(key);
  if (!raw) return clean;
  const data: Data = JSON.parse(raw);
  for (const x of data.items) {
    const photo = await storage.getItem("photo:" + x.id);
    if (!photo) throw Error("Foto indisponível");
    x.photo = photo;
  }
  return data;
}
let pending = Promise.resolve();
export function save(next: Data, added?: Item, removed?: string[]) {
  pending = pending
    .catch(() => {})
    .then(async () => {
      if (added) await storage.setItem("photo:" + added.id, added.photo);
      await storage.setItem(
        key,
        JSON.stringify(next, (k, v) => (k === "photo" ? undefined : v)),
      );
      for (const id of removed || []) await storage.removeItem("photo:" + id);
    });
  return pending;
}
