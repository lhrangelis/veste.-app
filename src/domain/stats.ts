import { daysBetween, toDate } from "./dates.ts";
import type { Item, RecordLook } from "./looks.ts";

// Dias de cada período. Zero considera todo o histórico.
export const periods = [30, 90, 0];
export type Usage = { piece: Item; uses: number };
// Quantas vezes cada peça do armário foi usada no período, das mais às menos.
export function usage(
  items: Item[],
  history: RecordLook[],
  now: Date,
  period: number,
) {
  const count = new Map<string, number>();
  let looks = 0;
  for (const r of history) {
    const date = r.action === "use" && toDate(r.date);
    if (!date) continue;
    const days = daysBetween(date, now);
    if (days < 0 || (period && days >= period)) continue;
    looks++;
    for (const id of new Set(r.ids)) count.set(id, (count.get(id) ?? 0) + 1);
  }
  const list = items
    .map((piece): Usage => ({ piece, uses: count.get(piece.id) ?? 0 }))
    .sort((a, b) => b.uses - a.uses);
  const used = list.filter((x) => x.uses);
  return {
    looks,
    used,
    idle: list.filter((x) => !x.uses).map((x) => x.piece),
    share: items.length ? Math.round((used.length / items.length) * 100) : 0,
  };
}
// Preço dividido pelos usos desde o cadastro. Sem uso, vale o preço cheio.
export function costs(items: Item[], history: RecordLook[], now: Date) {
  const { used } = usage(items, history, now, 0),
    uses = new Map(used.map((x) => [x.piece.id, x.uses]));
  const list = items
    .filter((x) => x.price)
    .map((piece) => {
      const n = uses.get(piece.id) ?? 0;
      return { piece, uses: n, each: piece.price! / Math.max(1, n) };
    });
  const sum = (part: typeof list) =>
    part.reduce((a, x) => a + x.piece.price!, 0);
  return {
    total: sum(list),
    idle: sum(list.filter((x) => !x.uses)),
    list: list.filter((x) => x.uses).sort((a, b) => a.each - b.each),
  };
}
