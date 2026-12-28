import {
  initial,
  type Item,
  type RecordLook,
  type Context,
} from "../domain/looks.ts";
export type Data = {
  name: string;
  items: Item[];
  ctx: Context;
  history: RecordLook[];
  updated: number;
};
export type Storage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<unknown>;
};
export const clean: Data = {
  name: "",
  items: [],
  ctx: initial,
  history: [],
  updated: 0,
};
const key = "veste-v1";
const photoKey = (id: string) => "photo:" + id;
export function createStore(storage: Storage) {
  // Fotos de peças já excluídas que ainda precisam sair do disco. A lista vai
  // junto dos dados para que uma exclusão interrompida termine depois.
  const trash = new Set<string>();
  async function sweep() {
    for (const id of [...trash])
      try {
        await storage.removeItem(photoKey(id));
        trash.delete(id);
      } catch {
        /* Nova tentativa na próxima gravação ou abertura. */
      }
  }
  async function read(): Promise<Data> {
    const raw = await storage.getItem(key);
    if (!raw) return clean;
    const { trash: old = [], ...data }: Data & { trash?: string[] } =
      JSON.parse(raw);
    // Sem a foto, a peça abre com photo "" e pode ser fotografada de novo.
    for (const x of data.items)
      x.photo = (await storage.getItem(photoKey(x.id)).catch(() => null)) ?? "";
    for (const id of old)
      if (!data.items.some((x) => x.id === id)) trash.add(id);
    await sweep();
    return data;
  }
  async function write(next: Data, added?: Item, removed: string[] = []) {
    const waiting = [...new Set([...trash, ...removed])].filter(
      (id) => !next.items.some((x) => x.id === id),
    );
    const before =
      added && (await storage.getItem(photoKey(added.id)).catch(() => null));
    try {
      if (added) await storage.setItem(photoKey(added.id), added.photo);
      await storage.setItem(
        key,
        JSON.stringify(
          waiting.length ? { ...next, trash: waiting } : next,
          (k, v) => (k === "photo" ? undefined : v),
        ),
      );
    } catch (error) {
      // Os dados antigos continuam valendo. Desfazer só a foto.
      if (added)
        await (
          before
            ? storage.setItem(photoKey(added.id), before)
            : storage.removeItem(photoKey(added.id))
        ).catch(() => {});
      throw error;
    }
    trash.clear();
    waiting.forEach((id) => trash.add(id));
    await sweep();
  }
  let pending: Promise<void> = Promise.resolve();
  // Só conclui depois de gravar. Se rejeitar, o disco segue no estado anterior.
  function save(next: Data, added?: Item, removed?: string[]) {
    pending = pending.catch(() => {}).then(() => write(next, added, removed));
    return pending;
  }
  return { read, save };
}
