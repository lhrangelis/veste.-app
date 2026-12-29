import {
  initial,
  readContext,
  type Item,
  type RecordLook,
  type Context,
} from "../domain/looks.ts";
import type { Trip } from "../domain/trip.ts";
import { off, type Reminders } from "../domain/reminders.ts";
import type { Outlook } from "../domain/outlook.ts";
export type Data = {
  name: string;
  items: Item[];
  ctx: Context;
  history: RecordLook[];
  updated: number;
  // Instante do último backup feito neste aparelho.
  backup: number;
  trip: Trip | null;
  // Previsão dos dias com look agendado.
  outlook: Outlook | null;
  // Avisos deste aparelho.
  reminders: Reminders;
  // Aparência: 0 segue o aparelho, 1 claro, 2 escuro.
  theme: number;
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
  backup: 0,
  trip: null,
  outlook: null,
  reminders: off,
  theme: 0,
};
const key = "veste-v1";
const photoKey = (id: string) => "photo:" + id;
// Metadados sem as fotos, com a lista do que ainda precisa sair do disco.
const text = (data: Data, trash: string[]) =>
  JSON.stringify(trash.length ? { ...data, trash } : data, (k, v) =>
    k === "photo" ? undefined : v,
  );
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
    const { trash: old = [], ...data }: Data & { trash?: string[] } = {
      ...clean,
      ...JSON.parse(raw),
    };
    data.ctx = readContext(data.ctx);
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
      await storage.setItem(key, text(next, waiting));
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
  // Troca tudo por um backup. As fotos novas entram com IDs livres e já
  // marcadas para exclusão. Só a gravação final as confirma e passa a marcar
  // as antigas. Interromper em qualquer ponto preserva um dos dois armários.
  async function replace(next: Data) {
    const raw = await storage.getItem(key);
    const current: Data = { ...clean, ...(raw ? JSON.parse(raw) : {}) };
    const old = new Set(current.items.map((x) => x.id)),
      // O histórico pode citar peças já excluídas. Um ID novo não as assume.
      used = new Set([
        ...old,
        ...trash,
        ...next.items.map((x) => x.id),
        ...next.history.flatMap((r) => r.ids),
      ]),
      renamed = new Map<string, string>();
    for (const { id } of next.items)
      if (old.has(id) || trash.has(id)) {
        let n = 2;
        while (used.has(id + "-" + n)) n++;
        used.add(id + "-" + n);
        renamed.set(id, id + "-" + n);
      }
    const to = (id: string) => renamed.get(id) ?? id;
    const data: Data = {
      ...next,
      items: next.items.map((x) => ({ ...x, id: to(x.id) })),
      history: next.history.map((r) => ({
        ...r,
        ids: r.ids.map(to),
        ...(r.piece ? { piece: to(r.piece) } : {}),
      })),
      ctx: { ...next.ctx, locks: next.ctx.locks.map(to) },
      trip: next.trip && {
        ...next.trip,
        packed: next.trip.packed.map(to),
        days: next.trip.days.map((d) => ({ ...d, ids: d.ids.map(to) })),
      },
    };
    const before = [...trash],
      added = data.items.filter((x) => x.photo);
    try {
      added.forEach((x) => trash.add(x.id));
      await storage.setItem(key, text(current, [...trash]));
      for (const x of added) await storage.setItem(photoKey(x.id), x.photo);
      await storage.setItem(key, text(data, [...before, ...old]));
    } catch (error) {
      await sweep();
      throw error;
    }
    trash.clear();
    [...before, ...old].forEach((id) => trash.add(id));
    await sweep();
    return data;
  }
  let pending: Promise<unknown> = Promise.resolve();
  // Só conclui depois de gravar. Se rejeitar, o disco segue no estado anterior.
  function save(next: Data, added?: Item, removed?: string[]) {
    const job = pending.catch(() => {}).then(() => write(next, added, removed));
    pending = job;
    return job;
  }
  function restore(next: Data) {
    const job = pending.catch(() => {}).then(() => replace(next));
    pending = job;
    return job;
  }
  return { read, save, restore };
}
