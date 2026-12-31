import { daysBetween, toDate } from "./dates.ts";
import { key, type Item, type RecordLook } from "./looks.ts";

// Um uso aconteceu e fica no calendário mesmo sem alguma peça. Favorito, plano
// e recusa só servem para um look que ainda pode ser montado.
export const keep = (history: RecordLook[], items: Item[]) => {
  const ids = new Set(items.map((x) => x.id));
  return history.filter(
    (r) => r.action === "use" || r.ids.every((id) => ids.has(id)),
  );
};
// Peças do armário atual que já foram usadas.
export function usedIds(history: RecordLook[], items: Item[]) {
  const used = new Set(
    history.filter((r) => r.action === "use").flatMap((r) => r.ids),
  );
  return items.filter((x) => used.has(x.id)).map((x) => x.id);
}
// Inclui um uso no lugar da data: o histórico guarda os mais novos no começo, e
// as sugestões olham os últimos. O mesmo look no mesmo dia conta uma vez.
export function addUse(history: RecordLook[], ids: string[], date: string) {
  const day = toDate(date);
  if (!day) return history;
  const same = (r: RecordLook) =>
    r.action === "use" && r.date === date && key(r.ids) === key(ids);
  const rest = history.filter((r) => !same(r)),
    older = (r: RecordLook) => {
      const other = r.action === "use" && toDate(r.date);
      return !!other && daysBetween(other, day) >= 0;
    },
    at = rest.findIndex(older),
    last = rest.findLastIndex((r) => r.action === "use") + 1;
  const place = at < 0 ? last : at;
  const record: RecordLook = { action: "use", ids, date };
  return [...rest.slice(0, place), record, ...rest.slice(place)];
}
// Um look agendado para um dia que já chegou e que ainda não consta como usado.
export const unconfirmed = (
  r: RecordLook,
  history: RecordLook[],
  now: Date,
) => {
  const date = r.action === "plan" && toDate(r.date);
  return (
    !!date &&
    daysBetween(date, now) >= 0 &&
    !history.some(
      (x) =>
        x.action === "use" && x.date === r.date && key(x.ids) === key(r.ids),
    )
  );
};
