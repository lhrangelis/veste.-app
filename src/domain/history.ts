import type { Item, RecordLook } from "./looks.ts";

// Um uso aconteceu e fica no calendário mesmo sem alguma peça. Favorito, plano
// e recusa só servem para um look que ainda pode ser montado.
export const keep = (history: RecordLook[], items: Item[]) => {
  const ids = new Set(items.map((x) => x.id));
  return history.filter(
    (r) => r.action === "use" || r.ids.every((id) => ids.has(id)),
  );
};
// Quantas peças do registro já saíram do armário.
export const gone = (record: RecordLook, items: Item[]) =>
  record.ids.filter((id) => !items.some((x) => x.id === id)).length;
// Peças do armário atual que já foram usadas.
export function usedIds(history: RecordLook[], items: Item[]) {
  const used = new Set(
    history.filter((r) => r.action === "use").flatMap((r) => r.ids),
  );
  return items.filter((x) => used.has(x.id)).map((x) => x.id);
}
